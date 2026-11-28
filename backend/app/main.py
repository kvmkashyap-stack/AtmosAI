"""
FastAPI application factory and server entrypoint for AtmosAI.
Configures CORS, rate limiting, unified error handling, and routes.
Direct public access enabled (no authentication barrier for seamless demo/testing).
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.api_router import api_router
from app.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import logger
from app.core.security import SecurityHeadersMiddleware, limiter


def create_application() -> FastAPI:
    """Build and configure the production FastAPI application instance."""
    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="GenAI-powered family & community clean air assistant for severe winter smog and urban air pollution.",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # State attachment for rate limiter
    application.state.limiter = limiter

    # Security: OWASP Security Headers Middleware
    application.add_middleware(SecurityHeadersMiddleware)

    # Security: CORS Middleware
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register Global Exception Handlers (Security parameter: no stack leak)
    register_exception_handlers(application)

    # Register API Routers
    application.include_router(api_router, prefix="/api/v1")

    @application.get("/health", tags=["Health"])
    async def root_health():
        """Root health check for cloud platform load balancers."""
        return {"status": "healthy", "service": "AtmosAI", "version": settings.APP_VERSION}

    logger.info("AtmosAI application initialized successfully.")
    return application


app = create_application()
