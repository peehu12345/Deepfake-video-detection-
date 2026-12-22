import os
import shutil
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

from .auth import login_user, register_user, verify_token
from .database import init_db
from .models import get_model_status
from .routes import router

DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8080",
    "http://localhost:8081",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:8000",
]


def _get_cors_origins() -> list[str]:
    env_origins = os.getenv("CORS_ORIGINS", "").strip()
    if not env_origins:
        return DEFAULT_CORS_ORIGINS
    parsed = [o.strip().rstrip("/") for o in env_origins.split(",") if o.strip()]
    return parsed or DEFAULT_CORS_ORIGINS


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    os.makedirs("media/frames", exist_ok=True)
    os.makedirs("media/images", exist_ok=True)
    yield


root_path = os.getenv("ROOT_PATH", "").strip()
app = FastAPI(
    root_path=root_path,
    title="DeepFake Detector API",
    version="1.1.0",
    lifespan=lifespan,
)

cors_origin_regex = os.getenv("CORS_ORIGIN_REGEX", r"https://.*\.vercel\.app").strip() or None

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_origin_regex=cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("media/frames", exist_ok=True)
os.makedirs("media/images", exist_ok=True)
app.mount("/media", StaticFiles(directory="media"), name="media")

app.include_router(router)


class UserRegister(BaseModel):
    name: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


@app.get("/health", tags=["System"])
def health_check():
    model_status = get_model_status()
    return {
        "status": "ok",
        "database": "sqlite",
        "ffmpeg_available": shutil.which("ffmpeg") is not None,
        "models": model_status,
    }


@app.post("/register", tags=["Authentication"])
def register(user: UserRegister):
    try:
        uid = register_user(user.name, user.email, user.password)
        return {"message": "User registered", "uid": uid}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/login", tags=["Authentication"])
def login(user: UserLogin):
    try:
        token = login_user(user.email, user.password)
        return {"access_token": token, "token_type": "bearer"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/me", tags=["Authentication"])
def read_current_user(user_data: dict = Depends(verify_token)):
    return {"user": user_data}
