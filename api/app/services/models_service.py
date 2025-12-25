import json
import logging
from pathlib import Path

import requests
from fastapi import HTTPException

from app.core.config import settings
from app.models.schemas import ModelInfo

logger = logging.getLogger(__name__)

class ModelsService:
    """
    Manage models:
    - Read models.json
    - Add new model
    - Delete model
    - Get models
    """

    @staticmethod
    def _models_path() -> Path:
        return Path(__file__).parent.parent / "data" / "models.json"

    @classmethod
    def _load(cls) -> list[dict]:
        path = cls._models_path()

        if not path.exists():
            raise HTTPException(500, f"Models file not found: {path}")

        try:
            with path.open("r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            raise HTTPException(500, "Failed to read models.json")

        if not isinstance(data, list):
            raise HTTPException(500, "Invalid models.json format (expected list)")

        return data

    @classmethod
    def _save(cls, items: list[dict]):
        path = cls._models_path()

        try:
            with path.open("w", encoding="utf-8") as f:
                json.dump(items, f, ensure_ascii=False, indent=2)
        except Exception as e:
            raise HTTPException(500, f"Failed to save models.json: {e}")

    # --------------------------------------------------------

    @classmethod
    def get_registered_models(cls) -> list[ModelInfo]:
        return [ModelInfo(**m) for m in cls._load()]

    @classmethod
    def get_model_info(cls, name: str) -> ModelInfo:
        models = cls.get_registered_models()
        match = next((m for m in models if m.name == name), None)
        if not match:
            raise HTTPException(400, f"Model '{name}' is not registered.")
        return match

    @classmethod
    def validate_models(cls, names: list[str]):
        registered = {m.name for m in cls.get_registered_models()}
        unknown = [n for n in names if n not in registered]
        if unknown:
            raise HTTPException(
                400, f"Unknown or unregistered models: {', '.join(unknown)}"
            )

    @classmethod
    def _check_ollama_model_exists(cls, model_name: str):
        """
        Check if the model exists in Ollama:
        - Get the list of models from the /api/tags path
        - If it doesn't exist → error
        """
        try:

            resp = requests.get(settings.ollama_url + "/api/tags")
        except Exception:
            raise HTTPException(
                500, "Cannot connect to Ollama. Is the container running?"
            )

        logger.debug(f"Ollama tags response: {resp.status_code}")
        if resp.status_code != 200:
            raise HTTPException(500, "Failed to query Ollama tags.")

        tags = resp.json().get("models", [])
        names = {m.get("name") for m in tags}

        if model_name not in names:
            raise HTTPException(
                400,
                f"Model {model_name} does not exist in Ollama. "
                f"Run 'ollama pull {model_name}' first."
            )
    # --------------------------------------------------------
    #               CREATE NEW MODEL
    # --------------------------------------------------------

    @classmethod
    def create_model(cls, model: ModelInfo) -> ModelInfo:
        data = cls._load()

        # Duplicate check
        if any(m["name"] == model.name for m in data):
            raise HTTPException(
                400, f"Model '{model.name}' is already registered."
            )

        # Check if the model exists in Ollama
        cls._check_ollama_model_exists(model.name)

        data.append(model.dict())
        cls._save(data)

        return model

    # --------------------------------------------------------
    #               DELETE MODEL
    # --------------------------------------------------------

    @classmethod
    def delete_model(cls, name: str):
        data = cls._load()

        filtered = [m for m in data if m["name"] != name]

        if len(filtered) == len(data):
            raise HTTPException(404, f"Model '{name}' not found.")

        cls._save(filtered)

# Singleton instance
models_service = ModelsService()
