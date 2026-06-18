from flask import Blueprint, request, jsonify
from ml.recommendation_engine import CATALOG

catalog_bp = Blueprint("catalog", __name__)


@catalog_bp.route("/catalog", methods=["GET"])
def get_catalog():
    """GET /api/catalog — Return full clothing catalog."""
    category = request.args.get("category")
    style    = request.args.get("style")
    
    items = CATALOG
    if category:
        items = [i for i in items if i["category"].lower() == category.lower()]
    if style:
        items = [i for i in items if i["style"].lower() == style.lower()]
    
    return jsonify({"success": True, "count": len(items), "items": items})


@catalog_bp.route("/catalog/<int:item_id>", methods=["GET"])
def get_item(item_id):
    """GET /api/catalog/<item_id> — Return single item details."""
    item = next((i for i in CATALOG if i["id"] == item_id), None)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    return jsonify({"success": True, "item": item})


@catalog_bp.route("/catalog/categories", methods=["GET"])
def get_categories():
    """GET /api/catalog/categories — Return unique categories."""
    categories = list(set(i["category"] for i in CATALOG))
    styles     = list(set(i["style"] for i in CATALOG))
    return jsonify({"categories": sorted(categories), "styles": sorted(styles)})
