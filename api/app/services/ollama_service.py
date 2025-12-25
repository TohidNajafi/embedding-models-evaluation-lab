

import requests
from fastapi import HTTPException

from app.core.config import settings
from app.models.schemas import EmbeddingResult, ModelInfo


class OllamaService:
    """Service for handling Ollama embedding requests."""

    def __init__(self, base_url: str = None, timeout: int = None):
        self.base_url = (base_url or settings.ollama_url)+"/api/embed"
        self.timeout = timeout or settings.ollama_timeout

    def get_embedding(
        self, model_name: str, text: str, model_info: ModelInfo
    ) -> EmbeddingResult:
        """
        Get embedding from Ollama for a given model and text.

        Args:
            model_name: Name of the model to use
            text: Text to embed
            model_info: Model information including expected dimension

        Returns:
            EmbeddingResult containing the embedding vector and metadata

        Raises:
            HTTPException: If the request fails or response is invalid
        """
        payload = {
            "model": model_name,
            "input": text,
        }

        try:
            resp = requests.post(
                self.base_url, json=payload, timeout=self.timeout
            )
        except requests.RequestException as e:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to reach Ollama: {e}",
            )

        if resp.status_code != 200:
            try:
                data = resp.json()
                error_msg = data.get("error") or data
            except Exception:
                error_msg = resp.text

            raise HTTPException(
                status_code=502,
                detail=f"Ollama error for model '{model_name}': {error_msg}",
            )

        data = resp.json()

        # Ollama response format:
        # {
        #   "model": "...",
        #   "embeddings": [[...]],
        #   "total_duration": <ns>,
        #   ...
        # }
        embeddings = data.get("embeddings")
        if not embeddings or not isinstance(embeddings, list):
            raise HTTPException(
                status_code=502,
                detail=f"Ollama response for model '{model_name}' has no embeddings field.",
            )

        vector = embeddings[0]
        if not isinstance(vector, list) or not vector:
            raise HTTPException(
                status_code=502,
                detail=f"Ollama response for model '{model_name}' has empty embedding.",
            )

        total_duration_ns = data.get("total_duration", 0)
        # Convert nanoseconds to milliseconds
        duration_ms = float(total_duration_ns) / 1_000_000.0 if total_duration_ns else 0.0

        # Validate dimension matches expected
        dim = len(vector)
        if dim != model_info.dimension:
            raise HTTPException(
                status_code=500,
                detail=(
                    f"Configured dimension ({model_info.dimension}) for model '{model_name}' "
                    f"does not match actual embedding length ({dim})."
                ),
            )

        return EmbeddingResult(
            model=model_name,
            dimension=dim,
            vector=vector,
            duration_ms=duration_ms,
        )

    async def check_health(self) -> str:
        """Check the health of the Ollama service."""
        try:
            # Check base URL (remove /api/embed endpoint)
            base_url = self.base_url.replace("/api/embed", "")
            resp = requests.get(base_url, timeout=5)
            if resp.status_code != 200:
                return "unhealthy"
            return "healthy"
        except requests.RequestException:
            return "unhealthy"

# Global service instance
ollama_service = OllamaService()

