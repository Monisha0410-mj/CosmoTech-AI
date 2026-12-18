from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import get_db
from app.schemas.product import ProductCompareRequest, ProductCreate, ProductUpdate
from app.utils.auth import require_admin

router = APIRouter(prefix="/api/products", tags=["Products"])


def _clean(doc: dict | None) -> dict | None:
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc


@router.get("")
def list_products(
    search: str | None = Query(default=None, description="Search name, description, or ingredients"),
    category: str | None = Query(default=None),
    country: str | None = Query(default=None),
    ingredient: str | None = Query(default=None),
    max_price: float | None = Query(default=None, gt=0),
    verification_status: str | None = Query(default=None),
    sort_by: str = Query(default="rating", pattern="^(price|rating)$"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
    limit: int = Query(default=50, ge=1, le=100),
) -> dict:
    db = get_db()
    query: dict = {}

    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"ingredient_names": {"$regex": search, "$options": "i"}},
        ]
    if category:
        query["category"] = {"$regex": f"^{category}$", "$options": "i"}
    if country:
        query["country"] = country.upper()
    if ingredient:
        query["ingredient_names"] = {"$regex": ingredient, "$options": "i"}
    if max_price is not None:
        query["price"] = {"$lte": max_price}
    if verification_status:
        query["verification_status"] = verification_status

    direction = 1 if sort_order == "asc" else -1
    cursor = db.products.find(query).sort(sort_by, direction).limit(limit)
    items = [_clean(doc) for doc in cursor]
    return {"count": len(items), "items": items}


@router.get("/{product_id}")
def get_product(product_id: str) -> dict:
    db = get_db()
    product = _clean(db.products.find_one({"product_id": product_id}))
    if not product:
        raise HTTPException(status_code=404, detail=f"Product '{product_id}' not found.")

    listings = list(db.product_listings.find({"product_id": product_id}))
    for lst in listings:
        _clean(lst)
        retailer = _clean(db.retailers.find_one({"retailer_id": lst.get("retailer_id")}))
        lst["retailer_name"] = retailer["name"] if retailer else lst.get("retailer_id")

    product["listings"] = listings
    return product


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_product(payload: ProductCreate) -> dict:
    db = get_db()
    if db.products.find_one({"product_id": payload.product_id}):
        raise HTTPException(status_code=400, detail=f"Product '{payload.product_id}' already exists.")

    ts = datetime.now(timezone.utc)
    doc = payload.model_dump()
    doc["data_source"] = "Admin Created"
    doc["is_sample_data"] = False
    doc["created_at"] = ts
    doc["last_updated"] = ts
    db.products.insert_one(doc)
    return _clean(doc)


@router.put("/{product_id}", dependencies=[Depends(require_admin)])
def update_product(product_id: str, payload: ProductUpdate) -> dict:
    db = get_db()
    if not db.products.find_one({"product_id": product_id}):
        raise HTTPException(status_code=404, detail=f"Product '{product_id}' not found.")

    updates = payload.model_dump(exclude_none=True)
    if updates:
        updates["last_updated"] = datetime.now(timezone.utc)
        db.products.update_one({"product_id": product_id}, {"$set": updates})

    return _clean(db.products.find_one({"product_id": product_id}))


@router.delete("/{product_id}", dependencies=[Depends(require_admin)])
def delete_product(product_id: str) -> dict:
    db = get_db()
    result = db.products.delete_one({"product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"Product '{product_id}' not found.")
    return {"deleted": True, "product_id": product_id}


@router.post("/compare")
def compare_products(payload: ProductCompareRequest) -> dict:
    db = get_db()
    products = [_clean(p) for p in db.products.find({"product_id": {"$in": payload.product_ids}})]
    if len(products) < 2:
        raise HTTPException(status_code=404, detail="At least 2 valid products are required for comparison.")

    compared = []
    for p in products:
        size_val = p.get("size_value") or 0
        size_unit = (p.get("size_unit") or "").lower()
        price = p.get("price") or 0
        price_per_100 = round((price / size_val) * 100, 2) if size_val > 0 and size_unit in {"ml", "g"} else None

        listings = list(db.product_listings.find({"product_id": p["product_id"]}))
        retailer_names = []
        for lst in listings:
            ret = db.retailers.find_one({"retailer_id": lst.get("retailer_id")})
            if ret:
                retailer_names.append(ret["name"])

        compared.append({
            "product_id": p["product_id"],
            "name": p["name"],
            "brand": p["brand"],
            "category": p["category"],
            "price": price,
            "currency": p.get("currency"),
            "size": f"{size_val} {p.get('size_unit', '')}".strip(),
            "price_per_100_unit": price_per_100,
            "rating": p.get("rating"),
            "review_count": p.get("review_count"),
            "country": p.get("country"),
            "ingredients": p.get("ingredient_names", []),
            "retailers": retailer_names or ["Direct / Sample"],
            "verification_status": p.get("verification_status"),
        })

    return {"count": len(compared), "comparison": compared}
