from typing import Any, Literal

from pydantic import BaseModel, Field, validator


class ModelInfo(BaseModel):

    name: str
    dimension: int
    description: str | None = None


class EmbedInput(BaseModel):

    text: str
    model: str


class SearchInput(BaseModel):

    query: str
    top_k: int = 5
    model: str = "mxbai-embed-large"


class CompareRequest(BaseModel):

    text: str
    models: list[str]


class EmbeddingResult(BaseModel):

    model: str
    dimension: int
    vector: list[float]
    duration_ms: float


class CompareResponse(BaseModel):

    text: str
    results: list[EmbeddingResult]


class StoreResponse(BaseModel):

    stored: bool
    document_id: str | None = None


class SearchResult(BaseModel):

    score: float
    text: str


class SearchResponse(BaseModel):

    results: list[SearchResult]
    query: str
    model: str


class PlaygroundSimilarityRequest(BaseModel):
    modelNames: list[str]
    textA: str
    textB: str


class PlaygroundMiniRetrievalDoc(BaseModel):
    id: str
    text: str
    label: str | None = None


class PlaygroundMiniRetrievalRequest(BaseModel):
    modelNames: list[str]
    query: str
    documents: list[PlaygroundMiniRetrievalDoc]


class PlaygroundSimilarityResponse(BaseModel):
    results: list[dict]


class PlaygroundMiniRetrievalResponse(BaseModel):
    results: list[dict]



class DatasetDocument(BaseModel):
    id: str
    text: str
    metadata: dict[str, Any] = {}


class DatasetQuery(BaseModel):
    id: str
    text: str
    goldDocumentIds: list[str]
    sliceInfo: dict[str, Any] = {}


class DatasetCreate(BaseModel):
    id: str
    name: str
    description: str | None = None
    languages: list[str] = Field(default_factory=list)
    documents: list[DatasetDocument] = Field(default_factory=list)
    queries: list[DatasetQuery] = Field(default_factory=list)

    @validator("documents")
    def validate_documents_not_empty(cls, v):
        if not v:
            raise ValueError("Dataset must have at least one document")
        return v

    @validator("queries")
    def validate_queries_not_empty(cls, v):
        if not v:
            raise ValueError("Dataset must have at least one query")
        return v


class DatasetSummary(BaseModel):
    id: str
    name: str
    description: str | None = None
    numQueries: int
    numDocuments: int
    languages: list[str] = Field(default_factory=list)



class CompareMetric(str):
    pass

class CompareRunRequest(BaseModel):
    datasetId: str
    modelNames: list[str]
    topK: int = 5
    metrics: list[Literal["hit_at_k", "mrr", "ndcg"]] = ["hit_at_k", "mrr", "ndcg"]


class RetrievedDoc(BaseModel):
    docId: str
    score: float
    label: Literal["correct", "partial", "wrong"] | None = None


class PerQueryModelResult(BaseModel):
    model: str
    hitAtK: bool
    rank: int | None
    score: float | None
    retrieved: list[RetrievedDoc]


class PerQueryResult(BaseModel):
    queryId: str
    text: str
    goldDocumentIds: list[str]
    sliceInfo: dict[str, Any] = {}
    models: list[PerQueryModelResult]


class ModelSummary(BaseModel):
    model: str
    hitAtK: float
    mrr: float
    ndcg: float
    avgLatencyMs: float


class CompareRunResponse(BaseModel):
    runId: str
    datasetId: str
    topK: int
    metrics: list[str]
    summary: list[ModelSummary]
    perQuery: list[PerQueryResult]
