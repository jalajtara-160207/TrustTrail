from fastapi import FastAPI
from app.routes.health import router as health_router
from app.core.config import settings
from app.routes.message import router as message_router
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import initialize_database
from app.routes.dashboard import router as dashboard_router
from app.routes.auth import router as auth_router

# Initialize TrustTrail application
app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION
)
# Initialize TrustTrail database
initialize_database()
# Configure CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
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
app.include_router(dashboard_router)
app.include_router(auth_router)