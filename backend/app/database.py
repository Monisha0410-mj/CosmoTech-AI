import certifi
from pymongo import ASCENDING, DESCENDING, TEXT, MongoClient
from pymongo.database import Database

from app.config import get_settings

_client: MongoClient | None = None


def get_client() -> MongoClient:
    """Return a singleton MongoClient connected to MongoDB Atlas."""
    global _client
    if _client is None:
        settings = get_settings()
        kwargs = {"serverSelectionTimeoutMS": 5000}
        if settings.mongodb_uri.startswith("mongodb+srv://") or "tls=true" in settings.mongodb_uri.lower():
            kwargs["tlsCAFile"] = certifi.where()
            if settings.app_env == "development":
                kwargs["tlsAllowInvalidCertificates"] = True
        _client = MongoClient(settings.mongodb_uri, **kwargs)
    return _client


def get_db() -> Database:
    """Return the configured MongoDB database instance."""
    settings = get_settings()
    return get_client()[settings.mongodb_db_name]


def ping_db() -> bool:
    """Verify that MongoDB Atlas is reachable."""
    get_client().admin.command("ping")
    return True


def ensure_indexes(db: Database) -> None:
    """Create all required indexes idempotently."""
    db.users.create_index([("user_id", ASCENDING)], unique=True)
    db.beauty_profiles.create_index([("user_id", ASCENDING)], unique=True)

    db.products.create_index([("product_id", ASCENDING)], unique=True)
    db.products.create_index([("category", ASCENDING)])
    db.products.create_index([("brand", ASCENDING)])
    db.products.create_index([("country", ASCENDING)])
    db.products.create_index([("price", ASCENDING)])
    db.products.create_index([("ingredient_names", ASCENDING)])
    db.products.create_index(
        [("name", TEXT), ("description", TEXT), ("ingredient_names", TEXT)],
        name="products_text_idx",
    )

    db.ingredients.create_index([("ingredient_id", ASCENDING)], unique=True)
    db.ingredients.create_index([("name", ASCENDING)])
    db.ingredients.create_index(
        [
            ("name", TEXT),
            ("alternative_names", TEXT),
            ("traditional_cosmetic_uses", TEXT),
        ],
        name="ingredients_text_idx",
    )

    db.retailers.create_index([("retailer_id", ASCENDING)], unique=True)

    db.product_listings.create_index([("listing_id", ASCENDING)], unique=True)
    db.product_listings.create_index([("product_id", ASCENDING)])
    db.product_listings.create_index([("retailer_id", ASCENDING)])

    db.reviews.create_index([("review_id", ASCENDING)], unique=True)
    db.reviews.create_index([("product_id", ASCENDING)])

    db.interactions.create_index(
        [("user_id", ASCENDING), ("action_type", ASCENDING), ("created_at", DESCENDING)]
    )
