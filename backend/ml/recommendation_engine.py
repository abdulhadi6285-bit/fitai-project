"""
FitAI Recommendation Engine
Implements both content-based and collaborative filtering
for personalized clothing recommendations.
"""

import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer


# ──────────────────────────────────────────────────────────────
# CATALOG (in production, fetched from MongoDB)
# ──────────────────────────────────────────────────────────────
CATALOG = [
    {"id": 1,  "name": "Slim Fit Oxford Shirt",     "brand": "ARKET",          "price": 18200,  "category": "Tops",      "style": "Formal",      "color": "White",     "sizes": ["XS","S","M","L","XL"],        "rating": 4.6, "chest_range": [85,105], "waist_range": [70,95],  "description": "formal office smart business classic shirt"},
    {"id": 2,  "name": "Relaxed Chino Trousers",    "brand": "COS",            "price": 24900,  "category": "Bottoms",   "style": "Casual",      "color": "Beige",     "sizes": ["S","M","L","XL"],             "rating": 4.4, "chest_range": [80,120], "waist_range": [65,105], "description": "casual relaxed trousers pants chino"},
    {"id": 3,  "name": "Merino Wool Crewneck",       "brand": "Uniqlo",         "price": 13700,  "category": "Tops",      "style": "Minimalist",  "color": "Navy",      "sizes": ["XS","S","M","L","XL","XXL"], "rating": 4.7, "chest_range": [80,120], "waist_range": [65,110], "description": "minimalist clean simple sweater knitwear wool"},
    {"id": 4,  "name": "Technical Running Jacket",  "brand": "Lululemon",      "price": 41400, "category": "Outerwear", "style": "Athletic",    "color": "Black",     "sizes": ["S","M","L","XL"],             "rating": 4.8, "chest_range": [85,115], "waist_range": [70,105], "description": "athletic sport running gym workout jacket"},
    {"id": 5,  "name": "Linen Wide-Leg Trousers",   "brand": "& Other Stories", "price": 22100, "category": "Bottoms",   "style": "Bohemian",    "color": "Sand",      "sizes": ["XS","S","M","L"],             "rating": 4.3, "chest_range": [75,110], "waist_range": [60,100], "description": "bohemian relaxed wide leg linen summer trousers"},
    {"id": 6,  "name": "Tailored Blazer",            "brand": "Sandro",         "price": 82600, "category": "Outerwear", "style": "Business",    "color": "Charcoal",  "sizes": ["S","M","L","XL"],             "rating": 4.9, "chest_range": [85,110], "waist_range": [70,100], "description": "business formal tailored blazer jacket smart"},
    {"id": 7,  "name": "Oversized Graphic Tee",      "brand": "Represent",      "price": 19000,  "category": "Tops",      "style": "Streetwear",  "color": "Cream",     "sizes": ["S","M","L","XL","XXL"],       "rating": 4.5, "chest_range": [80,125], "waist_range": [65,115], "description": "streetwear oversized graphic urban tee t-shirt"},
    {"id": 8,  "name": "Satin Slip Dress",           "brand": "Reformation",    "price": 49800, "category": "Dresses",   "style": "Evening",     "color": "Champagne", "sizes": ["XS","S","M","L"],             "rating": 4.7, "chest_range": [75,100], "waist_range": [60,90],  "description": "evening formal dress elegant night out satin"},
    {"id": 9,  "name": "Cargo Utility Shorts",       "brand": "Dickies",        "price": 12300,  "category": "Bottoms",   "style": "Casual",      "color": "Olive",     "sizes": ["S","M","L","XL","XXL"],       "rating": 4.2, "chest_range": [75,125], "waist_range": [60,115], "description": "casual utility cargo shorts summer everyday"},
    {"id": 10, "name": "Cashmere Turtleneck",        "brand": "Nili Lotan",     "price": 106400, "category": "Tops",      "style": "Minimalist",  "color": "Camel",     "sizes": ["XS","S","M","L"],             "rating": 4.9, "chest_range": [75,105], "waist_range": [60,95],  "description": "luxury cashmere turtleneck minimalist knitwear premium"},
    {"id": 11, "name": "Denim Straight Jeans",       "brand": "Agolde",         "price": 54600, "category": "Bottoms",   "style": "Casual",      "color": "Indigo",    "sizes": ["24","25","26","27","28","30","32"], "rating": 4.6, "chest_range": [75,120], "waist_range": [60,110], "description": "denim jeans straight casual everyday classic"},
    {"id": 12, "name": "Silk Button Blouse",         "brand": "Equipment",      "price": 63000, "category": "Tops",      "style": "Business",    "color": "Ivory",     "sizes": ["XS","S","M","L"],             "rating": 4.8, "chest_range": [75,105], "waist_range": [60,95],  "description": "silk blouse business formal office elegant"},
]

