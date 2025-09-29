from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
import time
import logging

logger = logging.getLogger(__name__)

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Request logging
        logger.info(f"Request: {request.method} {request.url.path}")
        
        # Call the following middleware or endpoint
        response = await call_next(request)
        
        # Response time calculation
        process_time = time.time() - start_time
        
        # Response logging
        logger.info(f"Response: {request.method} {request.url.path} - Status: {response.status_code} - Time: {process_time:.4f}s")
        
        return response

def setup_middlewares(app):
    # Setting up CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # In production, a specific origin is specified
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Add logging middleware
    app.add_middleware(LoggingMiddleware)
