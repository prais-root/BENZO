# from quantulum3 import parser
# text = "I want one and half kilograms of rice and 3 liters of milk."
# quantities = parser.parse(text)
# for q in quantities:
#     print(q.value, q.unit.name)


# from word2num import word2num
# def safe_text2num(text):
#     return word2num("one quarter")
# print(safe_text2num("one and a half"))  # → 1.5

# from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

# model_name = "ai4bharat/indictrans2-ta-en"
# tokenizer = AutoTokenizer.from_pretrained(model_name)
# model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

# def translate_ta_to_en(text):
#     input_text = f"<2en> {text}"
#     inputs = tokenizer(input_text, return_tensors="pt")
#     output_tokens = model.generate(**inputs, max_length=128)
#     return tokenizer.decode(output_tokens[0], skip_special_tokens=True)

# print(translate_ta_to_en("என்ன செய்கிறாய்"))

# from sentence_transformers import SentenceTransformer, util
# import pandas as pd

# model = SentenceTransformer('all-MiniLM-L6-v2')
# df = pd.read_csv("groceries.csv")
# df["embeddings"] = df["ProductName"].apply(lambda x: model.encode(x, convert_to_tensor=True))
# query = "onioonnn"
# query_emb = model.encode(query, convert_to_tensor=True)
# df["score"] = df["embeddings"].apply(lambda emb: float(util.cos_sim(query_emb, emb)))
# print(df.sort_values("score", ascending=False).head(5)[["ProductName", "score"]])

# from symspellpy import SymSpell, Verbosity

# sym_spell = SymSpell(max_dictionary_edit_distance=2)
# sym_spell.create_dictionary_entry("onion", 1)
# sym_spell.create_dictionary_entry("harpic", 1)
# sym_spell.create_dictionary_entry("aashirvaad", 1)

# input_term = "oninn"
# suggestions = sym_spell.lookup(input_term, Verbosity.CLOSEST)
# print(suggestions[0].term)  # -> onion
import spacy
import pandas as pd
from quantulum3 import parser
from rapidfuzz import process, fuzz

# Load spaCy model
nlp = spacy.load("en_core_web_sm")

# Load dataset
df = pd.read_csv("Groceries.csv")
if "ProductName" not in df.columns:
    raise ValueError("❌ 'ProductName' column not found in CSV")

# Normalize product names
products = df["ProductName"].dropna().str.lower().str.strip().tolist()

# Input text
text = "I want 2 kg of sugar and 1 packet of salt and onions"

# Step 1: Parse text
doc = nlp(text.lower())
quantities = parser.parse(text)

# Step 2: Collect words in detected quantities
quantity_terms = set()
for q in quantities:
    quantity_terms.update(q.surface.lower().split())

# Step 3: Add fallback packaging words
extra_units = {"packet", "pack", "bottle", "bag", "piece", "box", "tin", "can", "bar", "sachet"}
quantity_terms.update(extra_units)

# Step 4: Extract nouns excluding quantity-related words
nouns = [token.text for token in doc if token.pos_ in ["NOUN", "PROPN"]]
product_like_nouns = [w for w in nouns if w.lower() not in quantity_terms]

# Step 5: Fuzzy match (return original noun)
found_products = []
for noun in product_like_nouns:
    best_match = process.extractOne(noun, products, scorer=fuzz.partial_ratio)
    if best_match and best_match[1] >= 70:
        found_products.append(noun)

found_products = list(dict.fromkeys(found_products))

# Print results
print("🧾 Quantulum3 quantities found:", [q.surface for q in quantities])
print("🚫 Excluding:", quantity_terms)
print("🛒 Nouns found:", nouns)
print("✅ Product-like nouns:", product_like_nouns)
print("🏷️ Matched valid products (user words):", found_products)