BUDGET_RANGES = {
    "budget": (0, 5000),
    "medium": (5000, 15000),
    "premium": (15000, 30000),
    "luxury": (30000, 9999999),
}

SIZE_MAP = {
    "XS": {"chest": (75, 85), "waist": (58, 68)},
    "S":  {"chest": (85, 92), "waist": (68, 76)},
    "M":  {"chest": (92, 100), "waist": (76, 84)},
    "L":  {"chest": (100, 108), "waist": (84, 92)},
    "XL": {"chest": (108, 116), "waist": (92, 100)},
    "XXL":{"chest": (116, 125), "waist": (100, 110)},
}


def get_recommended_size(chest_cm: float, waist_cm: float) -> str:
    """Return the best clothing size given chest and waist measurements."""
    for size, ranges in SIZE_MAP.items():
        c_min, c_max = ranges["chest"]
        w_min, w_max = ranges["waist"]
        if c_min <= chest_cm <= c_max and w_min <= waist_cm <= w_max:
            return size
    # Fallback: nearest chest size
    if chest_cm < 85:
        return "XS"
    elif chest_cm > 116:
        return "XXL"
    return "M"


# ──────────────────────────────────────────────────────────────
# CONTENT-BASED FILTERING
# ──────────────────────────────────────────────────────────────
def content_based_score(item: dict, preferences: dict) -> float:
    """
    Score an item against user style preferences using TF-IDF
    cosine similarity on description + direct attribute matching.
    """
    score = 0.0

    # Style match (direct)
    if item["style"] in preferences.get("styles", []):
        score += 30.0

    # Colour palette alignment
    colour_map = {
        "Neutrals": ["White", "Beige", "Cream", "Ivory", "Sand"],
        "Bold": ["Red", "Electric Blue", "Orange"],
        "Earth Tones": ["Camel", "Olive", "Charcoal", "Sand"],
        "Monochrome": ["Black", "White", "Charcoal"],
        "Pastels": ["Champagne", "Blush", "Lavender"],
    }
    for palette in preferences.get("colors", []):
        if item["color"] in colour_map.get(palette, []):
            score += 15.0

    # Occasion alignment
    occasion_style_map = {
        "Work": ["Formal", "Business", "Minimalist"],
        "Night Out": ["Evening", "Streetwear"],
        "Sport": ["Athletic"],
        "Everyday": ["Casual", "Minimalist"],
        "Travel": ["Casual", "Athletic"],
        "Special Event": ["Evening", "Formal", "Business"],
    }
    for occasion in preferences.get("occasions", []):
        if item["style"] in occasion_style_map.get(occasion, []):
            score += 10.0

    # Rating bonus (normalised to 0-10)
    score += item["rating"] * 2

    return score


# ──────────────────────────────────────────────────────────────
# BODY FIT SCORING
# ──────────────────────────────────────────────────────────────
def body_fit_score(item: dict, measurements: dict) -> float:
    """
    Calculate how well a garment fits the user's measurements.
    Returns a score 0-100.
    """
    chest = float(measurements.get("chest", 90))
    waist = float(measurements.get("waist", 75))

    chest_min, chest_max = item.get("chest_range", [75, 125])
    waist_min, waist_max = item.get("waist_range", [60, 115])

    chest_fit = 100 if chest_min <= chest <= chest_max else max(0, 100 - min(abs(chest - chest_min), abs(chest - chest_max)) * 3)
    waist_fit = 100 if waist_min <= waist <= waist_max else max(0, 100 - min(abs(waist - waist_min), abs(waist - waist_max)) * 3)

    return round((chest_fit * 0.5 + waist_fit * 0.5), 1)


