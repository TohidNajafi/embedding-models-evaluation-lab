from fastapi import APIRouter

from app.api.v1.routes import compare, datasets, embeddings, models, playground, search
from app.core.config import settings

api_router = APIRouter(prefix=settings.api_prefix)

# Include all route modules
api_router.include_router(models.router)
api_router.include_router(embeddings.router)
api_router.include_router(search.router)
api_router.include_router(playground.router)
api_router.include_router(compare.router)
api_router.include_router(datasets.router)
