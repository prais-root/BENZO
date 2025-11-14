import re
import spacy
import pandas as pd
from quantulum3 import parser
from rapidfuzz import process, fuzz

nlp = spacy.load("en_core_web_sm")

df = pd.read_csv("Groceries.csv")
required_cols = {"ProductName", "Brand", "Category", "SubCategory"}
if not required_cols.issubset(df.columns):
    raise ValueError(f"❌ Missing required columns: {required_cols - set(df.columns)}")

for col in ["ProductName", "Brand", "Category", "SubCategory"]:
    df[col] = df[col].astype(str).str.lower().str.strip()

product_names = df["ProductName"].unique().tolist()
brands = df["Brand"].dropna().unique().tolist()

# Packaging and unit words
EXTRA_UNITS = {"packet", "pack", "bottle", "bag", "box", "tin", "can", "bar", "sachet", "piece"}
UNIT_TERMS = {
    "g", "kg", "gm", "gr", "mg",
    "ml", "l", "ltr", "litre", "liter",
    "pcs", "pc", "piece", "pieces",
    "dozen"
}

# Intent keywords
INTENTS = {
    "order": ["order", "buy", "want", "purchase", "get me", "need", "book", "send", "add","require"],
    "cancel": ["cancel", "remove", "call off", "stop order", "return"],
    "change": ["change", "modify", "update", "replace", "switch", "edit"],
    "inquiry": ["check", "status", "track", "when", "where", "how much"],
}


def detect_intent(text: str) -> str:
    """Detect high-level user intent (order, cancel, change, etc.)."""
    text_lower = text.lower()
    if any(word in text_lower for word in INTENTS["cancel"]):
        return "cancel"
    if any(word in text_lower for word in INTENTS["change"]):
        return "change"
    best_intent = None
    best_score = 0
    for intent, keywords in INTENTS.items():
        for keyword in keywords:
            score = fuzz.partial_ratio(keyword, text_lower)
            if score > best_score and score >= 70:
                best_score = score
                best_intent = intent
    return best_intent or "unknown"


def infer_unit_from_surface(surface: str):
    """Try to extract letters from quantulum surface like '100g' -> 'g'."""
    if not surface:
        return None
    m = re.search(r'([a-zA-Z]{1,4})$', surface.strip())
    if m:
        return m.group(1).lower()
    m2 = re.search(r'([a-zA-Z]{1,4})', surface)
    return m2.group(1).lower() if m2 else None


def detect_brand_in_text(user_text: str, df: pd.DataFrame):
    """Detect if a known brand from the dataset is mentioned in the user text."""
    text_lower = f" {user_text.lower()} "
    brands = [str(b).lower().strip() for b in df["Brand"].dropna().unique() if b and str(b).strip() != ""]
    detected_brands = []

    for brand in brands:
        if re.search(rf"\b{re.escape(brand)}\b", text_lower):
            detected_brands.append(brand)

    if detected_brands:
        return detected_brands if len(detected_brands) > 1 else detected_brands[0]

    return "Brand not found"


