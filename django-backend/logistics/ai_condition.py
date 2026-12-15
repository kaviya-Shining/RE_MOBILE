import cv2
import numpy as np


def analyze_phone_condition_opencv(image_bytes: bytes) -> dict:
    """
    Preliminary OpenCV surface analysis for submitted smartphone images.
    Note: Image-based evaluation is strictly preliminary and must be confirmed
    by physical hardware inspection.
    """
    np_buf = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_buf, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Invalid or unreadable image file.")

    resized = cv2.resize(img, (640, 480))
    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(resized, cv2.COLOR_BGR2HSV)

    # 1. Edge density & fracture heuristics (Cracked screen / Visible scratches)
    edges = cv2.Canny(gray, 85, 210)
    edge_ratio = float(np.count_nonzero(edges)) / float(edges.size)
    laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())

    # 2. Dark dead-zone ratio for display bleed / broken LCD/OLED
    dark_mask = hsv[:, :, 2] < 22
    dark_ratio = float(np.count_nonzero(dark_mask)) / float(dark_mask.size)

    cracked_detected = edge_ratio > 0.085
    scratches_detected = 0.045 < edge_ratio <= 0.085 or laplacian_var > 650
    broken_display_detected = dark_ratio > 0.55 and edge_ratio > 0.06
    damaged_body_detected = edge_ratio > 0.11

    score = 92
    if cracked_detected:
        score -= 26
    if broken_display_detected:
        score -= 25
    if scratches_detected:
        score -= 10
    if damaged_body_detected:
        score -= 12
    score = max(15, min(98, score))

    if score >= 85:
        grade = "Excellent"
        action = "Direct Resale / Refurbish"
    elif score >= 68:
        grade = "Good"
        action = "Minor Repair & Refurbish"
    elif score >= 45:
        grade = "Fair"
        action = "Component Recovery"
    else:
        grade = "Poor"
        action = "Responsible Material Recycling"

    findings = [
        {
            "category": "Cracked screen",
            "detected": cracked_detected,
            "severity": "Moderate" if cracked_detected else "None",
            "description": (
                f"High linear edge density ({edge_ratio:.3f}) suggests glass fracture lines."
                if cracked_detected
                else "No strong fracture lines detected across primary surface."
            ),
        },
        {
            "category": "Broken display",
            "detected": broken_display_detected,
            "severity": "Severe" if broken_display_detected else "None",
            "description": (
                "Large low-luminance clusters suggest possible panel blackout or bleed."
                if broken_display_detected
                else "No obvious panel blackout clusters observed."
            ),
        },
        {
            "category": "Visible scratches",
            "detected": scratches_detected,
            "severity": "Minor" if scratches_detected else "None",
            "description": (
                "Fine high-frequency surface texture indicates light cosmetic scuffing."
                if scratches_detected
                else "Surface texture appears uniform."
            ),
        },
        {
            "category": "Damaged body",
            "detected": damaged_body_detected,
            "severity": "Moderate" if damaged_body_detected else "None",
            "description": (
                "Perimeter contour irregularities detected."
                if damaged_body_detected
                else "Frame perimeter appears structurally consistent."
            ),
        },
        {
            "category": "Missing components",
            "detected": False,
            "severity": "None",
            "description": "Requires physical bench verification for SIM tray and port integrity.",
        },
        {
            "category": "Physical deformation",
            "detected": False,
            "severity": "None",
            "description": "No gross chassis warp inferred from 2D view; verify flatness on bench.",
        },
    ]

    return {
        "preliminary_only": True,
        "disclaimer": (
            "Image-based OpenCV evaluation is a preliminary estimation only. "
            "Final device grade must be confirmed through physical inspection."
        ),
        "condition_grade": grade,
        "condition_score": score,
        "recommended_action": action,
        "detected_damages": findings,
    }
