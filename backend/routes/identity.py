from flask import Blueprint, jsonify
from routes.auth import get_current_user

identity_bp = Blueprint("identity", __name__, url_prefix="/identity")


@identity_bp.get("/")
def get_identity():
    user = get_current_user()
    if not user:
        return jsonify({"detail": "Unauthorized"}), 401
    return jsonify({
        "username": user["username"],
        "identity": user.get("identity", {}),
        "total_interactions": len(user.get("interactions", [])),
    })
