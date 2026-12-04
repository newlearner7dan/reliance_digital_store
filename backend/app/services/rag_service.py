import os
from pathlib import Path

import chromadb
from chromadb.api.models.Collection import Collection
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

from app.models import Product, RagPipelineInfo, RagProductSource, RagQueryResponse
from app.services.product_service import list_products


COLLECTION_NAME = "product_catalogue"
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSIONS = 384
BACKEND_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_STORAGE_PATH = BACKEND_ROOT / "data" / "chroma"
_collection: Collection | None = None


def _get_collection() -> Collection:
    global _collection
    if _collection is None:
        storage_path = Path(os.getenv("RAG_VECTOR_DB_PATH", DEFAULT_STORAGE_PATH))
        client = chromadb.PersistentClient(path=str(storage_path))
        _collection = client.get_or_create_collection(
            name=COLLECTION_NAME,
            embedding_function=DefaultEmbeddingFunction(),
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def get_pipeline_info() -> RagPipelineInfo:
    configured_storage_path = os.getenv("RAG_VECTOR_DB_PATH")
    display_path = (
        "custom path configured via RAG_VECTOR_DB_PATH"
        if configured_storage_path
        else "backend/data/chroma"
    )
    return RagPipelineInfo(
        vector_database="ChromaDB persistent local vector store",
        collection_name=COLLECTION_NAME,
        storage_path=display_path,
        embedding_model=EMBEDDING_MODEL,
        embedding_dimensions=EMBEDDING_DIMENSIONS,
        embedding_runtime="Chroma DefaultEmbeddingFunction (local ONNX runtime)",
        data_source="Active products from the in-memory catalogue; one document per product",
        answer_generation="Grounded extractive response; no generative LLM is configured",
    )


def _product_document(product: Product) -> str:
    return (
        f"Product: {product.name}. "
        f"Category: {product.category}. "
        f"Price: INR {product.price:.2f}. "
        f"Available stock: {product.stock_quantity} units. "
        f"Product ID: {product.id}."
    )


def _sync_catalogue(collection: Collection) -> int:
    products = list_products()
    if not products:
        collection.delete(where={"active": True})
        return 0

    collection.upsert(
        ids=[str(product.id) for product in products],
        documents=[_product_document(product) for product in products],
        metadatas=[
            {
                "product_id": product.id,
                "name": product.name,
                "category": product.category,
                "price": float(product.price),
                "stock_quantity": product.stock_quantity,
                "active": True,
            }
            for product in products
        ],
    )
    current_ids = {str(product.id) for product in products}
    stored_ids = collection.get(where={"active": True}, include=[])["ids"]
    stale_ids = [product_id for product_id in stored_ids if product_id not in current_ids]
    if stale_ids:
        collection.delete(ids=stale_ids)
    return len(products)


def query_catalogue(question: str, top_k: int = 3) -> RagQueryResponse:
    collection = _get_collection()
    product_count = _sync_catalogue(collection)
    if product_count == 0:
        return RagQueryResponse(
            answer="There are no active products in the catalogue to search.",
            sources=[],
        )

    results = collection.query(
        query_texts=[question],
        n_results=min(top_k, product_count),
        include=["documents", "metadatas", "distances"],
    )
    documents = results["documents"][0]
    metadatas = results["metadatas"][0]
    distances = results["distances"][0]

    sources = [
        RagProductSource(
            product_id=int(metadata["product_id"]),
            name=str(metadata["name"]),
            category=str(metadata["category"]),
            price=float(metadata["price"]),
            stock_quantity=int(metadata["stock_quantity"]),
            similarity_score=round(max(0.0, 1.0 - float(distance)), 4),
        )
        for metadata, distance in zip(metadatas, distances)
    ]
    answer = (
        "Relevant products from the current catalogue:\n"
        + "\n".join(f"- {document}" for document in documents)
        if sources
        else "No relevant catalogue products were found."
    )
    return RagQueryResponse(answer=answer, sources=sources)
