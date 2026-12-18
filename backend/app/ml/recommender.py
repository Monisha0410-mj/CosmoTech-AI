"""
CosmoTech ML Recommendation Engine (Module E).

Workflow:
1. Candidate filtering (budget, category, country, ingredient exclusions).
2. Feature extraction (description + ingredients + category).
3. TF-IDF vectorisation.
4. Cosine similarity between user preference text and product text.
5. Transparent weighted heuristic ranking (NOT a trained supervised model):
   - Preference match (TF-IDF cosine similarity): 35%
   - Ingredient match: 25%
   - Review quality (rating): 20%
   - Budget suitability: 15%
   - Data completeness: 5%
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.database import get_db


def recommend_products(
    user_id: str | None = None,
    skin_type: str | None = None,
    concerns: list[str] | None = None,
    ingredient_preferences: list[str] | None = None,
    ingredient_exclusions: list[str] | None = None,
    preferred_categories: list[str] | None = None,
    budget_max: float | None = None,
    country: str | None = None,
    top_k: int = 5,
) -> dict:
    db = get_db()

    # Load saved profile if user_id is provided
    if user_id:
        profile = db.beauty_profiles.find_one({"user_id": user_id}) or {}
        skin_type = skin_type or profile.get("skin_type")
        concerns = concerns if concerns is not None else profile.get("concerns", [])
        ingredient_preferences = (
            ingredient_preferences
            if ingredient_preferences is not None
            else profile.get("ingredient_preferences", [])
        )
        ingredient_exclusions = (
            ingredient_exclusions
            if ingredient_exclusions is not None
            else profile.get("ingredient_exclusions", [])
        )
        preferred_categories = (
            preferred_categories
            if preferred_categories is not None
            else profile.get("preferred_categories", [])
        )
        budget_max = budget_max if budget_max is not None else profile.get("budget_max")
        country = country or profile.get("country")

    concerns = concerns or []
    ingredient_preferences = ingredient_preferences or []
    ingredient_exclusions = [e.lower() for e in (ingredient_exclusions or [])]
    preferred_categories = [c.lower() for c in (preferred_categories or [])]

    # Step 1: Candidate filtering
    query: dict = {"verification_status": {"$ne": "Not eligible"}}
    if country:
        query["country"] = country.upper()
    if budget_max is not None:
        query["price"] = {"$lte": budget_max}
    if preferred_categories:
        query["category"] = {"$in": preferred_categories}

    candidates = list(db.products.find(query))
    # Fallback: if strict category/budget filter returns 0, relax category filter
    if not candidates and preferred_categories:
        query.pop("category", None)
        candidates = list(db.products.find(query))

    # Exclude products containing user-declared excluded ingredients
    filtered = []
    for p in candidates:
        ing_lower = [i.lower() for i in p.get("ingredient_names", [])]
        if any(excl in ing for excl in ingredient_exclusions for ing in ing_lower):
            continue
        filtered.append(p)

    if not filtered:
        return {
            "count": 0,
            "recommendations": [],
            "note": "No matching products found within your filters.",
        }

    # Step 2 & 3: Feature extraction + TF-IDF vectorisation
    user_query_text = " ".join(
        filter(None, [skin_type, *concerns, *ingredient_preferences, *preferred_categories])
    ).strip() or "ayurvedic skincare"

    product_texts = [
        " ".join([
            p.get("name", ""),
            p.get("category", ""),
            p.get("description", ""),
            " ".join(p.get("ingredient_names", [])),
        ])
        for p in filtered
    ]

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform([user_query_text, *product_texts])
    similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

    # Step 5: Transparent weighted ranking
    pref_ing_lower = {i.lower() for i in ingredient_preferences}
    scored = []
    for idx, p in enumerate(filtered):
        pref_score = float(similarities[idx])  # 0..1

        prod_ings = {i.lower() for i in p.get("ingredient_names", [])}
        if pref_ing_lower:
            ing_score = len(pref_ing_lower & prod_ings) / len(pref_ing_lower)
        else:
            ing_score = 0.5

        review_score = min(float(p.get("rating", 0)) / 5.0, 1.0)

        if budget_max and budget_max > 0:
            budget_score = max(0.0, 1.0 - (float(p.get("price", 0)) / budget_max) * 0.5)
        else:
            budget_score = 0.7

        required_fields = ["name", "description", "ingredient_names", "price", "size_value"]
        completeness = sum(1 for f in required_fields if p.get(f)) / len(required_fields)

        total_score = (
            0.35 * pref_score
            + 0.25 * ing_score
            + 0.20 * review_score
            + 0.15 * budget_score
            + 0.05 * completeness
        )

        reasons = []
        if pref_score > 0.1:
            reasons.append("Matches your skin & concern profile")
        matched_ings = [i for i in p.get("ingredient_names", []) if i.lower() in pref_ing_lower]
        if matched_ings:
            reasons.append(f"Contains preferred ingredients: {', '.join(matched_ings)}")
        if p.get("rating", 0) >= 4.3:
            reasons.append(f"Well-rated ({p.get('rating')}/5)")
        if not reasons:
            reasons.append("Fits your budget and country availability")

        cautions = []
        if p.get("verification_status") != "Verified Ayurvedic":
            cautions.append(f"Status: {p.get('verification_status')}")
        if p.get("is_sample_data"):
            cautions.append("Seeded demo product data")

        scored.append({
            "product_id": p["product_id"],
            "product_name": p["name"],
            "brand": p["brand"],
            "category": p["category"],
            "match_score": round(total_score * 100, 1),
            "price": p["price"],
            "currency": p.get("currency"),
            "ingredients": p.get("ingredient_names", []),
            "reasons": reasons,
            "caution_or_missing_info": cautions,
        })

    scored.sort(key=lambda x: x["match_score"], reverse=True)
    return {
        "count": min(top_k, len(scored)),
        "scoring_method": "TF-IDF + Cosine Similarity + Transparent Weighted Heuristic",
        "recommendations": scored[:top_k],
    }
