import base64
import os
import tempfile
import time

import cv2
import numpy as np
import requests
from flask import Blueprint, jsonify, request
from gradio_client import Client, handle_file

tryon_bp = Blueprint("tryon", __name__)

# Fallback chain — tried in order until one succeeds
HF_SPACES = [
    "yisol/IDM-VTON",
]

# gradio_client 1.3.0 takes per-request timeout via httpx_kwargs (NOT httpx_timeout)
HTTPX_KWARGS = {"timeout": 600}
HF_TOKEN = os.getenv("HF_TOKEN")  # optional: more reliable GPU access when set
MAX_RETRIES = 3   # retries per space
RETRY_DELAY = 20  # seconds between retries

import threading

def _do_warmup():
    for space in HF_SPACES:
        try:
            Client(space, hf_token=HF_TOKEN, httpx_kwargs={"timeout": 90})
            break  # first space that responds is good enough
        except Exception:
            continue

@tryon_bp.route("/tryon/warmup", methods=["POST"])
def warmup():
    threading.Thread(target=_do_warmup, daemon=True).start()
    return jsonify({"status": "warming up"})

# OpenCV face detector (bundled with opencv)
FACE_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)


def restore_face(original_bgr, result_bgr):
    """
    Paste the original face back onto the AI-generated result so
    identity and facial features are perfectly preserved.
    """
    h, w = original_bgr.shape[:2]
    result_resized = cv2.resize(result_bgr, (w, h), interpolation=cv2.INTER_LANCZOS4)

    gray = cv2.cvtColor(original_bgr, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(
        gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
    )

    if len(faces) == 0:
        return result_resized

    fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])

    pad_x     = int(fw * 0.35)
    pad_y_top = int(fh * 0.55)
    pad_y_bot = int(fh * 0.20)

    x1 = max(0, fx - pad_x)
    y1 = max(0, fy - pad_y_top)
    x2 = min(w, fx + fw + pad_x)
    y2 = min(h, fy + fh + pad_y_bot)

    rh, rw = y2 - y1, x2 - x1

    mask = np.zeros((rh, rw), dtype=np.float32)
    cx, cy = rw // 2, rh // 2
    cv2.ellipse(mask, (cx, cy), (cx - 4, cy - 4), 0, 0, 360, 1.0, -1)
    mask = cv2.GaussianBlur(mask, (51, 51), 0)
    mask_3ch = mask[:, :, np.newaxis]

    orig_region   = original_bgr[y1:y2, x1:x2].astype(np.float32)
    result_region = result_resized[y1:y2, x1:x2].astype(np.float32)

    blended = orig_region * mask_3ch + result_region * (1.0 - mask_3ch)
    result_resized[y1:y2, x1:x2] = blended.astype(np.uint8)

    return result_resized


def _is_transient(err_str):
    keywords = [
        "no gpu", "gpu was not available", "retry later", "upstream gradio",
        "queue", "loading", "timed out", "timeout", "read operation",
        "connection", "unavailable", "503", "502", "500",
    ]
    return any(k in err_str for k in keywords)


def run_idm_vton(person_path, garment_path, garment_desc):
    """Try each HF space in order; retry transient failures within each space."""
    last_error = None
    for space in HF_SPACES:
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                client = Client(space, hf_token=HF_TOKEN, httpx_kwargs=HTTPX_KWARGS)
                result = client.predict(
                    dict={
                        "background": handle_file(person_path),
                        "layers": [],
                        "composite": None,
                    },
                    garm_img=handle_file(garment_path),
                    garment_des=garment_desc,
                    is_checked=True,
                    is_checked_crop=False,
                    denoise_steps=25,
                    seed=42,
                    api_name="/tryon",
                )
                output_path = result[0] if isinstance(result, (list, tuple)) else result
                return output_path

            except Exception as e:
                last_error = e
                err_str = str(e).lower()
                if _is_transient(err_str) and attempt < MAX_RETRIES:
                    time.sleep(RETRY_DELAY)
                    continue
                # Non-transient or exhausted retries for this space — try next space
                break

    raise last_error


@tryon_bp.route("/tryon", methods=["POST"])
def ai_tryon():
    data = request.get_json()
    photo_b64    = data.get("photo")
    garment_url  = data.get("garment_url")
    garment_desc = data.get("garment_desc", "clothing item")

    if not photo_b64 or not garment_url:
        return jsonify({"success": False, "error": "photo and garment_url are required"}), 400

    person_path  = None
    garment_path = None

    try:
        # ── 1. Decode person photo ─────────────────────────────
        raw = photo_b64.split(",", 1)[1] if "," in photo_b64 else photo_b64
        img_bytes = base64.b64decode(raw)

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as f:
            f.write(img_bytes)
            person_path = f.name

        # ── 2. Download garment image ──────────────────────────
        resp = requests.get(garment_url, timeout=30)
        resp.raise_for_status()

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as f:
            f.write(resp.content)
            garment_path = f.name

        # ── 3. Run IDM-VTON (with GPU-busy retry) ─────────────
        output_path = run_idm_vton(person_path, garment_path, garment_desc)

        # ── 4. Restore face ────────────────────────────────────
        original_bgr = cv2.imread(person_path)
        result_bgr   = cv2.imread(output_path)

        if original_bgr is not None and result_bgr is not None:
            final_bgr = restore_face(original_bgr, result_bgr)
            _, buf    = cv2.imencode(".jpg", final_bgr, [cv2.IMWRITE_JPEG_QUALITY, 95])
            out_b64   = base64.b64encode(buf).decode()
            mime      = "image/jpeg"
        else:
            with open(output_path, "rb") as f:
                out_b64 = base64.b64encode(f.read()).decode()
            mime = "image/png"

        return jsonify({"success": True, "image": f"data:{mime};base64,{out_b64}"})

    except Exception as e:
        err_str = str(e)
        gpu_busy = any(k in err_str.lower() for k in [
            "no gpu", "gpu was not available", "retry later",
            "upstream gradio", "queue", "loading",
            "timed out", "timeout", "read operation", "connection"
        ])
        user_msg = (
            "Hugging Face GPU is busy right now. Please wait 1–2 minutes and try again."
            if gpu_busy else
            f"AI try-on failed: {err_str}"
        )
        return jsonify({"success": False, "error": user_msg, "gpu_busy": gpu_busy}), 500

    finally:
        for path in (person_path, garment_path):
            if path and os.path.exists(path):
                try:
                    os.unlink(path)
                except OSError:
                    pass
