# Local Embedding Tester API

A professional FastAPI backend for testing and comparing embedding models.

- **Versioned API**: `/api/v1/` prefix for future versioning
- **Route Modules**: Separated by domain (models, embeddings, search)
- **Service Layer**: Business logic separated from HTTP handling

## API Endpoints

### Models

- `GET /api/v1/models` - List all registered models

### Embeddings

- `POST /api/v1/embed` - Get embedding for a single text
- `POST /api/v1/embed/compare` - Compare embeddings from multiple models

### Search

- `POST /api/v1/search/store` - Store a document with embedding
- `POST /api/v1/search` - Semantic search on stored documents

### Health

- `GET /` - Root endpoint
- `GET /health` - Health check

## Configuration

Configuration is managed through environment variables (see `app/core/config.py`):

- `OLLAMA_URL`: Ollama API endpoint
- `QDRANT_URL`: Qdrant vector database URL
- `CORS_ORIGINS`: Allowed CORS origins

## Running the Application

### Development

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Docker

```bash
docker build -t embedding-api .
docker run -p 8000:8000 embedding-api
```

## Dependencies

- FastAPI: Web framework
- Uvicorn: ASGI server
- Pydantic Settings: Configuration management
- Qdrant Client: Vector database client
- Requests: HTTP client for Ollama
