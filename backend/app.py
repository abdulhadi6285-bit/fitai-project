import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_pymongo import PyMongo
from dotenv import load_dotenv

load_dotenv()

# Path to the built React frontend (produced by `npm run build` in frontend/)
FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
)

# static_folder=None — we serve the frontend manually below so SPA routing works
app = Flask(__name__, static_folder=None)
CORS(app)

app.config["MONGO_URI"] = os.getenv("MONGO_URI", "mongodb://localhost:27017/fitai")
try:
    mongo = PyMongo(app)
except Exception:
    mongo = None  # MongoDB is optional — the app runs fine without it

# Register API blueprints
from routes.recommendations import recommendations_bp
from routes.body_analysis import body_bp
from routes.catalog import catalog_bp
from routes.tryon import tryon_bp

app.register_blueprint(recommendations_bp, url_prefix="/api")
app.register_blueprint(body_bp, url_prefix="/api")
app.register_blueprint(catalog_bp, url_prefix="/api")
app.register_blueprint(tryon_bp, url_prefix="/api")


@app.route("/api/health")
def health():
    return {"status": "ok", "service": "FitAI Backend"}


# ── Serve the React frontend for everything that isn't an API route ──
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    if not os.path.isdir(FRONTEND_DIST):
        return (
            "Frontend not built. Run `npm run build` in the frontend/ folder.",
            500,
        )
    full = os.path.join(FRONTEND_DIST, path)
    if path and os.path.isfile(full):
        return send_from_directory(FRONTEND_DIST, path)
    # SPA fallback — all other paths return index.html
    return send_from_directory(FRONTEND_DIST, "index.html")


if __name__ == "__main__":
    # Local dev. In production, gunicorn runs the `app` object (see render.yaml).
    port = int(os.environ.get("PORT", 5001))
    app.run(debug=True, port=port, threaded=True)
