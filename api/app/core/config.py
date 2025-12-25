from functools import lru_cache
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Settings for the application.
    """

    # Environment
    environment: Literal["development", "staging", "production"] = "development"
    debug: bool = False

    # API Settings
    api_title: str = "Local Embedding Tester"
    api_version: str = "1.0.0"
    api_prefix: str = "/api/v1"
    allowed_hosts: list[str] = ["localhost", "127.0.0.1"]

    # CORS Settings
    cors_origins: list[str] = ["http://localhost:5173"]
    cors_allow_credentials: bool = True
    cors_allow_methods: list[str] = ["*"]
    cors_allow_headers: list[str] = ["*"]

    # Ollama Settings
    ollama_url: str = "http://ollama:11434"
    ollama_timeout: int = 60

    # Qdrant Settings
    qdrant_url: str = "http://qdrant:6333"
    qdrant_collection: str = "test_embeddings"
    qdrant_vector_size: int = 1024
    qdrant_distance: str = "Cosine"

    # Datasets Settings
    datasets_dir: str = "datasets"  # Relative to api/ directory

    @field_validator('ollama_timeout')
    @classmethod
    def validate_timeout(cls, v):
        if v < 1 or v > 300:
            raise ValueError('Timeout must be between 1 and 300 seconds')
        return v

    @field_validator('qdrant_vector_size')
    @classmethod
    def validate_vector_size(cls, v):
        if v < 1 or v > 8192:
            raise ValueError('Vector size must be between 1 and 8192')
        return v


    class Config:
        env_file = ".env"
        case_sensitive = False
        env_file_encoding = "utf-8"

@lru_cache
def get_settings() -> Settings:
    """
    Get settings using lru_cache to avoid reloading the settings file on every request.
    """
    return Settings()

settings = get_settings()
