"""
Repeatable (idempotent) database seed script for CosmoTech.
Run from backend/ with venv active:
    python -m scripts.seed_database
"""

from datetime import datetime, timezone
from app.database import ensure_indexes, get_db, ping_db


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


INGREDIENTS = [
    ("ing_neem", "Neem", ["Azadirachta indica", "Nimba"], "Traditional botanical used in Ayurvedic cleansing and clarifying formulations.", ["clarifying", "oil-control", "scalp care"], ["face wash", "soap", "hair oil"], "Patch test recommended for very sensitive skin."),
    ("ing_turmeric", "Turmeric", ["Curcuma longa", "Haridra"], "Golden root valued in traditional skincare for brightening and soothing.", ["brightening", "soothing", "blemish care"], ["face mask", "moisturiser", "face wash"], "May temporarily tint very fair skin if used in high concentration."),
    ("ing_aloe", "Aloe Vera", ["Aloe barbadensis", "Kumari"], "Cooling, hydrating succulent gel used across skin and hair care.", ["hydration", "soothing", "cooling"], ["moisturiser", "toner", "face wash"], "Generally well tolerated; rare sensitivity possible."),
    ("ing_sandalwood", "Sandalwood", ["Santalum album", "Chandana"], "Aromatic wood powder and oil used for calming and cooling skin.", ["calming", "cooling", "fragrance"], ["face mask", "face oil", "soap"], "Check for fragrance sensitivity."),
    ("ing_amla", "Amla", ["Phyllanthus emblica", "Indian Gooseberry"], "Vitamin-C rich fruit traditionally used in hair oils and masks.", ["hair nourishment", "scalp conditioning", "shine"], ["hair oil", "shampoo", "face mask"], "For external cosmetic use only."),
    ("ing_tulsi", "Tulsi", ["Ocimum tenuiflorum", "Holy Basil"], "Sacred herb used in clarifying cleansers and toners.", ["purifying", "balancing", "refreshing"], ["face wash", "toner", "soap"], "Avoid near eyes."),
    ("ing_rose", "Rose", ["Rosa damascena", "Shatapatri"], "Floral hydrosol and extract used for gentle hydration and toning.", ["toning", "hydrating", "soothing"], ["toner", "moisturiser", "lip balm"], "Mild natural fragrance."),
    ("ing_licorice", "Licorice", ["Glycyrrhiza glabra", "Yashtimadhu"], "Root extract valued for soothing and even-toned appearance.", ["brightening", "soothing", "even tone"], ["serum", "moisturiser", "face oil"], "Patch test on reactive skin."),
    ("ing_ashwagandha", "Ashwagandha", ["Withania somnifera"], "Traditional botanical used in nourishing creams and oils.", ["nourishing", "skin conditioning"], ["moisturiser", "face oil", "serum"], "For external cosmetic use only."),
    ("ing_coconut", "Coconut Oil", ["Cocos nucifera", "Narikela"], "Rich emollient oil used in hair oils, soaps, and lip balms.", ["moisturising", "hair conditioning", "barrier care"], ["hair oil", "lip balm", "soap"], "May feel heavy or comedogenic for very oily/acne-prone facial skin."),
    ("ing_saffron", "Saffron", ["Crocus sativus", "Kumkuma"], "Prized spice used in Kumkumadi oils for radiance.", ["radiance", "glow", "conditioning"], ["face oil", "serum", "moisturiser"], "Use in small cosmetic concentrations."),
    ("ing_brahmi", "Brahmi", ["Bacopa monnieri"], "Traditional herb used in scalp and hair conditioning oils.", ["scalp care", "hair conditioning"], ["hair oil", "shampoo"], "For external use only."),
    ("ing_bhringraj", "Bhringraj", ["Eclipta prostrata"], "Classic Ayurvedic hair-care herb for root nourishment.", ["hair care", "scalp nourishment"], ["hair oil", "shampoo"], "May darken light-coloured fabrics."),
    ("ing_hibiscus", "Hibiscus", ["Hibiscus rosa-sinensis", "Japa"], "Flower extract used for soft hair conditioning and gentle exfoliation.", ["hair conditioning", "shine", "gentle care"], ["shampoo", "hair oil", "face mask"], "Rinse thoroughly."),
    ("ing_shikakai", "Shikakai", ["Acacia concinna"], "Traditional natural saponin pod used as a mild hair cleanser.", ["gentle cleansing", "hair softness"], ["shampoo"], "Avoid contact with eyes."),
    ("ing_reetha", "Reetha", ["Sapindus mukorossi", "Soapnut"], "Natural lathering fruit used in herbal cleansers and shampoos.", ["cleansing", "natural lather"], ["shampoo", "face wash"], "Avoid contact with eyes."),
    ("ing_vetiver", "Vetiver", ["Chrysopogon zizanioides", "Ushira"], "Cooling root used in mists, soaps, and body care.", ["cooling", "refreshing", "earthy aroma"], ["toner", "soap"], "Check for essential oil sensitivity."),
    ("ing_manjistha", "Manjistha", ["Rubia cordifolia"], "Traditional root used in clarifying masks and oils.", ["clarifying", "even tone"], ["face mask", "face oil"], "Patch test recommended."),
    ("ing_moringa", "Moringa", ["Moringa oleifera", "Shigru"], "Nutrient-rich seed oil and leaf extract for lightweight moisture.", ["moisturising", "lightweight care"], ["moisturiser", "face oil"], "Generally well tolerated."),
    ("ing_sesame", "Sesame Oil", ["Sesamum indicum", "Tila"], "Warming base oil widely used in traditional Ayurvedic tailams.", ["nourishing", "massage base"], ["face oil", "hair oil"], "Avoid if allergic to sesame."),
    ("ing_shea", "Shea Butter", ["Vitellaria paradoxa"], "Rich plant butter used in lip balms and winter moisturisers.", ["deep moisture", "lip care"], ["lip balm", "moisturiser"], "May feel rich on oily skin."),
    ("ing_teatree", "Tea Tree", ["Melaleuca alternifolia"], "Essential oil often paired with neem in clarifying washes.", ["clarifying", "oil-control"], ["face wash", "soap"], "Always use diluted; avoid eye area."),
]


