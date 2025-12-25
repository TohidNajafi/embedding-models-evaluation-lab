
from fastapi import APIRouter

from app.models.schemas import ModelInfo
from app.services.models_service import models_service

router = APIRouter(prefix="/models", tags=["models"])


@router.get("", response_model=list[ModelInfo])
def list_models():
    """
    List models that the user has defined in models.json
    """
    return models_service.get_registered_models()

@router.post("", response_model=ModelInfo, status_code=201)
def create_model(payload: ModelInfo):
    """
    Create a new model:
    - Accepts a complete ModelInfo payload
    - Simple validation
    - Creates the file models.json
    - Returns the model
    """
    return models_service.create_model(payload)

@router.delete("/{name}", status_code=204)
def delete_model(name: str):
    """
    Delete a model:
    - Deletes the model from models.json
    - Returns the model
    """
    models_service.delete_model(name)
    return {"message": f"Model '{name}' deleted successfully"}
