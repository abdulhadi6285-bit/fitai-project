"""
FitAI MongoDB Schema Definitions
Describes the structure of each collection.
Not ORM — Flask-PyMongo uses raw dicts.
"""

# ── users collection ──────────────────────────────────────────
USER_SCHEMA = {
    "session_id":   str,        # anonymous session identifier
    "measurements": {
        "height": float,        # cm
        "weight": float,        # kg
        "chest":  float,        # cm
        "waist":  float,        # cm
        "hips":   float,        # cm
        "gender": str,
    },
    "preferences": {
        "styles":    list,      # ["Casual", "Formal", ...]
        "colors":    list,      # ["Neutrals", "Bold", ...]
        "occasions": list,
        "budget":    str,       # "budget" | "medium" | "premium" | "luxury"
    },
    "body_shape":   str,        # "Hourglass" | "Pear" | ...
    "created_at":   str,        # ISO timestamp
    "photo_path":   str,        # path to uploaded photo (temp, deleted after session)
}

# ── catalog collection ────────────────────────────────────────
CATALOG_SCHEMA = {
    "name":        str,
    "brand":       str,
    "price":       float,
    "category":    str,         # "Tops" | "Bottoms" | "Outerwear" | "Dresses"
    "style":       str,
    "color":       str,
    "sizes":       list,
    "rating":      float,
    "description": str,
    "image_url":   str,
    "chest_range": list,        # [min_cm, max_cm]
    "waist_range": list,
}

# ── recommendations collection ────────────────────────────────
RECOMMENDATION_SCHEMA = {
    "session_id":       str,
    "item_id":          int,
    "fit_score":        float,
    "recommended_size": str,
    "scores": {
        "content_based":  float,
        "collaborative":  float,
        "body_fit":       float,
    },
    "created_at": str,
}


def seed_catalog(mongo):
    """Seed MongoDB catalog collection if empty."""
    from ml.recommendation_engine import CATALOG
    if mongo.db.catalog.count_documents({}) == 0:
        mongo.db.catalog.insert_many(CATALOG)
        print(f"[DB] Seeded {len(CATALOG)} items into catalog collection")
    else:
        print("[DB] Catalog already seeded")
