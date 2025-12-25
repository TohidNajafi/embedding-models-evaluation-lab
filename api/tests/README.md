# Testing Guide

## Setup

Install test dependencies:

```bash
pip install pytest pytest-asyncio pytest-cov httpx
```

## Running Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/unit/test_embedding_service.py

# Run with markers
pytest -m unit
pytest -m integration
```

## Example Test

See `tests/unit/test_embedding_service.py` for examples.
