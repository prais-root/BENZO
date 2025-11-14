import spacy
import pandas as pd
from quantulum3 import parser
from rapidfuzz import process, fuzz

nlp = spacy.load("en_core_web_sm")

df = pd.read_csv("Groceries.csv")
if "ProductName" not in df.columns:
    raise ValueError("❌ 'ProductName' column not found in CSV")

products = df["ProductName"].dropna().str.lower().str.strip().tolist()

text = "I want 3 dettol soap and 1 harpic bottle"

doc = nlp(text.lower())
quantities = parser.parse(text)

quantity_terms = set()
for q in quantities:
    quantity_terms.update(q.surface.lower().split())

extra_units = {"packet", "pack", "bottle", "bag", "piece", "box", "tin", "can", "bar", "sachet"}
quantity_terms.update(extra_units)

# Step 4: Extract nouns excluding quantity-related words
nouns = [token for token in doc if token.pos_ in ["NOUN", "PROPN"]]
product_like_nouns = [w for w in nouns if w.text.lower() not in quantity_terms]

# Step 5: Match nouns with dataset and link nearest quantity
results = []
for noun in product_like_nouns:
    # Fuzzy match with product names
    best_match = process.extractOne(noun.text.lower(), products, scorer=fuzz.partial_ratio)
    if not best_match or best_match[1] < 70:
        continue

    # Find nearest quantity mention before the noun
    noun_start = noun.idx
    closest_q = None
    min_distance = float("inf")
    closest_extra_unit = None

    # Check numeric + standard units
    for q in quantities:
        q_start, q_end = q.span
        if q_end <= noun_start:
            distance = noun_start - q_end
            if distance < min_distance:
                min_distance = distance
                closest_q = q

    # Check extra packaging words near noun
    for token in doc:
        if token.text.lower() in extra_units:
            distance = abs(noun_start - token.idx)
            if distance < min_distance:
                min_distance = distance
                closest_extra_unit = token.text.lower()

    # Construct structured result
    quantity = None
    unit = None
    if closest_q and min_distance < 40:
        quantity = closest_q.value
        unit = closest_q.unit.name if closest_q.unit else None
    elif closest_extra_unit and min_distance < 40:
        unit = closest_extra_unit

    results.append({
        "item": noun.text.lower(),
        "quantity": quantity,
        "unit": unit
    })

# 🧾 Final Output
print("🧾 Parsed result:")
for r in results:
    print(r)
# import spacy
# import pandas as pd
# from quantulum3 import parser
# from rapidfuzz import process, fuzz

# # Load spaCy model
# nlp = spacy.load("en_core_web_sm")

# # Load dataset
# df = pd.read_csv("Groceries.csv")
# required_cols = {"ProductName", "Brand"}
# if not required_cols.issubset(df.columns):
#     raise ValueError(f"❌ Missing required columns: {required_cols - set(df.columns)}")

# # Normalize dataset fields
# df["ProductName"] = df["ProductName"].str.lower().str.strip()
# df["Brand"] = df["Brand"].fillna("").str.lower().str.strip()

# product_list = df["ProductName"].dropna().unique().tolist()
# brand_list = df["Brand"].dropna().unique().tolist()

# def extract_grocery_info(text):
#     doc = nlp(text.lower())
#     quantities = parser.parse(text)

#     # Collect words found in quantity expressions
#     quantity_terms = set()
#     for q in quantities:
#         quantity_terms.update(q.surface.lower().split())

#     # Common packaging terms
#     quantity_terms.update({"packet", "pack", "bottle", "bag", "box", "tin", "can", "bar", "sachet"})

#     # Extract nouns, excluding quantity words
#     nouns = [token.text for token in doc if token.pos_ in ["NOUN", "PROPN"]]
#     product_like_nouns = [w for w in nouns if w not in quantity_terms]

#     results = []

#     for noun in product_like_nouns:
#         brand_match = process.extractOne(noun, brand_list, scorer=fuzz.partial_ratio)
#         product_match = process.extractOne(noun, product_list, scorer=fuzz.partial_ratio)

#         # Prefer brand match if strong
#         if brand_match and brand_match[1] >= 80:
#             brand = brand_match[0]
#             # Get products of that brand
#             brand_products = df[df["Brand"] == brand]["ProductName"].tolist()
#             # Try to infer product from nearby word
#             context_words = [t.text for t in doc if t.pos_ == "NOUN" and t.text != noun]
#             product_guess = None
#             for cw in context_words:
#                 match = process.extractOne(cw, brand_products, scorer=fuzz.partial_ratio)
#                 if match and match[1] >= 70:
#                     product_guess = match[0]
#                     break
#             results.append({
#                 "brand": brand.title(),
#                 "product": (product_guess or brand.title()),
#                 "quantity": None,
#                 "unit": None
#             })

#         elif product_match and product_match[1] >= 75:
#             product = product_match[0]
#             brand = df.loc[df["ProductName"] == product, "Brand"].iloc[0]
#             results.append({
#                 "brand": brand.title() if brand else None,
#                 "product": product,
#                 "quantity": None,
#                 "unit": None
#             })

#     # Attach quantities where close
#     for r in results:
#         item_pos = text.lower().find(r["product"].split()[0])
#         closest_q = None
#         min_distance = float("inf")
#         for q in quantities:
#             q_start, q_end = q.span
#             if q_end <= item_pos:
#                 distance = item_pos - q_end
#                 if distance < min_distance:
#                     min_distance = distance
#                     closest_q = q
#         if closest_q and min_distance < 40:
#             r["quantity"] = closest_q.value
#             r["unit"] = closest_q.unit.name if closest_q.unit else None

#     return results


# # 🧠 Example usage
# text = "I want 2 Dettol soaps and 1 Lifebuoy handwash"
# results = extract_grocery_info(text)

# for r in results:
#     print(r)