PRODUCTS = [
    ("prod_001", "Kumkumadi Tailam Radiance Face Oil", "Kama Ayurveda (Sample)", "Traditional saffron-infused facial oil for evening skincare.", "face oil", ["ing_saffron", "ing_sandalwood", "ing_licorice", "ing_sesame"], ["Saffron", "Sandalwood", "Licorice", "Sesame Oil"], 30, "ml", 995, "INR", 4.6, 142, "IN", "Verified Ayurvedic"),
    ("prod_002", "Neem & Tulsi Clarifying Face Wash", "Forest Essentials (Sample)", "Gentle daily gel cleanser formulated with neem and tulsi.", "face wash", ["ing_neem", "ing_tulsi", "ing_aloe"], ["Neem", "Tulsi", "Aloe Vera"], 100, "ml", 675, "INR", 4.4, 98, "IN", "Verified Ayurvedic"),
    ("prod_003", "Purifying Neem Face Wash", "Himalaya (Sample)", "Everyday soap-free herbal face wash with neem and turmeric.", "face wash", ["ing_neem", "ing_turmeric"], ["Neem", "Turmeric"], 150, "ml", 249, "INR", 4.3, 410, "IN", "Verified Ayurvedic"),
    ("prod_004", "Aloe & Rose Hydrating Gel Moisturiser", "Just Herbs (Sample)", "Lightweight non-greasy daily moisturiser for combination skin.", "moisturiser", ["ing_aloe", "ing_rose", "ing_licorice"], ["Aloe Vera", "Rose", "Licorice"], 50, "g", 595, "INR", 4.2, 76, "IN", "Verified Ayurvedic"),
    ("prod_005", "Ashwagandha & Moringa Nourishing Cream", "SoulTree (Sample)", "Rich daily moisturiser for dry and normal skin.", "moisturiser", ["ing_ashwagandha", "ing_moringa", "ing_shea"], ["Ashwagandha", "Moringa", "Shea Butter"], 50, "g", 790, "INR", 4.5, 64, "IN", "Verified Ayurvedic"),
    ("prod_006", "Bhringraj & Amla Intensive Hair Oil", "Kama Ayurveda (Sample)", "Traditional scalp and hair conditioning oil.", "hair oil", ["ing_bhringraj", "ing_amla", "ing_coconut", "ing_sesame"], ["Bhringraj", "Amla", "Coconut Oil", "Sesame Oil"], 200, "ml", 850, "INR", 4.6, 215, "IN", "Verified Ayurvedic"),
    ("prod_007", "Amla & Shikakai Gentle Shampoo", "Khadi Natural (Sample)", "Mild herbal cleanser for soft, manageable hair.", "shampoo", ["ing_amla", "ing_shikakai", "ing_reetha", "ing_hibiscus"], ["Amla", "Shikakai", "Reetha", "Hibiscus"], 210, "ml", 320, "INR", 4.1, 180, "IN", "Verified Ayurvedic"),
    ("prod_008", "Pure Rose & Vetiver Facial Toner", "Forest Essentials (Sample)", "Steam-distilled floral mist for refreshing skin.", "toner", ["ing_rose", "ing_vetiver"], ["Rose", "Vetiver"], 130, "ml", 750, "INR", 4.7, 130, "IN", "Verified Ayurvedic"),
    ("prod_009", "Turmeric & Sandalwood Ubtan Face Mask", "Just Herbs (Sample)", "Traditional ubtan paste for weekly brightening care.", "face mask", ["ing_turmeric", "ing_sandalwood", "ing_manjistha"], ["Turmeric", "Sandalwood", "Manjistha"], 60, "g", 545, "INR", 4.3, 89, "IN", "Verified Ayurvedic"),
    ("prod_010", "Rose & Shea Ayurvedic Lip Balm", "SoulTree (Sample)", "Nourishing lip balm with rose oil and shea butter.", "lip balm", ["ing_rose", "ing_shea", "ing_coconut"], ["Rose", "Shea Butter", "Coconut Oil"], 4, "g", 295, "INR", 4.5, 112, "IN", "Verified Ayurvedic"),
    ("prod_011", "Licorice & Saffron Glow Serum", "Minimalist Ayurveda (Sample)", "Lightweight botanical serum for uneven tone.", "serum", ["ing_licorice", "ing_saffron", "ing_aloe"], ["Licorice", "Saffron", "Aloe Vera"], 30, "ml", 699, "INR", 4.4, 54, "IN", "Verification pending"),
    ("prod_012", "Neem & Tea Tree Bathing Bar", "Khadi Natural (Sample)", "Handmade herbal soap for oily and humid-weather skin.", "soap", ["ing_neem", "ing_teatree", "ing_coconut"], ["Neem", "Tea Tree", "Coconut Oil"], 125, "g", 160, "INR", 4.2, 95, "IN", "Verified Ayurvedic"),
    ("prod_013", "Brahmi & Hibiscus Conditioning Hair Oil", "Biotique (Sample)", "Lightweight hair oil for daily scalp massage.", "hair oil", ["ing_brahmi", "ing_hibiscus", "ing_coconut"], ["Brahmi", "Hibiscus", "Coconut Oil"], 120, "ml", 240, "INR", 4.0, 150, "IN", "Verification pending"),
    ("prod_014", "Sandalwood & Vetiver Cooling Soap", "Kama Ayurveda (Sample)", "Aromatic cleansing bar with sandalwood and vetiver.", "soap", ["ing_sandalwood", "ing_vetiver", "ing_coconut"], ["Sandalwood", "Vetiver", "Coconut Oil"], 125, "g", 425, "INR", 4.5, 67, "IN", "Verified Ayurvedic"),
    ("prod_015", "Tulsi & Aloe Oil-Free Moisturiser", "Himalaya (Sample)", "Light daily lotion for oily and combination skin.", "moisturiser", ["ing_tulsi", "ing_aloe"], ["Tulsi", "Aloe Vera"], 100, "ml", 299, "INR", 4.1, 205, "IN", "Verified Ayurvedic"),
    ("prod_016", "Manjistha & Licorice Night Elixir", "Just Herbs (Sample)", "Botanical facial oil for evening routine.", "face oil", ["ing_manjistha", "ing_licorice", "ing_sesame"], ["Manjistha", "Licorice", "Sesame Oil"], 30, "ml", 895, "INR", 4.4, 48, "IN", "Verified Ayurvedic"),
    ("prod_017", "Reetha & Shikakai Herbal Shampoo", "Biotique (Sample)", "Everyday herbal shampoo with natural lather.", "shampoo", ["ing_reetha", "ing_shikakai", "ing_amla"], ["Reetha", "Shikakai", "Amla"], 190, "ml", 210, "INR", 3.9, 134, "IN", "Verification pending"),
    ("prod_018", "Aloe & Tulsi Soothing Toner", "Khadi Natural (Sample)", "Alcohol-free herbal mist for oily skin.", "toner", ["ing_aloe", "ing_tulsi", "ing_rose"], ["Aloe Vera", "Tulsi", "Rose"], 210, "ml", 225, "INR", 4.2, 82, "IN", "Verified Ayurvedic"),
    ("prod_019", "Coconut & Turmeric Lip Butter", "Forest Essentials (Sample)", "Rich lip butter for dry, chapped lips.", "lip balm", ["ing_coconut", "ing_turmeric", "ing_shea"], ["Coconut Oil", "Turmeric", "Shea Butter"], 5, "g", 525, "INR", 4.6, 73, "IN", "Verified Ayurvedic"),
    ("prod_020", "Moringa & Ashwagandha Barrier Serum", "SoulTree (Sample)", "Concentrated plant serum for dry skin.", "serum", ["ing_moringa", "ing_ashwagandha", "ing_aloe"], ["Moringa", "Ashwagandha", "Aloe Vera"], 30, "ml", 945, "INR", 4.5, 39, "IN", "Verified Ayurvedic"),
    ("prod_021", "Kumkumadi Saffron Face Oil (US Edition)", "Kama Ayurveda (Sample)", "Traditional saffron-infused facial oil for US market.", "face oil", ["ing_saffron", "ing_sandalwood", "ing_licorice"], ["Saffron", "Sandalwood", "Licorice"], 30, "ml", 38, "USD", 4.7, 62, "US", "Verified Ayurvedic"),
    ("prod_022", "Neem & Turmeric Clarifying Wash (US)", "Himalaya USA (Sample)", "Botanical face wash with neem and turmeric.", "face wash", ["ing_neem", "ing_turmeric"], ["Neem", "Turmeric"], 150, "ml", 12, "USD", 4.5, 320, "US", "Verified Ayurvedic"),
    ("prod_023", "Bhringraj Scalp & Hair Oil (US)", "Banyan Botanicals (Sample)", "Traditional sesame-based bhringraj hair oil.", "hair oil", ["ing_bhringraj", "ing_brahmi", "ing_sesame"], ["Bhringraj", "Brahmi", "Sesame Oil"], 118, "ml", 22, "USD", 4.6, 145, "US", "Verified Ayurvedic"),
    ("prod_024", "Rosewater & Vetiver Mist (UK)", "Fushi Wellbeing (Sample)", "Organic floral mist for daily hydration.", "toner", ["ing_rose", "ing_vetiver"], ["Rose", "Vetiver"], 100, "ml", 16, "GBP", 4.4, 58, "UK", "Verified Ayurvedic"),
    ("prod_025", "Synthetic Fragrance Herbal Wash", "Generic Naturals (Sample)", "Herbal-scented cleanser without traditional Ayurvedic base.", "face wash", ["ing_aloe"], ["Aloe Vera"], 100, "ml", 199, "INR", 3.5, 22, "IN", "Not eligible"),
    ("prod_026", "Hibiscus & Amla Hair Mask", "Just Herbs (Sample)", "Conditioning hair mask with hibiscus and amla.", "face mask", ["ing_hibiscus", "ing_amla", "ing_coconut"], ["Hibiscus", "Amla", "Coconut Oil"], 100, "g", 495, "INR", 4.3, 61, "IN", "Verified Ayurvedic"),
    ("prod_027", "Saffron & Rose Day Cream", "Forest Essentials (Sample)", "Rich daytime moisturiser with saffron and rose.", "moisturiser", ["ing_saffron", "ing_rose", "ing_shea"], ["Saffron", "Rose", "Shea Butter"], 50, "g", 1150, "INR", 4.6, 88, "IN", "Verified Ayurvedic"),
    ("prod_028", "Neem & Shikakai Anti-Flake Shampoo", "SoulTree (Sample)", "Clarifying herbal shampoo for scalp care.", "shampoo", ["ing_neem", "ing_shikakai", "ing_tulsi"], ["Neem", "Shikakai", "Tulsi"], 200, "ml", 595, "INR", 4.4, 77, "IN", "Verified Ayurvedic"),
    ("prod_029", "Turmeric & Aloe Night Gel", "Khadi Natural (Sample)", "Cooling overnight gel for blemish-prone skin.", "moisturiser", ["ing_turmeric", "ing_aloe", "ing_tulsi"], ["Turmeric", "Aloe Vera", "Tulsi"], 50, "g", 275, "INR", 4.2, 110, "IN", "Verified Ayurvedic"),
    ("prod_030", "Pure Sesame & Ashwagandha Body Oil", "Banyan Botanicals (Sample)", "Traditional warming oil for dry skin.", "face oil", ["ing_sesame", "ing_ashwagandha"], ["Sesame Oil", "Ashwagandha"], 118, "ml", 20, "USD", 4.7, 94, "US", "Verified Ayurvedic"),
]

