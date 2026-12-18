from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status

from app.database import get_db
from app.schemas.profile import ProfileCreate, ProfileUpdate

router = APIRouter(prefix="/api", tags=["Profile & Dashboard"])


def _clean(doc: dict | None) -> dict | None:
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc


@router.post("/profile", status_code=status.HTTP_201_CREATED)
def create_profile(payload: ProfileCreate) -> dict:
    db = get_db()
    ts = datetime.now(timezone.utc)

    db.users.update_one(
        {"user_id": payload.user_id},
        {
            "$set": {"display_name": payload.display_name, "updated_at": ts},
            "$setOnInsert": {"user_id": payload.user_id, "role": "user", "created_at": ts},
        },
        upsert=True,
    )

    profile_doc = payload.model_dump(exclude={"display_name"})
    profile_doc["updated_at"] = ts
    db.beauty_profiles.update_one(
        {"user_id": payload.user_id},
        {"$set": profile_doc, "$setOnInsert": {"created_at": ts}},
        upsert=True,
    )

    saved = _clean(db.beauty_profiles.find_one({"user_id": payload.user_id}))
    saved["display_name"] = payload.display_name
    return saved


@router.get("/profile/{user_id}")
def get_profile(user_id: str) -> dict:
    db = get_db()
    user = _clean(db.users.find_one({"user_id": user_id}))
    profile = _clean(db.beauty_profiles.find_one({"user_id": user_id}))
    if not profile:
        raise HTTPException(status_code=404, detail=f"Profile for '{user_id}' not found.")
    if user:
        profile["display_name"] = user.get("display_name")
    return profile


@router.put("/profile/{user_id}")
def update_profile(user_id: str, payload: ProfileUpdate) -> dict:
    db = get_db()
    existing = db.beauty_profiles.find_one({"user_id": user_id})
    if not existing:
        raise HTTPException(status_code=404, detail=f"Profile for '{user_id}' not found.")

    updates = payload.model_dump(exclude_none=True)
    ts = datetime.now(timezone.utc)

    if "display_name" in updates:
        display_name = updates.pop("display_name")
        db.users.update_one(
            {"user_id": user_id},
            {"$set": {"display_name": display_name, "updated_at": ts}},
        )

    if updates:
        updates["updated_at"] = ts
        db.beauty_profiles.update_one({"user_id": user_id}, {"$set": updates})

    return get_profile(user_id)


@router.get("/dashboard/{user_id}")
def get_dashboard(user_id: str) -> dict:
    db = get_db()
    profile = get_profile(user_id)

    fav_ids = [
        doc["product_id"]
        for doc in db.interactions.find(
            {"user_id": user_id, "action_type": "favourite"}
        ).sort("created_at", -1).limit(10)
    ]
    recent_ids = [
        doc["product_id"]
        for doc in db.interactions.find(
            {"user_id": user_id, "action_type": "view"}
        ).sort("created_at", -1).limit(10)
    ]

    saved_products = [_clean(p) for p in db.products.find({"product_id": {"$in": fav_ids}})]
    recent_products = [_clean(p) for p in db.products.find({"product_id": {"$in": recent_ids}})]

    return {
        "profile": profile,
        "saved_products": saved_products,
        "recently_viewed": recent_products,
        "preference_summary": {
            "skin_type": profile.get("skin_type"),
            "budget_max": profile.get("budget_max"),
            "currency": profile.get("currency"),
            "preferred_categories": profile.get("preferred_categories", []),
            "ingredient_preferences": profile.get("ingredient_preferences", []),
            "ingredient_exclusions": profile.get("ingredient_exclusions", []),
        },
    }
