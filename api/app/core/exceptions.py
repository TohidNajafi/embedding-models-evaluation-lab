
from fastapi import HTTPException


class BaseAPIException(HTTPException):
    """Base exception for API errors."""
    def __init__(
        self,
        status_code: int,
        detail: str,
        error_code: str | None = None
    ):
        super().__init__(status_code=status_code, detail=detail)
        self.error_code = error_code


class ModelNotFoundError(BaseAPIException):
    """Raised when a model is not found."""
    def __init__(self, model_name: str):
        super().__init__(
            status_code=404,
            detail=f"Model '{model_name}' not found",
            error_code="MODEL_NOT_FOUND"
        )


class DatasetNotFoundError(BaseAPIException):
    """Raised when a dataset is not found."""
    def __init__(self, dataset_id: str):
        super().__init__(
            status_code=404,
            detail=f"Dataset '{dataset_id}' not found",
            error_code="DATASET_NOT_FOUND"
        )


class ExternalServiceError(BaseAPIException):
    """Raised when external service (Ollama, Qdrant) fails."""
    def __init__(self, service: str, detail: str):
        super().__init__(
            status_code=502,
            detail=f"{service} error: {detail}",
            error_code=f"{service.upper()}_ERROR"
        )
