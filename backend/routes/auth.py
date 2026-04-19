from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta, timezone
import jwt

from config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
import store

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        return store.get_user_by_email(email)
    except Exception:
        return None


@auth_bp.post("/register")
def register():
    body = request.get_json()
    user, err = store.create_user(body["username"], body["email"], body["password"])
    if err:
        return jsonify({"detail": err}), 400
    token = create_token(user["email"])
    return jsonify({"access_token": token, "token_type": "bearer", "username": user["username"]})


@auth_bp.post("/login")
def login():
    body = request.get_json()
    user = store.get_user_by_email(body["email"])
    if not user or not store.verify_password(body["password"], user["password"]):
        return jsonify({"detail": "Invalid credentials"}), 401
    token = create_token(user["email"])
    return jsonify({"access_token": token, "token_type": "bearer", "username": user["username"]})


@auth_bp.get("/me")
def me():
    user = get_current_user()
    if not user:
        return jsonify({"detail": "Unauthorized"}), 401
    return jsonify({"id": user["email"], "username": user["username"], "email": user["email"]})
