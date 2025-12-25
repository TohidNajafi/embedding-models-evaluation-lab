
from fastapi import APIRouter

from app.models.schemas import EmbedInput, SearchInput, SearchResponse, StoreResponse
from app.services.models_service import models_service
from app.services.ollama_service import ollama_service
from app.services.qdrant_service import qdrant_service

router = APIRouter(prefix="/search", tags=["search"])


@router.post("/store", response_model=StoreResponse)
def store_document(data: EmbedInput) -> StoreResponse:
    """
    Store a document with its embedding in the vector database.
    
    The text is embedded using the specified model and stored in Qdrant.
    """
    # Get model info and embedding
    model_info = models_service.get_model_info(data.model)
    embedding_result = ollama_service.get_embedding(data.model, data.text, model_info)

    # Store in Qdrant
    document_id = qdrant_service.store_document(embedding_result.vector, data.text)

    return StoreResponse(stored=True, document_id=document_id)


@router.post("", response_model=SearchResponse)
def search_documents(data: SearchInput) -> SearchResponse:
    """
    Perform semantic search on stored documents.
    
    The query is embedded using the specified model, then searched against
    stored documents in Qdrant.
    """
    # Get model info and embed query
    model_info = models_service.get_model_info(data.model)
    embedding_result = ollama_service.get_embedding(data.model, data.query, model_info)

    # Search in Qdrant
    results = qdrant_service.search(embedding_result.vector, top_k=data.top_k)

    return SearchResponse(
        results=results,
        query=data.query,
        model=data.model,
    )

