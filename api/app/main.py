from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.httpsredirect import HTTPSRedirectMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.exceptions import BaseAPIException
from app.services.ollama_service import ollama_service
from app.services.qdrant_service import qdrant_service


def create_application() -> FastAPI:
    """
    Create and configure the FastAPI application.
    
    Returns:
        Configured FastAPI application instance
    """
    app = FastAPI(
        title=settings.api_title,
        version=settings.api_version,
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=settings.cors_allow_credentials,
        allow_methods=settings.cors_allow_methods,
        allow_headers=settings.cors_allow_headers,
    )
    if settings.environment == "production":
        app.add_middleware(HTTPSRedirectMiddleware)
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=settings.allowed_hosts
        )
    # Include API router
    app.include_router(api_router)

    @app.get("/")
    def root():
        return {
            "message": "Local Embedding Tester API",
            "version": settings.api_version,
            "docs": "/docs",
        }

    @app.get("/health")
    async def health_check():
        """Comprehensive health check."""
        checks = {
            "api": "healthy",
            "ollama": await ollama_service.check_health(),
            "qdrant": await qdrant_service.check_health(),
        }

        status = "healthy" if all(v == "healthy" for v in checks.values()) else "degraded"

        return {
            "status": status,
            "checks": checks,
            "version": settings.api_version
        }

    @app.exception_handler(BaseAPIException)
    async def api_exception_handler(request: Request, exc: BaseAPIException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": exc.error_code,
                    "message": exc.detail,
                }
            }
        )

    return app


app = create_application()
