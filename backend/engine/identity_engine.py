"""
Rule-based Identity Engine
--------------------------
Takes a list of raw interactions and computes a behavioral identity profile.
No ML — pure rule logic, easy to extend.
"""
from collections import Counter
from typing import List, Dict, Any


def compute_identity(interactions: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Derive identity attributes from all stored interactions.

    Rules:
    - price_sensitivity : majority of price_range choices
    - brand_preference  : majority of brand_preference choices
    - decision_style    : avg decision_time < 10s → Fast, > 20s → Slow, else Balanced
    - category_interests: top 3 most interacted categories
    """
    if not interactions:
        return {
            "price_sensitivity": "Medium",
            "brand_preference": "Neutral",
            "decision_style": "Balanced",
            "category_interests": [],
        }

    # ── Price Sensitivity ─────────────────────────────────────────────────────
    price_counts = Counter(i["price_range"] for i in interactions)
    dominant_price = price_counts.most_common(1)[0][0]
    price_map = {"low": "High", "medium": "Medium", "high": "Low"}
    price_sensitivity = price_map.get(dominant_price, "Medium")

    # ── Brand Preference ──────────────────────────────────────────────────────
    brand_counts = Counter(i["brand_preference"] for i in interactions)
    dominant_brand = brand_counts.most_common(1)[0][0]
    brand_map = {"branded": "Branded", "generic": "Generic"}
    brand_preference = brand_map.get(dominant_brand, "Neutral")

    # ── Decision Style ────────────────────────────────────────────────────────
    avg_time = sum(i["decision_time"] for i in interactions) / len(interactions)
    if avg_time < 10:
        decision_style = "Fast"
    elif avg_time > 20:
        decision_style = "Slow"
    else:
        decision_style = "Balanced"

    # ── Category Interests ────────────────────────────────────────────────────
    category_counts = Counter(i["category"] for i in interactions)
    category_interests = [cat for cat, _ in category_counts.most_common(3)]

    return {
        "price_sensitivity": price_sensitivity,
        "brand_preference": brand_preference,
        "decision_style": decision_style,
        "category_interests": category_interests,
    }


def simulate_response(identity: Dict, product: Dict) -> Dict[str, Any]:
    """
    Given a user identity and a product description, predict like/dislike.
    Returns a score (0-100) and a reasoning breakdown.
    """
    score = 50  # neutral baseline
    reasons = []

    # Price match
    price_tier = product.get("price_tier", "medium")
    sensitivity = identity.get("price_sensitivity", "Medium")
    if sensitivity == "High" and price_tier == "low":
        score += 20
        reasons.append("Price-sensitive user prefers low-cost products")
    elif sensitivity == "Low" and price_tier == "high":
        score += 15
        reasons.append("Low price-sensitivity user comfortable with premium pricing")
    elif sensitivity == "High" and price_tier == "high":
        score -= 20
        reasons.append("Price-sensitive user unlikely to buy expensive product")

    # Brand match
    is_branded = product.get("is_branded", False)
    brand_pref = identity.get("brand_preference", "Neutral")
    if brand_pref == "Branded" and is_branded:
        score += 15
        reasons.append("User prefers branded products")
    elif brand_pref == "Generic" and not is_branded:
        score += 15
        reasons.append("User prefers generic/unbranded products")
    elif brand_pref == "Branded" and not is_branded:
        score -= 10
        reasons.append("User prefers brands but product is generic")

    # Category interest
    product_category = product.get("product_category", "")
    interests = identity.get("category_interests", [])
    if product_category in interests:
        score += 20
        reasons.append(f"User is interested in {product_category}")
    else:
        score -= 5
        reasons.append(f"User has no strong interest in {product_category}")

    score = max(0, min(100, score))  # clamp to [0, 100]
    verdict = "Like" if score >= 60 else ("Neutral" if score >= 40 else "Dislike")

    return {"score": score, "verdict": verdict, "reasons": reasons}