RETAILERS = [
    ("ret_nykaa", "Nykaa (Sample)", "IN", "https://www.nykaa.com"),
    ("ret_amazon_in", "Amazon India (Sample)", "IN", "https://www.amazon.in"),
    ("ret_kama", "Kama Ayurveda Direct (Sample)", "IN", "https://www.kamaayurveda.in"),
    ("ret_iherb", "iHerb (Sample)", "US", "https://www.iherb.com"),
]

SAMPLE_REVIEWS = [
    ("rev_001", "prod_001", 5, "Feels lightweight and gives a lovely natural glow.", "positive"),
    ("rev_002", "prod_001", 4, "Good saffron aroma, though slightly pricey.", "positive"),
    ("rev_003", "prod_002", 5, "Very gentle on my combination skin and smells fresh.", "positive"),
    ("rev_004", "prod_003", 4, "Controls excess oil well without over-drying.", "positive"),
    ("rev_005", "prod_003", 2, "Too drying for my dry cheeks in winter.", "negative"),
    ("rev_006", "prod_004", 3, "Okay moisturiser, nothing extraordinary.", "neutral"),
    ("rev_007", "prod_006", 5, "My scalp feels nourished and hair looks shinier.", "positive"),
    ("rev_008", "prod_007", 2, "Does not lather much and left my hair tangled.", "negative"),
    ("rev_009", "prod_008", 5, "Purest rose mist, very refreshing in summer.", "positive"),
    ("rev_010", "prod_010", 3, "Decent lip balm, average hydration.", "neutral"),
]