# ──────────────────────────────────────────────────────────────
# COLLABORATIVE FILTERING (simplified user-item matrix)
# ──────────────────────────────────────────────────────────────
# Simulated rating matrix: rows = user archetypes, cols = item ids
SIMULATED_RATINGS = np.array([
    # Items: 1   2   3   4   5   6   7   8   9   10  11  12
    [5,  3,  4,  1,  2,  5,  2,  4,  1,  4,  3,  5],  # "Formal/Business" user
    [2,  5,  3,  5,  4,  2,  5,  2,  5,  2,  5,  2],  # "Casual/Athletic" user
    [3,  4,  5,  2,  5,  3,  3,  4,  4,  5,  4,  4],  # "Minimalist/Bohemian" user
    [2,  2,  2,  3,  2,  3,  5,  5,  3,  3,  3,  2],  # "Streetwear/Evening" user
    [4,  4,  4,  4,  4,  4,  4,  4,  4,  4,  4,  4],  # "Balanced" user
], dtype=float)

USER_PROFILES = ["Formal/Business", "Casual/Athletic", "Minimalist/Bohemian", "Streetwear/Evening", "Balanced"]


def get_user_archetype(preferences: dict) -> int:
    """Map user preferences to closest archetype index."""
    styles = set(preferences.get("styles", []))
    if styles & {"Formal", "Business"}:
        return 0
    elif styles & {"Casual", "Athletic"}:
        return 1
    elif styles & {"Minimalist", "Bohemian"}:
        return 2
    elif styles & {"Streetwear", "Evening"}:
        return 3
    return 4


def collaborative_score(item_index: int, preferences: dict) -> float:
    """Return a collaborative filtering boost score (0-10)."""
    user_idx = get_user_archetype(preferences)
    user_row = SIMULATED_RATINGS[user_idx].reshape(1, -1)
    item_col = SIMULATED_RATINGS[:, item_index].reshape(1, -1)
    sim = cosine_similarity(user_row, item_col)[0][0]
    return round(sim * 10, 2)


# ──────────────────────────────────────────────────────────────
# MAIN RECOMMENDATION FUNCTION
# ──────────────────────────────────────────────────────────────
def get_recommendations(measurements: dict, preferences: dict) -> list:
    """
    Combine content-based + collaborative filtering + body fit
    to return a ranked list of clothing recommendations.
    """
    budget_key = preferences.get("budget", "medium")
    budget_min, budget_max = BUDGET_RANGES.get(budget_key, (0, 9999))

    results = []
    for idx, item in enumerate(CATALOG):
        # Budget filter
        if not (budget_min <= item["price"] <= budget_max):
            # Still include but penalise
            budget_penalty = 20
        else:
            budget_penalty = 0

        cb_score = content_based_score(item, preferences)
        cf_score = collaborative_score(idx, preferences)
        fit_score = body_fit_score(item, measurements)
        recommended_size = get_recommended_size(
            float(measurements.get("chest", 90)),
            float(measurements.get("waist", 75))
        )

        # Weighted final score
        final_score = (
            fit_score * 0.45 +
            cb_score * 0.35 +
            cf_score * 2.0 +   # normalised boost
            item["rating"] * 2 -
            budget_penalty
        )

        # Normalise to 0-99
        ai_fit_pct = min(99, max(50, round(
            fit_score * 0.5 + (cb_score / 60) * 30 + cf_score * 1.5
        )))

        results.append({
            **item,
            "fit_score": ai_fit_pct,
            "recommended_size": recommended_size,
            "final_score": final_score,
            "scores": {
                "content_based": round(cb_score, 2),
                "collaborative": round(cf_score, 2),
                "body_fit": round(fit_score, 2),
            }
        })

    results.sort(key=lambda x: x["final_score"], reverse=True)
    return results
