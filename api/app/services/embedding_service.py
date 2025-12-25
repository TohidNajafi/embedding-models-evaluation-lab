import json
import logging
import math
import time
import uuid
from pathlib import Path

from fastapi import HTTPException
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from app.core.config import settings
from app.models.schemas import EmbeddingResult
from app.services.models_service import models_service
from app.services.ollama_service import ollama_service

logger = logging.getLogger(__name__)

# Namespace UUID for deterministic document ID conversion
DOC_ID_NAMESPACE = uuid.UUID("6ba7b810-9dad-11d1-80b4-00c04fd430c8")


class EmbeddingService:
    """Service for embedding operations and model management."""

    def embed_text(self, text: str, model_name: str) -> EmbeddingResult:
        """
        Get embedding for a single text using a specified model.

        Args:
            text: Text to embed
            model_name: Name of the model to use

        Returns:
            EmbeddingResult containing the embedding vector and metadata

        Raises:
            HTTPException: If validation fails or embedding fails
        """
        text = text.strip()
        if not text:
            raise HTTPException(
                status_code=400, detail="Text must not be empty."
            )

        # Validate model (get_model_info raises HTTPException if not found)
        model_info = models_service.get_model_info(model_name)

        # Get embedding from Ollama
        result = ollama_service.get_embedding(model_name, text, model_info)

        return result

    @staticmethod
    def cosine_similarity(a: list[float], b: list[float]) -> float:
        """
        Calculate cosine similarity between two vectors.

        Args:
            a: First vector
            b: Second vector

        Returns:
            Cosine similarity value between 0 and 1 (or 0.0 if either vector is zero)
        """
        dot = sum(x * y for x, y in zip(a, b))
        na = math.sqrt(sum(x * x for x in a))
        nb = math.sqrt(sum(y * y for y in b))
        if na == 0 or nb == 0:
            return 0.0
        return dot / (na * nb)

    def index_all_datasets_to_qdrant(self, model_names: list[str] = None) -> None:
        """
        Index all datasets to Qdrant for specified models.
        Uses settings from config and service methods for consistency.

        Args:
            model_names: List of model names to index. If None, uses all registered models.
        """
        # Get datasets directory path (api/ directory)
        # File is at: api/app/services/embedding_service.py
        # Go up 3 levels: services -> app -> api
        api_root = Path(__file__).parent.parent.parent
        datasets_dir = api_root / settings.datasets_dir

        if not datasets_dir.exists():
            raise RuntimeError(f"Datasets directory not found: {datasets_dir}")

        # Use all registered models if none specified
        if model_names is None:
            model_names = [model.name for model in models_service.get_registered_models()]
        else:
            # Validate models
            models_service.validate_models(model_names)

        # Initialize Qdrant client
        qdrant_client = QdrantClient(url=settings.qdrant_url)

        # Discover dataset IDs from JSON files
        dataset_ids: list[str] = []
        for json_file in datasets_dir.glob("*.json"):
            with json_file.open("r", encoding="utf-8") as f:
                data = json.load(f)
                dataset_ids.append(data["id"])

        logger.info(f"Datasets: {dataset_ids}")
        logger.info(f"Models: {model_names}")

        # Process each dataset
        for dataset_id in dataset_ids:
            dataset_path = datasets_dir / f"{dataset_id}.json"
            with dataset_path.open("r", encoding="utf-8") as f:
                dataset = json.load(f)

            # Normalize documents to list format
            docs = dataset.get("documents", [])
            if isinstance(docs, dict):
                docs_list = [{"id": k, **v} for k, v in docs.items()]
            else:
                docs_list = docs

            if not docs_list:
                logger.info(f"[{dataset_id}] No documents, skipping")
                continue

            # Index for each model
            for model_name in model_names:
                logger.info(f"\n[{dataset_id}] Indexing {len(docs_list)} docs for model {model_name}")

                # Get model info to validate and get dimension
                model_info = models_service.get_model_info(model_name)
                collection_name = f"emb_{model_name}"

                # Ensure collection exists
                existing_collections = [c.name for c in qdrant_client.get_collections().collections]
                if collection_name not in existing_collections:
                    logger.info(f"  Creating collection {collection_name} (dim={model_info.dimension})")
                    qdrant_client.create_collection(
                        collection_name=collection_name,
                        vectors_config=VectorParams(
                            size=model_info.dimension,
                            distance=Distance.COSINE
                        ),
                    )
                else:
                    logger.info(f"  Collection {collection_name} already exists")

                # Batch processing
                batch_size = 32
                points: list[PointStruct] = []
                total_docs = len(docs_list)
                start_time = time.time()

                for idx, doc in enumerate(docs_list, start=1):
                    doc_id = str(doc["id"])
                    text = doc["text"]

                    # Use service method to get embedding
                    embedding_result = self.embed_text(text, model_name)
                    vector = embedding_result.vector

                    # Convert doc_id to UUID (Qdrant requires UUID or integer)
                    # Use deterministic UUID5 so same doc_id always maps to same UUID
                    point_id = uuid.uuid5(DOC_ID_NAMESPACE, f"{collection_name}:{doc_id}")

                    payload = {
                        "datasetId": dataset["id"],
                        "docId": doc_id,
                        "text": text,
                    }

                    points.append(PointStruct(id=str(point_id), vector=vector, payload=payload))

                    # Upsert in batches
                    if len(points) >= batch_size or idx == total_docs:
                        qdrant_client.upsert(collection_name=collection_name, points=points)
                        logger.info(f"  Upserted {len(points)} points ({idx}/{total_docs})")
                        points = []

                duration = time.time() - start_time
                logger.info(f"  Completed {dataset_id} · {model_name} in {duration:.2f}s")



# Global service instance
embedding_service = EmbeddingService()

