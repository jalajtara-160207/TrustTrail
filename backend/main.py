from fastapi import FastAPI

# Initialize TrustTrail application
app = FastAPI(
    title="TrustTrail API",
    description="Digital Scam Detection and Investigation Platform",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "project": "TrustTrail",
        "message": "Welcome to TrustTrail API!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "TrustTrail"
    }