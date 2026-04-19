from flask import Blueprint, request, jsonify
from routes.auth import get_current_user
from engine.identity_engine import simulate_response
import store

simulation_bp = Blueprint("simulation", __name__, url_prefix="/simulation")


@simulation_bp.post("/")
def run_simulation():
    user = get_current_user()
    if not user:
        return jsonify({"detail": "Unauthorized"}), 401

    body = request.get_json()
    results = []

    for u in store.all_users():
        response = simulate_response(u.get("identity", {}), body)
        results.append({
            "user":    u["username"],
            "score":   response["score"],
            "verdict": response["verdict"],
            "reasons": response["reasons"],
        })

    verdicts = [r["verdict"] for r in results]
    summary = {
        "total_users": len(results),
        "like":    verdicts.count("Like"),
        "neutral": verdicts.count("Neutral"),
        "dislike": verdicts.count("Dislike"),
    }
    return jsonify({"product": body["product_name"], "summary": summary, "results": results})
