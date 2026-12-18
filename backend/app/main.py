from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import ping_db
from app.routes import advisor_routes, ingredients, ml_routes, products, profile

app = FastAPI(
    title="CosmoTech API",
    description="AI-Powered Ayurvedic Beauty Intelligence Platform",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(profile.router)
app.include_router(products.router)
app.include_router(ingredients.router)
app.include_router(ml_routes.router)
app.include_router(advisor_routes.router)


@app.get("/health", tags=["Health"])
def health_check() -> dict:
    ping_db()
    return {"status": "ok", "database": "connected"}
