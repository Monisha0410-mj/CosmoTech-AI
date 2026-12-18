# CosmoTech — College Presentation & Viva Guide

## 1. Abstract
CosmoTech is an AI-powered Ayurvedic Beauty Intelligence Platform built with FastAPI, MongoDB, Scikit-learn, and React. It helps users discover verified Ayurvedic cosmetics, understand traditional ingredients, compare products across retailers, and receive personalised recommendations without making medical claims.

## 2. Problem Statement & Objectives
- **Problem:** Consumers struggle to distinguish genuine Ayurvedic cosmetics from generic herbal products, compare prices per 100 ml/g, and match products to their skin preferences.
- **Objectives:** Build a structured Ayurvedic product & ingredient database, implement TF-IDF + Cosine Similarity recommendations, provide review sentiment analysis, and offer an AI Beauty Advisor with rule-based fallback.

## 3. Existing vs. Proposed System
- **Existing:** Scattered e-commerce listings, no ingredient-level traditional use lookup, no transparent Ayurvedic verification status.
- **Proposed:** Unified catalogue with 3 transparent verification statuses, separated product vs. retailer listings, ML-based ranking, and a grounded AI Advisor.

## 4. Architecture & Database
- **Backend:** FastAPI + Pydantic + PyMongo.
- **Database:** MongoDB with 8 collections (`users`, `beauty_profiles`, `products`, `ingredients`, `retailers`, `product_listings`, `reviews`, `interactions`).
- **Frontend:** React + Vite.

## 5. ML Workflow & Algorithms
1. **Recommendation Engine:** Candidate filtering → TF-IDF vectorisation → Cosine Similarity → Transparent weighted heuristic (35% preference, 25% ingredient, 20% rating, 15% budget, 5% completeness).
2. **Sentiment Analysis:** TF-IDF + Logistic Regression trained on labelled synthetic demo reviews.

## 6. Limitations & Future Scope
- **Limitations:** Uses a seeded demonstration dataset (30 products, 22 ingredients) and synthetic sample reviews; heuristic weights are provisional.
- **Future Scope:** Live retailer price APIs, user authentication (JWT), and larger real-world review datasets.

## 7. 5-Minute Demo Script
1. **Home & Explore (1 min):** Show the warm ivory/sage UI, filter by country/category/budget.
2. **Ingredients (45s):** Search `Neem` and `Turmeric` to show traditional cosmetic uses and caution notes.
3. **Recommendations (1 min):** Click *Generate Top 5 Recommendations* and explain TF-IDF + Cosine Similarity.
4. **AI Advisor & Compare (1.5 min):** Ask *"Recommend an Ayurvedic moisturiser under 800"* and compare `prod_001` vs `prod_002`.
5. **Swagger UI & Tests (45s):** Show `/docs` and `pytest` passing.

## 8. Viva Questions & Answers
- **Q: Why MongoDB instead of SQL?** Flexible document schema for varying product attributes and ingredient arrays, with fast text indexes.
- **Q: Is your recommendation engine a deep learning model?** No, it uses lightweight TF-IDF + Cosine Similarity + a transparent weighted heuristic, ideal for 8 GB RAM without a GPU.
- **Q: Does CosmoTech give medical advice?** No. It strictly provides cosmetic information and keeps skin type, skin tone, and optional Prakriti separate.
