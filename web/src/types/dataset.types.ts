export interface DatasetDocument {
    id: string;
    text: string;
    metadata?: Record<string, any>;
  };
  
  export interface DatasetQuery {
    id: string;
    text: string;
    goldDocumentIds: string[];
    sliceInfo?: Record<string, any>;
  };
  
  export interface Dataset {
    id: string;
    name: string;
    description?: string;
    languages?: string[];
    documents: DatasetDocument[];
    queries: DatasetQuery[];
  };


export interface DatasetInfo {
    id: string;
    name: string;
    description?: string;
    numQueries: number;
    numDocuments: number;
    languages: string[];
  }