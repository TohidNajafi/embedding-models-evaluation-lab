import uuid

from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, VectorParams

from app.core.config import settings
from app.models.schemas import SearchResult


class QdrantService:
    """Service for handling Qdrant vector database operations."""

    def __init__(
        self,
        url: str = None,
        collection_name: str = None,
        vector_size: int = None,
        distance: str = None,
    ):
        self.url = url or settings.qdrant_url
        self.collection_name = collection_name or settings.qdrant_collection
        self.vector_size = vector_size or settings.qdrant_vector_size
        self.distance = distance or settings.qdrant_distance
        self.client = QdrantClient(url=self.url)
        self._ensure_collection()

    def _ensure_collection(self) -> None:
        """Create collection if it doesn't exist."""
        try:
            self.client.get_collection(self.collection_name)
        except Exception:
            self.client.create_collection(
                self.collection_name,
                vectors_config=VectorParams(
                    size=self.vector_size, distance=self.distance
                ),
            )

    def store_document(self, vector: list[float], text: str) -> str:
        """
        Store a document with its embedding vector.

        Args:
            vector: Embedding vector
            text: Original text content

        Returns:
            Document ID
        """
        point = PointStruct(
            id=str(uuid.uuid4()),
            vector=vector,
            payload={"text": text},
        )

        self.client.upsert(collection_name=self.collection_name, points=[point])
        return point.id

    def search(
        self, query_vector: list[float], top_k: int = 5
    ) -> list[SearchResult]:
        """
        Search for similar documents.

        Args:
            query_vector: Query embedding vector
            top_k: Number of results to return

        Returns:
            List of search results with scores
        """
        results = self.client.search(
            collection_name=self.collection_name,
            query_vector=query_vector,
            limit=top_k,
        )

        return [
            SearchResult(
                score=res.score,
                text=res.payload.get("text", ""),
            )
            for res in results
        ]

    async def check_health(self) -> str:
        """Check the health of the Qdrant service."""
        try:
            self.client.get_collection(self.collection_name)
        except Exception:
            return "unhealthy"
        return "healthy"

# Global service instance
qdrant_service = QdrantService()

