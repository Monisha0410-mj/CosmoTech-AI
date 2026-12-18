from fastapi import APIRouter, HTTPException, Query
from app.database import get_db

router = APIRouter(prefix="/api/ingredients", tags=["Ingredients"])


def _clean(doc: dict | None) -> dict | None:
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc


@router.get("")
def list_ingredients(search: str | None = Query(default=None)) -> dict:
    db = get_db()
    query: dict = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"alternative_names": {"$regex": search, "$options": "i"}},
            {"traditional_cosmetic_uses": {"$regex": search, "$options": "i"}},
        ]
    items = [_clean(doc) for doc in db.ingredients.find(query).sort("name", 1)]
    return {"count": len(items), "items": items}


@router.get("/{ingredient_id}")
def get_ingredient(ingredient_id: str) -> dict:
    db = get_db()
    ing = _clean(db.ingredients.find_one({"ingredient_id": ingredient_id}))
    if not ing:
        raise HTTPException(status_code=404, detail=f"Ingredient '{ingredient_id}' not found.")
    return ing
