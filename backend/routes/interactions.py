from flask import Blueprint, request, jsonify
from datetime import datetime
from routes.auth import get_current_user
import store

interactions_bp = Blueprint("interactions", __name__, url_prefix="/interactions")


@interactions_bp.post("/")
def add_interaction():
    user = get_current_user()
    if not user:
        return jsonify({"detail": "Unauthorized"}), 401

    body = request.get_json()
    interaction = {
        "category":         body["category"],
        "price_range":      body["price_range"],
        "brand_preference": body["brand_preference"],
        "decision_time":    int(body["decision_time"]),
        "timestamp":        datetime.utcnow().isoformat(),
    }
    new_identity = store.add_interaction(user["email"], interaction)
    return jsonify({"message": "Interaction recorded", "updated_identity": new_identity})


@interactions_bp.get("/")
def get_interactions():
    user = get_current_user()
    if not user:
        return jsonify({"detail": "Unauthorized"}), 401
    return jsonify({"interactions": user.get("interactions", [])})
