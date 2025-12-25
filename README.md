![cover image](cover.jpg)

# Embedding Models Evaluation Lab

### Extensible system for testing, comparing, and validating embedding models for RAG pipelines

## Overview

The Embedding Evaluation Platform is a full-stack system designed for engineers, researchers, and teams building Retrieval-Augmented Generation (RAG) applications. It provides a clean, modular, and highly extensible environment for:

- Evaluating embedding models
- Comparing model performance across datasets
- Running retrieval benchmarks (Hit@K, MRR, nDCG)
- Inspecting model behavior at the per-query level
- Managing datasets and embedding models dynamically
- Visualizing similarity and retrieval behavior through a modern UI

This project is built for real-world use: scalable, traceable, dataset-driven, and fully compatible with local embedding models via Ollama.

If you're choosing an embedding model for RAG, semantic search, multilingual QA, personalization, or recommender systems, this platform gives you the insights you actually need.

## Core Features

### Compare Engine (Enterprise-grade Retrieval Evaluation)

The Compare subsystem provides statistical evaluation of embedding models over a dataset.
Metrics include:

- Hit@K
- MRR (Mean Reciprocal Rank)
- nDCG
- Average Latency
- Per-query ranking breakdown
- Correct vs Wrong labels
- Best and worst cases

You get reproducible, explainable retrieval benchmarking — exactly what **RAG optimization** needs.

### Playground (Real-time Model Testing)

For rapid experimentation, the platform includes:

### Similarity Playground

- Compare vector similarity for two arbitrary texts across selected models
- Normalize / visualize embedding norms
- Inspect per-model differences

### Mini Retrieval Playground

- User specifies Query text and Candidate documents
- Platform embeds everything
- Ranks documents
- Labels results
- Visualizes similarity ordering

### Vector DB Integration (Qdrant)

The platform integrates with Qdrant for scalable indexing and approximate nearest neighbor search.
Each model receives its own collection, documents are embedded and indexed per model, allowing multi-model comparisons without interference.
Indexing workflow:

```
dataset → embed documents with model → push to Qdrant → compare uses ANN search
```

This reflects how real RAG systems operate.

### Model Registry (Dynamic)

A dedicated service manages all embedding models using a JSON file. Validating models against Ollama allows real-time model configuration without modifying backend code.

### Dataset Builder

Datasets are fully user-created and managed through a simple interactive UI

## Platform usecase

Selecting the right embedding model is central to:

- **RAG search accuracy**
- **Document retrieval quality**
- **Latency vs quality tradeoffs**
- **Multilingual capability**
- **Scalability across thousands of documents**

This platform provides visibility, control, and scientific evaluation, instead of guesswork.

You get:

- Real ANN results
- Dataset-level benchmarking
- Fine-grained per-query insights
- Model comparison at scale
- Fully local testing with no external dependencies
- Extensible architecture

## Tech Stack

- Ollama
- Qdrant
- FastAPI
- Python 3.11
- Dockerized services
- React 18
- TypeScript
- TailwindCSS

## Planned Extensions

- Automatic background pulling of Ollama models
- Dataset versioning
- Model performance history tracking
- Job queue for large-scale indexing
- Dataset scoring & difficulty weighting
- Embedding visualization (UMAP, PCA, semantic graphs)
- Compare multiple datasets in a single run

## Support

If this project was useful to you, consider giving it a ⭐ to support the work and help others find it.
Not finished by design. Contributions and improvements are welcome. Fork it, refine it, and make it better than it was yesterday.