CATEGORY_IMAGES = {
    "face oil": "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80",
    "face wash": "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80",
    "moisturiser": "https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=600&q=80",
    "hair oil": "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=600&q=80",
    "shampoo": "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80",
    "toner": "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=600&q=80",
    "face mask": "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80",
    "lip balm": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80",
    "serum": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80",
    "soap": "https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=600&q=80",
}


def seed() -> None:
    ping_db()
    db = get_db()
    ensure_indexes(db)
    ts = now_utc()

    for ing_id, name, alt, desc, uses, cats, caution in INGREDIENTS:
        db.ingredients.update_one(
            {"ingredient_id": ing_id},
            {
                "$set": {
                    "ingredient_id": ing_id,
                    "name": name,
                    "alternative_names": alt,
                    "description": desc,
                    "traditional_cosmetic_uses": uses,
                    "product_categories": cats,
                    "caution_notes": caution,
                    "source_and_evidence_type": "Traditional Ayurvedic texts & cosmetic literature (Seeded Demo)",
                    "updated_at": ts,
                },
                "$setOnInsert": {"created_at": ts},
            },
            upsert=True,
        )

    for (
        pid, name, brand, desc, cat, ing_ids, ing_names,
        size_val, size_unit, price, curr, rating, rev_count, country, status
    ) in PRODUCTS:
        db.products.update_one(
            {"product_id": pid},
            {
                "$set": {
                    "product_id": pid,
                    "name": name,
                    "brand": brand,
                    "description": desc,
                    "category": cat,
                    "ingredient_ids": ing_ids,
                    "ingredient_names": ing_names,
                    "size_value": size_val,
                    "size_unit": size_unit,
                    "price": price,
                    "currency": curr,
                    "rating": rating,
                    "review_count": rev_count,
                    "country": country,
                    "image_url": CATEGORY_IMAGES.get(cat, CATEGORY_IMAGES["moisturiser"]),
                    "product_url": f"https://www.nykaa.com/search/result/?q={name.replace(' ', '+')}",
                    "verification_status": status,
                    "data_source": "CosmoTech Seeded Demo Dataset",
                    "is_sample_data": True,
                    "last_updated": ts,
                },
                "$setOnInsert": {"created_at": ts},
            },
            upsert=True,
        )

    for rid, rname, rcountry, rweb in RETAILERS:
        db.retailers.update_one(
            {"retailer_id": rid},
            {
                "$set": {
                    "retailer_id": rid,
                    "name": rname,
                    "country": rcountry,
                    "website": rweb,
                    "updated_at": ts,
                },
                "$setOnInsert": {"created_at": ts},
            },
            upsert=True,
        )

    # Create sample listings for the first 10 products across retailers
    for idx, prod in enumerate(PRODUCTS[:10], start=1):
        pid, _, _, _, _, _, _, _, _, price, curr, _, _, country, _ = prod
        rid = "ret_nykaa" if country == "IN" else "ret_iherb"
        lid = f"lst_{idx:03d}"
        db.product_listings.update_one(
            {"listing_id": lid},
            {
                "$set": {
                    "listing_id": lid,
                    "product_id": pid,
                    "retailer_id": rid,
                    "price": price,
                    "currency": curr,
                    "country": country,
                    "in_stock": True,
                    "listing_url": f"https://example.com/listing/{lid}",
                    "is_sample_data": True,
                    "last_updated": ts,
                },
                "$setOnInsert": {"created_at": ts},
            },
            upsert=True,
        )

    for rev_id, pid, rating, text, sentiment in SAMPLE_REVIEWS:
        db.reviews.update_one(
            {"review_id": rev_id},
            {
                "$set": {
                    "review_id": rev_id,
                    "product_id": pid,
                    "rating": rating,
                    "text": text,
                    "sentiment_label": sentiment,
                    "is_synthetic_sample": True,
                    "updated_at": ts,
                },
                "$setOnInsert": {"created_at": ts},
            },
            upsert=True,
        )

    db.users.update_one(
        {"user_id": "usr_demo"},
        {
            "$set": {
                "user_id": "usr_demo",
                "display_name": "Demo Student",
                "role": "user",
                "updated_at": ts,
            },
            "$setOnInsert": {"created_at": ts},
        },
        upsert=True,
    )

    db.beauty_profiles.update_one(
        {"user_id": "usr_demo"},
        {
            "$set": {
                "user_id": "usr_demo",
                "country": "IN",
                "currency": "INR",
                "skin_type": "combination",
                "skin_tone": "medium",
                "undertone": "warm",
                "ayurvedic_prakriti": None,
                "concerns": ["oil-control", "dullness"],
                "ingredient_preferences": ["Neem", "Turmeric", "Rose"],
                "ingredient_exclusions": ["Mineral Oil"],
                "budget_max": 800,
                "preferred_categories": ["face wash", "moisturiser", "toner"],
                "previously_used_products": ["prod_003"],
                "updated_at": ts,
            },
            "$setOnInsert": {"created_at": ts},
        },
        upsert=True,
    )

    print("Database seeded successfully!")
    print(f"  Ingredients: {db.ingredients.count_documents({})}")
    print(f"  Products:    {db.products.count_documents({})}")
    print(f"  Retailers:   {db.retailers.count_documents({})}")
    print(f"  Listings:    {db.product_listings.count_documents({})}")
    print(f"  Reviews:     {db.reviews.count_documents({})}")
    print(f"  Users:       {db.users.count_documents({})}")


if __name__ == "__main__":
    seed()
