"""
CosmoTech Review Sentiment Analysis (Module H).

Uses TF-IDF + Logistic Regression trained on a small labelled demonstration
dataset (clearly marked as synthetic sample data).
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

_TRAINING_DATA = [
    ("Feels lightweight and gives a lovely natural glow", "positive"),
    ("Very gentle on my skin and smells fresh", "positive"),
    ("Controls excess oil well without over-drying", "positive"),
    ("Purest rose mist, very refreshing in summer", "positive"),
    ("My scalp feels nourished and hair looks shinier", "positive"),
    ("Love this Ayurvedic cream, absorbs quickly", "positive"),
    ("Great value for money and soothing on sensitive skin", "positive"),
    ("Too drying for my cheeks in winter", "negative"),
    ("Does not lather much and left my hair tangled", "negative"),
    ("Caused mild irritation and strong smell", "negative"),
    ("Very sticky texture and overpriced", "negative"),
    ("Did not work for me at all, broke me out", "negative"),
    ("Packaging leaked and product feels greasy", "negative"),
    ("Okay moisturiser, nothing extraordinary", "neutral"),
    ("Decent lip balm, average hydration", "neutral"),
    ("It is fine for daily use, neither great nor bad", "neutral"),
    ("Average cleanser, does the basic job", "neutral"),
    ("Neutral scent and standard texture", "neutral"),
]

_vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
_X = _vectorizer.fit_transform([text for text, _ in _TRAINING_DATA])
_y = [label for _, label in _TRAINING_DATA]

_model = LogisticRegression(max_iter=500)
_model.fit(_X, _y)


def analyze_reviews(texts: list[str]) -> dict:
    """Classify a list of review strings and return sentiment breakdown."""
    if not texts:
        return {
            "total": 0,
            "positive_count": 0,
            "negative_count": 0,
            "neutral_count": 0,
            "percentages": {"positive": 0.0, "negative": 0.0, "neutral": 0.0},
            "results": [],
            "note": "Model trained on small synthetic demonstration dataset.",
        }

    X_test = _vectorizer.transform(texts)
    preds = _model.predict(X_test)

    results = [{"text": t, "sentiment": str(p)} for t, p in zip(texts, preds)]
    total = len(results)
    pos = sum(1 for r in results if r["sentiment"] == "positive")
    neg = sum(1 for r in results if r["sentiment"] == "negative")
    neu = sum(1 for r in results if r["sentiment"] == "neutral")

    return {
        "total": total,
        "positive_count": pos,
        "negative_count": neg,
        "neutral_count": neu,
        "percentages": {
            "positive": round((pos / total) * 100, 1),
            "negative": round((neg / total) * 100, 1),
            "neutral": round((neu / total) * 100, 1),
        },
        "results": results,
        "note": "Model trained on small synthetic demonstration dataset.",
    }
