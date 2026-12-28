from fastapi import FastAPI
from app.routes.health import router as health_router
from app.core.config import settings
from app.routes.message import router as message_router

# Initialize TrustTrail application
app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION
)


@app.get("/")
def home():
    return {
        "project": "TrustTrail",
        "message": "Welcome to TrustTrail API!",
        "status": "running"
    }


# Register application routers
app.include_router(health_router)
app.include_router(message_router)