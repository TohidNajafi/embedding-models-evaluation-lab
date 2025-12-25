from fastapi import APIRouter

from app.models.schemas import EmbeddingResult, EmbedInput
from app.services.embedding_service import embedding_service

router = APIRouter(prefix="/embed", tags=["embeddings"])


@router.post("", response_model=EmbeddingResult)
def embed_text(data: EmbedInput) -> EmbeddingResult:
    """
    Get embedding for a single text using a specified model.
    
    Uses the embedding service which handles model validation and error handling.
    """
    return embedding_service.embed_text(data.text, data.model)

