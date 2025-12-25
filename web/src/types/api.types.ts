
export interface PlaygroundSimilarityRequest {
    modelNames: string[];   // ["bge-m3", "mxbai-embed-large"]
    textA: string;
    textB: string;
  }
  export interface PlaygroundSimilarityResponse {
    results: {
      model: string;
      similarity: number;    // cosine similarity
      dimension: number;
      durationMs: number;    // latency per model
      vectorA?: number[];    // optional (if needed)
      vectorB?: number[];
    }[];
  }
  export interface PlaygroundMiniRetrievalRequest {
    modelNames: string[];       // multiple models allowed
    query: string;
    documents: {
      id: string;               // required
      text: string;             // doc text
      label?: "correct" | "partial" | "wrong";
    }[];
  }
  export interface PlaygroundMiniRetrievalResponse {
    results: {
      model: string;
      durationMs: number;
      dimension: number;
      rankings: {
        id: string;
        score: number;
        label?: "correct" | "partial" | "wrong";
        snippet: string;
      }[];
    }[];
  }
  
  
  export interface CompareRunRequest {
    datasetId: string;
    modelNames: string[];
    topK: number;
    metrics: string[];
  }
  export interface CompareRunResponse {
    datasetId: string;
    metrics: string[];
    perQuery: {
      queryId: string;
      text: string;
      goldDocumentIds: string[];
      sliceInfo: Record<string, any>;
      models: {
        model: string;
        hitAtK: boolean;
        rank: number;
        score: number;
        retrieved: {
          docId: string;
          score: number;
          label: "correct" | "partial" | "wrong";
        }[];
      }[];
    }[];
    runId: string;
    topK: number;
    summary: {
      model: string;
      avgLatencyMs: number;
      hitAtK: number;
      mrr: number;
      ndcg: number;
    }[];
  }
  
  