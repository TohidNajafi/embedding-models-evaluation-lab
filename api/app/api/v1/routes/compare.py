import json
import math
import time
import uuid
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from qdrant_client import QdrantClient
from qdrant_client.models import FieldCondition, Filter, MatchValue

from app.core.config import settings
from app.models.schemas import (
    CompareRunRequest,
    CompareRunResponse,
    ModelSummary,
    PerQueryModelResult,
    PerQueryResult,
    RetrievedDoc,
)
from app.services.embedding_service import embedding_service

router = APIRouter(prefix="/compare", tags=["compare"])

qdrant = QdrantClient(url=settings.qdrant_url)


API_ROOT = Path(__file__).parent.parent.parent.parent.parent
DATASETS_DIR = API_ROOT / settings.datasets_dir

def _load_dataset_file(dataset_id: str) -> dict:
    path = DATASETS_DIR / f"{dataset_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Dataset file for '{dataset_id}' not found")
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)

def _get_dataset(dataset_id: str) -> dict:
    raw = _load_dataset_file(dataset_id)

    docs_by_id = {d["id"]: d for d in raw.get("documents", [])}
    raw["documents"] = docs_by_id

    return raw


# ---------- Metrics helpers ----------

def _hit_at_k(ranks: list[int | None], k: int) -> float:
    """Ratio of queries that have at least one correct document in top_k."""
    hits = 0
    total = len(ranks)
    for r in ranks:
        if r is not None and r <= k:
            hits += 1
    return hits / total if total > 0 else 0.0


def _mrr(ranks: list[int | None]) -> float:
    total = 0.0
    count = 0
    for r in ranks:
        if r is not None and r > 0:
            total += 1.0 / r
            count += 1
    return total / len(ranks) if ranks else 0.0


def _ndcg_at_k(ranks: list[int | None], k: int) -> float:
    """
    nDCG@k for simple case with one correct document.
    If the correct document is in rank=r, DCG = 1/log2(r+1),
    IDCG = 1/log2(1+1) = 1, so nDCG = DCG.
    If it's not correct, 0.
    """
    total = 0.0
    for r in ranks:
        if r is not None and r <= k:
            total += 1.0 / math.log2(r + 1)
    # In the case of one correct document per query, IDCG for each query = 1
    # So the average DCG = nDCG
    return total / len(ranks) if ranks else 0.0


# ---------- Retrieval helper ----------
def _embed_query(model_name: str, text: str) -> list[float]:
    """Get embedding using the embedding service."""
    result = embedding_service.embed_text(text, model_name)
    return result.vector


def _retrieve_for_model(
    model_name: str,
    query_text: str,
    dataset: dict,
    top_k: int,
):
    start = time.time()

    query_vec = _embed_query(model_name, query_text)

    collection_name = f"emb_{model_name}"
    ds_id = dataset["id"]

    hits = qdrant.query_points(
        collection_name=collection_name,
        query=query_vec,
        limit=top_k,
        query_filter=Filter(
            must=[
                FieldCondition(
                    key="datasetId",
                    match=MatchValue(value=ds_id),
                )
            ]
        ),
        with_payload=True,
    )

    docs: list[RetrievedDoc] = []
    for point in hits.points:
        payload = point.payload or {}
        doc_id = payload.get("docId") or point.id

        docs.append(
            RetrievedDoc(
                docId=str(doc_id),
                score=float(point.score),
                label=None,
            )
        )

    duration_ms = (time.time() - start) * 1000.0
    return docs, duration_ms




# ---------- ENDPOINT: Run Compare ----------

@router.post("/run", response_model=CompareRunResponse)
def run_compare(req: CompareRunRequest) -> CompareRunResponse:
    embedding_service.index_all_datasets_to_qdrant()
    if not req.modelNames:
        raise HTTPException(status_code=400, detail="At least one model is required")

    dataset = _get_dataset(req.datasetId)
    queries = dataset.get("queries", [])
    if not queries:
        raise HTTPException(status_code=400, detail="Dataset has no queries")

    per_query_results: list[PerQueryResult] = []
    summary_by_model: dict[str, dict[str, Any]] = {}

    # init metrics storage
    for m in req.modelNames:
        summary_by_model[m] = {
            "ranks": [],
            "latencies": [],
        }

    for q in queries:
        qid = q["id"]
        qtext = q["text"]
        gold_ids = q.get("goldDocumentIds", [])
        slice_info = q.get("sliceInfo", {})

        model_results: list[PerQueryModelResult] = []

        for model_name in req.modelNames:
            retrieved_docs, duration_ms = _retrieve_for_model(
                model_name=model_name,
                query_text=qtext,
                dataset=dataset,
                top_k=req.topK,
            )

            # label correct/wrong based on gold_ids
            for rd in retrieved_docs:
                if rd.docId in gold_ids:
                    rd.label = "correct"
                else:
                    rd.label = "wrong"

            # find rank and score of first correct
            rank = None
            correct_score = None
            for idx, rd in enumerate(retrieved_docs, start=1):
                if rd.docId in gold_ids:
                    rank = idx
                    correct_score = rd.score
                    break

            summary_by_model[model_name]["ranks"].append(rank)
            summary_by_model[model_name]["latencies"].append(duration_ms)

            model_results.append(
                PerQueryModelResult(
                    model=model_name,
                    hitAtK=(rank is not None and rank <= req.topK),
                    rank=rank,
                    score=correct_score,
                    retrieved=retrieved_docs,
                )
            )

        per_query_results.append(
            PerQueryResult(
                queryId=qid,
                text=qtext,
                goldDocumentIds=gold_ids,
                sliceInfo=slice_info,
                models=model_results,
            )
        )

    # calculate summary per model
    summaries: list[ModelSummary] = []
    for model_name, data in summary_by_model.items():
        ranks = data["ranks"]
        latencies = data["latencies"]

        hit_at_k = _hit_at_k(ranks, req.topK) if "hit_at_k" in req.metrics else 0.0
        mrr = _mrr(ranks) if "mrr" in req.metrics else 0.0
        ndcg = _ndcg_at_k(ranks, req.topK) if "ndcg" in req.metrics else 0.0
        avg_latency = sum(latencies) / len(latencies) if latencies else 0.0

        summaries.append(
            ModelSummary(
                model=model_name,
                hitAtK=hit_at_k,
                mrr=mrr,
                ndcg=ndcg,
                avgLatencyMs=avg_latency,
            )
        )

    run_id = f"cmp_{uuid.uuid4().hex[:8]}"

    return CompareRunResponse(
        runId=run_id,
        datasetId=req.datasetId,
        topK=req.topK,
        metrics=req.metrics,
        summary=summaries,
        perQuery=per_query_results,
    )
