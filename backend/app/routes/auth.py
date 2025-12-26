# app/routes/auth.py
import os
from fastapi import APIRouter, Request, Response, HTTPException
from fastapi.responses import RedirectResponse, JSONResponse
from app.models.user_model import find_user_by_email, create_user
from app.utils.crypto import encrypt, decrypt
import bcrypt
import jwt
from datetime import datetime, timedelta
from typing import Optional
from pydantic import BaseModel, EmailStr

router = APIRouter()

JWT_SECRET = os.getenv("JWT_SECRET", "devsecret")
JWT_EXPIRES_IN = os.getenv("JWT_EXPIRES_IN", "15m")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BASE_URL = os.getenv("BASE_URL", "http://localhost:4000")  # used for OAuth redirect URIs


# Models
class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class RegisterPayload(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


def issue_token(response: Response, user):
    payload = {"id": str(user.get("_id")), "email": user.get("email")}
    try:
        # interpret JWT_EXPIRES_IN as minutes like '15m'
        if isinstance(JWT_EXPIRES_IN, str) and JWT_EXPIRES_IN.endswith("m"):
            minutes = int(JWT_EXPIRES_IN[:-1])
            exp = datetime.utcnow() + timedelta(minutes=minutes)
        else:
            exp = datetime.utcnow() + timedelta(minutes=15)
        payload["exp"] = exp
    except Exception:
        payload["exp"] = datetime.utcnow() + timedelta(minutes=15)

    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    response.set_cookie("token", token, httponly=True, secure=(os.getenv("NODE_ENV") == "production"))
    return token


# -------------------------------
# Signup (alias: register)
# -------------------------------
@router.post("/signup")
@router.post("/register")
async def signup(payload: RegisterPayload, request: Request):
    app = request.app
    existing = await find_user_by_email(app, payload.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    pw_hash = bcrypt.hashpw(payload.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user_doc = {
        "email": payload.email,
        "name": payload.name,
        "passwordHash": pw_hash,
        "providers": {},
        "createdAt": datetime.utcnow(),
    }

    new_user = await create_user(app, user_doc)
    new_user.pop("passwordHash", None)
    if "_id" in new_user:
        new_user["_id"] = str(new_user["_id"])

    resp = JSONResponse(content={"message": "User registered successfully", "user": new_user})
    issue_token(resp, new_user)
    return resp


# -------------------------------
# Signin (alias: login)
# -------------------------------
@router.post("/signin")
@router.post("/login")
async def signin(payload: LoginPayload, request: Request):
    app = request.app
    user = await find_user_by_email(app, payload.email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    pw_hash = user.get("passwordHash", "")
    if not bcrypt.checkpw(payload.password.encode("utf-8"), pw_hash.encode("utf-8")):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    resp = JSONResponse(content={"message": "Logged in successfully"})
    issue_token(resp, user)
    return resp


# -------------------------------
# Google OAuth
# -------------------------------
@router.get("/google")
async def google_auth():
    client_id = os.getenv("GOOGLE_CLIENT_ID", "")
    redirect_uri = BASE_URL + "/auth/google/callback"
    scope = "openid email profile"
    url = (
        "https://accounts.google.com/o/oauth2/v2/auth"
        f"?client_id={client_id}"
        f"&redirect_uri={redirect_uri}"
        f"&response_type=code"
        f"&scope={scope}"
        f"&access_type=offline&prompt=consent"
    )
    return RedirectResponse(url)


# -------------------------------
# GitHub OAuth
# -------------------------------
@router.get("/github")
async def github_auth():
    client_id = os.getenv("GITHUB_CLIENT_ID", "")
    redirect_uri = BASE_URL + "/auth/github/callback"
    url = (
        "https://github.com/login/oauth/authorize"
        f"?client_id={client_id}&redirect_uri={redirect_uri}&scope=user:email"
    )
    return RedirectResponse(url)
