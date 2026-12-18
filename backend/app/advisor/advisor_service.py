"""
CosmoTech AI Ayurvedic Beauty Advisor (Module F).

Uses controlled backend retrieval tools (profile, product search,
ingredient lookup, ML recommendations) + optional Gemini API generation,
with a clear rule-based fallback when GEMINI_API_KEY is not configured.
"""

import re
import httpx

from app.config import get_settings
from app.database import get_db
from app.ml.recommender import recommend_products


def _retrieve_context(message: str, user_id: str | None) -> dict:
    db = get_db()
    msg_lower = message.lower()

    profile = db.beauty_profiles.find_one({"user_id": user_id}) if user_id else None

    # Extract optional budget like "under 800" or "under ₹800"
    budget_match = re.search(r"(?:under|below|max)\s*[₹$£]?\s*(\d+)", msg_lower)
    budget_max = float(budget_match.group(1)) if budget_match else None

    # Search matching ingredients
    matched_ingredients = []
    for ing in db.ingredients.find():
        if ing["name"].lower() in msg_lower:
            matched_ingredients.append({
                "name": ing["name"],
                "uses": ing.get("traditional_cosmetic_uses", []),
                "caution": ing.get("caution_notes", ""),
            })

    # Search matching products
    prod_query: dict = {"verification_status": {"$ne": "Not eligible"}}
    if budget_max:
        prod_query["price"] = {"$lte": budget_max}

    keywords = [w for w in re.findall(r"[a-zA-Z]+", msg_lower) if len(w) > 3]
    if matched_ingredients:
        prod_query["ingredient_names"] = {"$in": [i["name"] for i in matched_ingredients]}
    elif any(cat in msg_lower for cat in ["moisturiser", "moisturizer", "face wash", "hair oil", "shampoo", "toner", "serum", "face oil", "lip balm"]):
        for cat in ["moisturiser", "face wash", "hair oil", "shampoo", "toner", "serum", "face oil", "lip balm"]:
            if cat in msg_lower or (cat == "moisturiser" and "moisturizer" in msg_lower):
                prod_query["category"] = cat
                break

    products = list(db.products.find(prod_query).sort("rating", -1).limit(5))
    if not products and keywords:
        products = list(
            db.products.find({"name": {"$regex": "|".join(keywords[:3]), "$options": "i"}}).limit(5)
        )

    recs = []
    if "recommend" in msg_lower or "saved" in msg_lower or "suggest" in msg_lower:
        recs = recommend_products(user_id=user_id, budget_max=budget_max, top_k=3).get("recommendations", [])

    return {
        "profile_summary": {
            "skin_type": profile.get("skin_type") if profile else None,
            "budget_max": profile.get("budget_max") if profile else budget_max,
            "country": profile.get("country") if profile else None,
        },
        "ingredients": matched_ingredients,
        "products": [
            {
                "product_id": p["product_id"],
                "name": p["name"],
                "brand": p["brand"],
                "category": p["category"],
                "price": p["price"],
                "currency": p.get("currency"),
                "rating": p.get("rating"),
                "image_url": p.get("image_url", ""),
                "ingredients": p.get("ingredient_names", []),
            }
            for p in products
        ],
        "recommendations": recs,
    }


def _rule_based_reply(message: str, ctx: dict) -> str:
    parts = ["[Rule-Based Fallback Mode — No LLM API Key Configured]"]

    if ctx["ingredients"]:
        ing_lines = [
            f"- **{i['name']}**: Traditional cosmetic uses: {', '.join(i['uses'])}. Caution: {i['caution']}"
            for i in ctx["ingredients"]
        ]
        parts.append("Ingredient insights:\n" + "\n".join(ing_lines))

    if ctx["recommendations"]:
        rec_lines = [
            f"- **{r['product_name']}** ({r['currency']} {r['price']}) — Match {r['match_score']}%"
            for r in ctx["recommendations"]
        ]
        parts.append("Personalised recommendations:\n" + "\n".join(rec_lines))
    elif ctx["products"]:
        prod_lines = [
            f"- **{p['name']}** by {p['brand']} ({p['currency']} {p['price']}, {p['rating']}/5)"
            for p in ctx["products"]
        ]
        parts.append("Matching Ayurvedic products:\n" + "\n".join(prod_lines))
    else:
        parts.append("No exact product matches found. Try asking about neem, turmeric, face wash, or moisturisers.")

    parts.append("Note: CosmoTech provides cosmetic information only, not medical advice.")
    return "\n\n".join(parts)


def chat_with_advisor(message: str, user_id: str | None = None) -> dict:
    settings = get_settings()
    ctx = _retrieve_context(message, user_id)

    if not settings.gemini_api_key:
        return {
            "mode": "rule_based_fallback",
            "reply": _rule_based_reply(message, ctx),
            "retrieved_context": ctx,
        }

    prompt = (
        "You are CosmoTech, an AI Ayurvedic Beauty Advisor. "
        "You are a cosmetic information assistant, NOT a doctor. Never make medical diagnoses. "
        "Answer the user's question using ONLY the retrieved database context below.\n\n"
        f"User question: {message}\n\n"
        f"Retrieved context: {ctx}"
    )

    try:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.0-flash:generateContent?key={settings.gemini_api_key}"
        )
        resp = httpx.post(
            url,
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=15.0,
        )
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        return {"mode": "gemini_llm", "reply": text, "retrieved_context": ctx}
    except Exception:
        return {
            "mode": "rule_based_fallback",
            "reply": _rule_based_reply(message, ctx),
            "retrieved_context": ctx,
        }
