import type { Dataset, DatasetInfo } from "../types/dataset.types";
import type { ModelInfo } from "../types/model.types";
import type { PlaygroundSimilarityRequest, PlaygroundSimilarityResponse } from "../types/api.types";
import type { PlaygroundMiniRetrievalRequest, PlaygroundMiniRetrievalResponse } from "../types/api.types";
import type { CompareRunRequest, CompareRunResponse } from "../types/api.types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";



export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  let body: unknown = null;
  const text = await res.text();

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!res.ok) {
    const message =
      (body as any)?.detail ||
      (body as any)?.error ||
      `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status, body);
  }

  return body as T;
}

/**
 * Get list of available models from the backend
 * GET /api/v1/models
 */
export async function fetchModels(): Promise<ModelInfo[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/models`, {
    method: "GET",
  });

  return handleResponse<ModelInfo[]>(res);
}


/**
 * Compare similarity between two texts using multiple models
 * POST /api/v1/playground/similarity
 */
export async function playgroundSimilarity(
  payload: PlaygroundSimilarityRequest
): Promise<PlaygroundSimilarityResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/playground/similarity`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<PlaygroundSimilarityResponse>(res);
}

/**
 * Mini-retrieval: Compare query with candidate documents using multiple models
 * POST /api/v1/playground/mini-retrieval
 */
export async function playgroundMiniRetrieval(
  payload: PlaygroundMiniRetrievalRequest
): Promise<PlaygroundMiniRetrievalResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/playground/mini-retrieval`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<PlaygroundMiniRetrievalResponse>(res);
}

/**
 * Get list of available datasets from the backend
 * GET /api/v1/compare/datasets
 */
export async function fetchDatasets(): Promise<DatasetInfo[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/datasets`, {
    method: "GET",
  });
  return handleResponse<DatasetInfo[]>(res);
}

/**
 * Get dataset by id
 * GET /api/v1/compare/datasets/{id}
 */
export async function fetchDataset(id: string): Promise<Dataset | null> {
  const res = await fetch(`${API_BASE_URL}/api/v1/datasets/${id}`, {
    method: "GET",
  });
  return handleResponse<Dataset | null>(res);
}

/**
 * Create dataset
 * POST /api/v1/dataset/datasets
 */
export async function createDataset(payload: Dataset): Promise<DatasetInfo | null> {
  const res = await fetch(`${API_BASE_URL}/api/v1/datasets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse<DatasetInfo | null>(res);
}

/**
 * Update dataset
 * PUT /api/v1/datasets/{id}
 */
export async function updateDataset(id: string, payload: Dataset): Promise<DatasetInfo | null> {
  const res = await fetch(`${API_BASE_URL}/api/v1/datasets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }); 

  return handleResponse<DatasetInfo | null>(res);
}

/**
 * Create model
 * POST /api/v1/models
 */
export async function createModel(payload: ModelInfo): Promise<ModelInfo> {
  const res = await fetch(`${API_BASE_URL}/api/v1/models`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<ModelInfo>(res);
}

/**
 * Delete dataset
 * DELETE /api/v1/datasets/{id}
 */
export async function deleteDataset(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/datasets/${id}`, {
    method: "DELETE",
  });
  return handleResponse<void>(res);
}

/**
 * Delete model
 * DELETE /api/v1/models/{name}
 */
export async function deleteModel(name: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/models/${name}`, {
    method: "DELETE",
  });
  return handleResponse<void>(res);
}

/**
 * Run compare test
 * POST /api/v1/compare/compare/run
 */
export async function compareRunRequest(
  payload: CompareRunRequest
): Promise<CompareRunResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/compare/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return handleResponse<CompareRunResponse>(res);
}