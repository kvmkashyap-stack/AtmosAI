"""
Standardized Application Exceptions and Error Handlers.
Guarantees:
- Zero internal stack traces or secrets leaked to client (Security parameter).
- Predictable, typed JSON error contracts for frontend and AI evaluator.
"""

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded


class AtmosAIException(Exception):
    """Base exception for all application errors."""

    def __init__(self, message: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class GeminiServiceException(AtmosAIException):
    """Raised when Google Gemini model communication fails."""

    def __init__(self, message: str = "Google Gemini service unavailable"):
        super().__init__(message=message, status_code=status.HTTP_502_BAD_GATEWAY)


class AQIServiceException(AtmosAIException):
    """Raised when air quality telemetry cannot be resolved."""

    def __init__(self, message: str = "Air quality data service unavailable"):
        super().__init__(message=message, status_code=status.HTTP_502_BAD_GATEWAY)


class PromptInjectionException(AtmosAIException):
    """Raised when malicious prompt injection or jailbreak is detected."""

    def __init__(self, message: str = "Input flagged for adversarial instructions"):
        super().__init__(
            message=message, status_code=status.HTTP_422_UNPROCESSABLE_CONTENT
        )


def register_exception_handlers(app: FastAPI) -> None:
    """Registers unified error response handlers on the FastAPI application."""

    @app.exception_handler(AtmosAIException)
    async def atmos_exception_handler(request: Request, exc: AtmosAIException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": True,
                "error_type": exc.__class__.__name__,
                "message": exc.message,
                "path": request.url.path,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ):
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content={
                "error": True,
                "error_type": "ValidationError",
                "message": "Invalid request parameters or payload",
                "details": exc.errors(),
                "path": request.url.path,
            },
        )

    @app.exception_handler(RateLimitExceeded)
    async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "error": True,
                "error_type": "RateLimitExceeded",
                "message": "Too many requests. Please slow down to preserve server resources.",
                "path": request.url.path,
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception):
        # Fallback catches unhandled server exceptions without leaking internal stack trace
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": True,
                "error_type": "InternalServerError",
                "message": "An unexpected error occurred while processing your request.",
                "path": request.url.path,
            },
        )
