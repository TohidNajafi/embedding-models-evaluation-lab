import json
import os
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.core.config import settings
from app.models.schemas import DatasetCreate, DatasetSummary

API_ROOT = Path(__file__).parent.parent.parent.parent.parent
DATASETS_DIR = API_ROOT / settings.datasets_dir

router = APIRouter(prefix="/datasets", tags=["dataset"])



@router.post("", response_model=DatasetSummary, status_code=201)
def create_dataset(payload: DatasetCreate) -> DatasetSummary:
    """
    Create a new dataset:
    - Accepts a complete DatasetCreate payload
    - Simple validation
    - Creates the file datasets/{id}.json
    - Returns the dataset summary
    """
    DATASETS_DIR.mkdir(parents=True, exist_ok=True)

    path = DATASETS_DIR / f"{payload.id}.json"
    if path.exists():
        raise HTTPException(
            status_code=409,
            detail=f"Dataset with id '{payload.id}' already exists",
        )

    # Check if goldDocumentIds actually refer to documents
    doc_ids = {d.id for d in payload.documents}
    for q in payload.queries:
        missing = [doc_id for doc_id in q.goldDocumentIds if doc_id not in doc_ids]
        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Query '{q.id}' references unknown document IDs: {missing}",
            )

    # Convert to dict for direct JSON save with the same structure as compare uses
    dataset_dict = {
        "id": payload.id,
        "name": payload.name,
        "description": payload.description,
        "languages": payload.languages,
        "documents": [d.dict() for d in payload.documents],
        "queries": [q.dict() for q in payload.queries],
    }

    with path.open("w", encoding="utf-8") as f:
        json.dump(dataset_dict, f, ensure_ascii=False, indent=2)

    return DatasetSummary(
        id=payload.id,
        name=payload.name,
        description=payload.description,
        numQueries=len(payload.queries),
        numDocuments=len(payload.documents),
        languages=payload.languages,
    )

@router.put("/{dataset_id}", response_model=DatasetSummary)
def update_dataset(dataset_id: str, payload: DatasetCreate):
    """
    Update a dataset:
    - The previous file must exist
    - The ID inside the payload must match the dataset_id
    - The entire dataset is rewritten
    """

    path = DATASETS_DIR / f"{dataset_id}.json"

    # Dataset does not exist
    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Dataset '{dataset_id}' not found"
        )

    # ID inside JSON must match the address
    if payload.id != dataset_id:
        raise HTTPException(
            status_code=400,
            detail="Dataset ID mismatch: URL and body 'id' must match"
        )

    # Validate goldDocumentIds
    doc_ids = {d.id for d in payload.documents}
    for q in payload.queries:
        missing = [doc_id for doc_id in q.goldDocumentIds if doc_id not in doc_ids]
        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Query '{q.id}' references unknown document IDs: {missing}",
            )

    dataset_dict = {
        "id": payload.id,
        "name": payload.name,
        "description": payload.description,
        "languages": payload.languages,
        "documents": [d.dict() for d in payload.documents],
        "queries": [q.dict() for q in payload.queries],
    }

    # Save dataset
    try:
        with path.open("w", encoding="utf-8") as f:
            json.dump(dataset_dict, f, ensure_ascii=False, indent=2)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save dataset: {str(e)}"
        )

    return DatasetSummary(
        id=payload.id,
        name=payload.name,
        description=payload.description,
        numQueries=len(payload.queries),
        numDocuments=len(payload.documents),
        languages=payload.languages,
    )

@router.delete("/{dataset_id}", status_code=204)
def delete_dataset(dataset_id: str):
    """
    Delete a dataset:
    - Deletes the file datasets/{id}.json
    - If it does not exist → 404
    - Currently does not do anything with Qdrant and vectors (can add it later)
    """
    path = DATASETS_DIR / f"{dataset_id}.json"

    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Dataset '{dataset_id}' not found"
        )

    try:
        os.remove(path)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete dataset: {str(e)}"
        )

# ---------- ENDPOINT: List datasets ----------

@router.get("", response_model=list[DatasetSummary])
def list_datasets() -> list[DatasetSummary]:
    summaries: list[DatasetSummary] = []

    for path in DATASETS_DIR.glob("*.json"):
        with path.open("r", encoding="utf-8") as f:
            raw = json.load(f)

        summaries.append(
            DatasetSummary(
                id=raw["id"],
                name=raw.get("name", raw["id"]),
                description=raw.get("description"),
                numQueries=len(raw.get("queries", [])),
                numDocuments=len(raw.get("documents", [])),
                languages=raw.get("languages", []),
            )
        )

    return summaries

@router.get("/{dataset_id}", response_model=DatasetCreate)
def get_dataset(dataset_id: str):
    """
    Get a complete dataset:
    - Opens the file datasets/{id}.json
    - Returns the DatasetCreate structure
    """

    path = DATASETS_DIR / f"{dataset_id}.json"

    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Dataset '{dataset_id}' not found"
        )

    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        raise HTTPException(
            status_code=500,
            detail=f"Dataset '{dataset_id}' is corrupted or unreadable"
        )

    # Convert output to Pydantic model
    return DatasetCreate(**data)
