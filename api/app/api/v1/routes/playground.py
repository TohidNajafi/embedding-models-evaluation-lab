from fastapi import APIRouter

from app.models.schemas import (
    PlaygroundMiniRetrievalRequest,
    PlaygroundMiniRetrievalResponse,
    PlaygroundSimilarityRequest,
    PlaygroundSimilarityResponse,
)
from app.services.embedding_service import embedding_service

router = APIRouter(prefix="/playground", tags=["playground"])



@router.post("/similarity", response_model=PlaygroundSimilarityResponse)
def similarity(req: PlaygroundSimilarityRequest):

    results = []

    for model in req.modelNames:
        resultA = embedding_service.embed_text(req.textA, model)
        resultB = embedding_service.embed_text(req.textB, model)

        sim = embedding_service.cosine_similarity(resultA.vector, resultB.vector)

        results.append({
            "model": model,
            "similarity": sim,
            "durationMs": resultA.duration_ms + resultB.duration_ms,
            "dimension": resultA.dimension,
        })

    return {"results": results}



@router.post("/mini-retrieval", response_model=PlaygroundMiniRetrievalResponse)
def mini_retrieval(req: PlaygroundMiniRetrievalRequest):

    results = []

    for model in req.modelNames:
        # embed query
        query_result = embedding_service.embed_text(req.query, model)
        vQ = query_result.vector
        total_duration = query_result.duration_ms

        rankings = []

        for doc in req.documents:
            doc_result = embedding_service.embed_text(doc.text, model)
            total_duration += doc_result.duration_ms
            score = embedding_service.cosine_similarity(vQ, doc_result.vector)
            snippet = doc.text[:100]

            rankings.append({
                "id": doc.id,
                "score": score,
                "label": doc.label,
                "snippet": snippet
            })

        rankings = sorted(rankings, key=lambda x: x["score"], reverse=True)

        results.append({
            "model": model,
            "durationMs": total_duration,
            "dimension": query_result.dimension,
            "rankings": rankings
        })

    return {"results": results}
