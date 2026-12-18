from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_list_products_and_filters():
    res = client.get("/api/products?country=IN&max_price=1000")
    assert res.status_code == 200
    data = res.json()
    assert data["count"] > 0
    assert all(p["country"] == "IN" and p["price"] <= 1000 for p in data["items"])


def test_list_ingredients_search():
    res = client.get("/api/ingredients?search=Neem")
    assert res.status_code == 200
    assert res.json()["count"] >= 1


def test_compare_products():
    res = client.post("/api/products/compare", json={"product_ids": ["prod_001", "prod_002"]})
    assert res.status_code == 200
    assert res.json()["count"] == 2


def test_recommendations():
    res = client.post("/api/recommendations", json={"user_id": "usr_demo", "top_k": 5})
    assert res.status_code == 200
    assert res.json()["count"] <= 5


def test_sentiment_analysis():
    res = client.post("/api/sentiment/analyze", json={"reviews": ["Love this neem wash!", "Too drying"]})
    assert res.status_code == 200
    assert res.json()["total"] == 2


def test_advisor_chat():
    res = client.post("/api/advisor/chat", json={"message": "Show products containing neem", "user_id": "usr_demo"})
    assert res.status_code == 200
    assert "reply" in res.json()


def test_admin_requires_key():
    res = client.post("/api/products", json={})
    assert res.status_code in (401, 422)
