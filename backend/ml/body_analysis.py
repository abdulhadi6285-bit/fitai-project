"""
FitAI Body Analysis Module
Uses OpenCV to analyse uploaded photos and extract
body proportion estimates. Combines with user-entered
measurements for a complete body profile.
"""

import cv2
import numpy as np
import base64
from io import BytesIO
from PIL import Image


def decode_image(file_bytes: bytes) -> np.ndarray:
    """Decode uploaded image bytes to OpenCV array."""
    nparr = np.frombuffer(file_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img


def analyse_body_proportions(img: np.ndarray) -> dict:
    """
    Analyse a full-body image using OpenCV to estimate
    relative body proportions. Returns normalised ratios.

    In a production system this would use MediaPipe Pose or
    a trained body segmentation model. Here we use colour
    and contour analysis as a lightweight demonstration.
    """
    h, w = img.shape[:2]
    
    # Convert to HSV for skin detection
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    
    # Approximate skin colour range
    lower_skin = np.array([0, 20, 70], dtype=np.uint8)
    upper_skin = np.array([25, 255, 255], dtype=np.uint8)
    skin_mask = cv2.inRange(hsv, lower_skin, upper_skin)
    
    # Find person contour via background subtraction (simplified)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # Find largest contour (assumed to be the person)
    if contours:
        largest = max(contours, key=cv2.contourArea)
        x, y, cw, ch = cv2.boundingRect(largest)
        
        # Estimate body zones as fractions of total height
        head_zone   = (y, y + int(ch * 0.14))
        chest_zone  = (y + int(ch * 0.20), y + int(ch * 0.42))
        waist_zone  = (y + int(ch * 0.42), y + int(ch * 0.55))
        hip_zone    = (y + int(ch * 0.55), y + int(ch * 0.65))
        
        # Width at each zone as proportion of bounding box
        def zone_width(zone_start, zone_end):
            region = thresh[zone_start:zone_end, x:x+cw]
            if region.size == 0:
                return 0.5
            cols_with_content = np.any(region > 0, axis=0)
            width_px = np.sum(cols_with_content)
            return width_px / cw if cw > 0 else 0.5
        
        chest_ratio = zone_width(*chest_zone)
        waist_ratio = zone_width(*waist_zone)
        hip_ratio   = zone_width(*hip_zone)
        
        return {
            "detected": True,
            "image_height_px": h,
            "image_width_px": w,
            "person_height_ratio": ch / h,
            "chest_width_ratio": round(chest_ratio, 3),
            "waist_width_ratio": round(waist_ratio, 3),
            "hip_width_ratio":   round(hip_ratio, 3),
            "bounding_box": {"x": int(x), "y": int(y), "w": int(cw), "h": int(ch)},
        }
    
    return {"detected": False}


def classify_body_shape(chest: float, waist: float, hips: float) -> dict:
    """
    Classify body shape from measurements.
    Returns shape name and clothing style recommendations.
    """
    if chest == 0 or waist == 0 or hips == 0:
        return {"shape": "Unknown", "recommendations": []}
    
    waist_to_chest = waist / chest
    waist_to_hips  = waist / hips
    chest_to_hips  = chest / hips

    if waist_to_chest < 0.75 and waist_to_hips < 0.75:
        shape = "Hourglass"
        recs = ["Wrap dresses", "Fitted blazers", "High-waist trousers", "Bodycon styles"]
    elif chest_to_hips > 1.05:
        shape = "Inverted Triangle"
        recs = ["Wide-leg trousers", "A-line skirts", "Boot-cut jeans", "Volume in lower half"]
    elif hips > chest * 1.05:
        shape = "Pear"
        recs = ["Structured shoulders", "A-line dresses", "Dark bottoms", "Statement tops"]
    elif waist_to_chest > 0.88 and waist_to_hips > 0.88:
        shape = "Rectangle"
        recs = ["Belted styles", "Peplum tops", "Layering", "Defined waistlines"]
    else:
        shape = "Oval"
        recs = ["Empire-waist dresses", "Vertical stripes", "Monochrome outfits", "Structured outerwear"]
    
    return {
        "shape": shape,
        "recommendations": recs,
        "ratios": {
            "waist_to_chest": round(waist_to_chest, 3),
            "waist_to_hips":  round(waist_to_hips, 3),
            "chest_to_hips":  round(chest_to_hips, 3),
        }
    }


def get_body_analysis(file_bytes: bytes, measurements: dict) -> dict:
    """
    Full pipeline: decode image → analyse proportions →
    combine with user measurements → classify body shape.
    """
    chest = float(measurements.get("chest", 0))
    waist = float(measurements.get("waist", 0))
    hips  = float(measurements.get("hips", 0))
    
    img = decode_image(file_bytes)
    vision_data = analyse_body_proportions(img)
    shape_data  = classify_body_shape(chest, waist, hips)
    
    return {
        "vision_analysis": vision_data,
        "body_shape":      shape_data,
        "measurements":    {
            "chest": chest,
            "waist": waist,
            "hips":  hips,
            "height": float(measurements.get("height", 0)),
            "weight": float(measurements.get("weight", 0)),
        }
    }
