"""Pytest configuration and shared fixtures."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_application


@pytest.fixture
def app():
    """Create application instance for testing."""
    return create_application()


@pytest.fixture
def client(app):
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def mock_ollama_response():
    """Mock Ollama API response."""
    return {
        "model": "test-model",
        "embeddings": [[0.1, 0.2, 0.3] * 341],  # 1023 dimensions
        "total_duration": 100000000,  # nanoseconds
    }


@pytest.fixture
def sample_model_info():
    """Sample model information."""
    from app.models.schemas import ModelInfo

    return ModelInfo(
        name="test-model",
        dimension=1024,
        description="Test model"
    )


@pytest.fixture
def sample_dataset():
    """Sample dataset for testing."""
    return {
        "id": "test_dataset",
        "name": "Test Dataset",
        "description": "Test description",
        "languages": ["en"],
        "documents": [
            {"id": "doc_1", "text": "Test document 1", "metadata": {}},
            {"id": "doc_2", "text": "Test document 2", "metadata": {}},
        ],
        "queries": [
            {
                "id": "query_1",
                "text": "Test query",
                "goldDocumentIds": ["doc_1"],
                "sliceInfo": {},
            }
        ],
    }

