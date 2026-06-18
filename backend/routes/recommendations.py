from flask import Blueprint, request, jsonify
from ml.recommendation_engine import get_recommendations

recommendations_bp = Blueprint("recommendations", __name__)


@recommendations_bp.route("/recommendations", methods=["POST"])
def recommendations():
    """
    POST /api/recommendations
    Body: { measurements: {...}, preferences: {...} }
    Returns ranked clothing recommendations.
    """
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    measurements = data.get("measurements", {})
    preferences  = data.get("preferences", {})
    
    if not measurements:
        return jsonify({"error": "Measurements required"}), 400
    
    try:
        results = get_recommendations(measurements, preferences)
        return jsonify({
            "success": True,
            "count": len(results),
            "recommendations": results
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@recommendations_bp.route("/recommendations/similar/<int:item_id>", methods=["POST"])
def similar_items(item_id):
    """
    POST /api/recommendations/similar/<item_id>
    Returns items similar to the given item_id.
    """
    data = request.get_json() or {}
    measurements = data.get("measurements", {})
    preferences  = data.get("preferences", {})
    
    from ml.recommendation_engine import CATALOG
    base_item = next((i for i in CATALOG if i["id"] == item_id), None)
    if not base_item:
        return jsonify({"error": "Item not found"}), 404
    
    # Bias preferences toward the selected item's style
    preferences["styles"] = list(set(preferences.get("styles", []) + [base_item["style"]]))
    
    results = get_recommendations(measurements, preferences)
    similar = [r for r in results if r["id"] != item_id][:6]
    
    return jsonify({"success": True, "similar_items": similar})
