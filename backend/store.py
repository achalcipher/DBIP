"""
In-memory data store — replaces MongoDB entirely.
Data resets when the server restarts (fine for a prototype).
"""
import bcrypt
from datetime import datetime
from engine.identity_engine import compute_identity

# users dict: { email -> user_doc }
users = {}

# ── Helpers ───────────────────────────────────────────────────────────────────

def _new_identity():
    return {
        "price_sensitivity": "Medium",
        "brand_preference": "Neutral",
        "decision_style": "Balanced",
        "category_interests": [],
        "last_updated": datetime.utcnow().isoformat(),
    }

def create_user(username, email, password):
    if email in users:
        return None, "Email already registered"
    users[email] = {
        "id": email,          # use email as simple unique ID
        "username": username,
        "email": email,
        "password": bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode(),
        "identity": _new_identity(),
        "interactions": [],
    }
    return users[email], None

def get_user_by_email(email):
    return users.get(email)

def verify_password(plain, hashed):
    if isinstance(hashed, str):
        hashed = hashed.encode()
    return bcrypt.checkpw(plain.encode(), hashed)

def add_interaction(email, interaction):
    user = users[email]
    user["interactions"].append(interaction)
    new_identity = compute_identity(user["interactions"])
    new_identity["last_updated"] = datetime.utcnow().isoformat()
    user["identity"] = new_identity
    return new_identity

def all_users():
    return list(users.values())


# ── Seed demo data on import ──────────────────────────────────────────────────
import random

_CATEGORIES = ["Electronics", "Clothing", "Food", "Sports", "Books", "Beauty"]
_PRICES     = ["low", "medium", "high"]
_BRANDS     = ["branded", "generic"]

def _seed():
    demo = [
        ("alice", "alice@demo.com"),
        ("bob",   "bob@demo.com"),
        ("carol", "carol@demo.com"),
        ("dave",  "dave@demo.com"),
    ]
    for username, email in demo:
        interactions = [
            {
                "category":         random.choice(_CATEGORIES),
                "price_range":      random.choice(_PRICES),
                "brand_preference": random.choice(_BRANDS),
                "decision_time":    random.randint(3, 35),
                "timestamp":        datetime.utcnow().isoformat(),
            }
            for _ in range(15)
        ]
        identity = compute_identity(interactions)
        identity["last_updated"] = datetime.utcnow().isoformat()
        users[email] = {
            "id": email,
            "username": username,
            "email": email,
            "password": bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode(),
            "identity": identity,
            "interactions": interactions,
        }

_seed()