def parse_order(text: str, debug: bool = True):
    text_lower = text.lower()
    doc = nlp(text_lower)
    intent = detect_intent(text_lower)
    quantities = parser.parse(text)

    # Detect if a brand is explicitly mentioned
    detected_brand = detect_brand_in_text(text, df)
    if debug:
        print(f"🕵️ Detected brand(s): {detected_brand}")

    # Build quantity-related terms
    quantity_terms = set()
    for q in quantities:
        quantity_terms.update(q.surface.lower().split())
    quantity_terms.update(EXTRA_UNITS)
    quantity_terms.update(UNIT_TERMS)

    # STEP A: Collect noun-like tokens
    noun_like_tokens = []
    for token in doc:
        txt = token.text.lower()
        is_brand = txt in brands
        if (
            (token.pos_ in ["NOUN", "PROPN"] or is_brand)
            and not token.is_stop
            and token.pos_ not in ["CCONJ", "DET"]
            and txt not in UNIT_TERMS
        ):
            noun_like_tokens.append((txt, token.pos_, token.idx))
    
    if debug:
        print("🔍 Noun-like tokens:", [t[0] for t in noun_like_tokens])

    # STEP B: Remove quantity tokens
    product_like_tokens = [t for t in noun_like_tokens if t[0] not in quantity_terms]
    product_like_set = {t[0] for t in product_like_tokens}
    noun_phrases = []
    current_phrase, current_idxs = [], []

    for token in doc:
        txt = token.text.lower()
        if txt in product_like_set:
            current_phrase.append(txt)
            current_idxs.append(token.idx)
        else:
            if current_phrase:
                phrase = " ".join(current_phrase).strip()
                if phrase and any(ch.isalpha() for ch in phrase) and len(phrase.split()) <= 6:
                    phrase_start = current_idxs[0]
                    noun_phrases.append((phrase, phrase_start))
                current_phrase, current_idxs = [], []
    if current_phrase:
        phrase = " ".join(current_phrase).strip()
        if phrase and any(ch.isalpha() for ch in phrase) and len(phrase.split()) <= 6:
            phrase_start = current_idxs[0]
            noun_phrases.append((phrase, phrase_start))

    seen = {}
    for phrase, idx in noun_phrases:
        if phrase not in seen or idx < seen[phrase]:
            seen[phrase] = idx
    noun_phrases = [(p, seen[p]) for p in seen]

    results = []

    # STEP D: Match products
    for phrase, phrase_start in noun_phrases:
        phrase_clean = phrase.strip().lower()

        match_row = None
        brand_only = False

        # 1️⃣ Exact match
        exact_match = df[df["ProductName"] == phrase_clean]
        if not exact_match.empty:
            match_row = exact_match.iloc[0].to_dict()

        # 2️⃣ Partial match
        if match_row is None:
            partial_match = df[df["ProductName"].str.contains(rf"\b{re.escape(phrase_clean)}\b", na=False)]
            if not partial_match.empty:
                match_row = partial_match.iloc[0].to_dict()

        # 3️⃣ Fuzzy match
        if match_row is None:
            best_product = process.extractOne(phrase, product_names, scorer=fuzz.token_set_ratio)
            best_brand = process.extractOne(phrase, brands, scorer=fuzz.partial_ratio)

            if best_product and best_product[1] >= 70:
                product_match = best_product[0]
                match_row = df[df["ProductName"] == product_match].iloc[0].to_dict()
            elif best_brand and best_brand[1] >= 80:
                brand_only = True
                brand_match = best_brand[0]
                match_row = df[df["Brand"] == brand_match].iloc[0].to_dict()

        if not match_row:
            continue

        # Find quantity/unit (closest)
        closest_q = None
        min_distance = float("inf")
        for q in quantities:
            q_start, q_end = q.span
            if q_end <= phrase_start:
                distance = phrase_start - q_end
                if distance < min_distance:
                    min_distance = distance
                    closest_q = q

        quantity = None
        unit = None
        if closest_q and min_distance < 60:
            quantity = closest_q.value
            unit = closest_q.unit.name if closest_q.unit else infer_unit_from_surface(closest_q.surface)
        else:
            for token in doc:
                if token.text.lower() in EXTRA_UNITS | UNIT_TERMS:
                    dist = abs(phrase_start - token.idx)
                    if dist < 40:
                        unit = token.text.lower()
                        break

        # Add final product data
        product_data = {
            "ExtractedPhrase": phrase,
            "Brand": match_row.get("Brand"),
            "Category": match_row.get("Category"),
            "SubCategory": match_row.get("SubCategory"),
            "Quantity": quantity,
            "Unit": unit,
        }

        if brand_only:
            product_data["Note"] = "Brand detected but product unspecified"
        else:
            product_data["ProductName"] = match_row.get("ProductName")

        results.append(product_data)

    # --- STEP E: Brand logic integration ---
    for r in results:
        if detected_brand == "Brand not found":
            r["BrandStatus"] = "not found"
            # ⬇️ Start a conversation instead of just returning message
            user_input = input(f"🤔 Do you have a preferred brand for '{r['ExtractedPhrase']}'? (If none, type 'no'): ").strip().lower()
            if user_input and user_input != "no":
                r["Brand"] = user_input
                r["BrandStatus"] = "user provided"
                r["NextAction"] = "Proceed with user-specified brand"
            else:
                r["Brand"] = None
                r["NextAction"] = "Proceed without specific brand"
        else:
            if isinstance(detected_brand, list):
                r["Brand"] = detected_brand[0] if not r.get("Brand") else r["Brand"]
            else:
                r["Brand"] = detected_brand if not r.get("Brand") else r["Brand"]

            r["BrandStatus"] = "found"
            r["NextAction"] = "Proceed with detected brand"

    return {"Intent": intent, "Products": results}


# Example
if __name__ == "__main__":
    samples = [
        "I want Tata salt and 100g rice",
        "Please send 250ml shampoo",
        "Order Colgate toothpaste",
        "I need 1kg sugar",
    ]

    for text in samples:
        print(f"\nInput: {text}")
        parsed = parse_order(text, debug=False)
        print("\nParsed:", parsed)

