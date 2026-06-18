from flask import Blueprint, request, jsonify
from ml.body_analysis import get_body_analysis
import json

body_bp = Blueprint("body", __name__)


@body_bp.route("/analyse-body", methods=["POST"])
def analyse_body():
    """
    POST /api/analyse-body
    Multipart form: photo file + measurements JSON
    Returns body shape classification and vision analysis.
    """
    if "photo" not in request.files:
        return jsonify({"error": "No photo uploaded"}), 400
    
    photo = request.files["photo"]
    measurements_str = request.form.get("measurements", "{}")
    
    try:
        measurements = json.loads(measurements_str)
    except json.JSONDecodeError:
        return jsonify({"error": "Invalid measurements JSON"}), 400
    
    if photo.filename == "":
        return jsonify({"error": "No file selected"}), 400
    
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if photo.content_type not in allowed:
        return jsonify({"error": "Only JPEG, PNG, WebP images accepted"}), 400
    
    try:
        file_bytes = photo.read()
        analysis = get_body_analysis(file_bytes, measurements)
        
        return jsonify({
            "success": True,
            "analysis": analysis
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500
