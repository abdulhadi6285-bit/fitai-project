import { useState, useEffect } from "react";
import Mannequin3D from "../components/Mannequin3D";
import "./TryOnPage.css";

const CLOTHING_COLORS = {
  "White": "#E8E2D9", "Beige": "#D4C5A9", "Navy": "#1B2A4A",
  "Black": "#2A2A2A", "Sand": "#C8B89A", "Charcoal": "#3A3A3A",
  "Cream": "#F0EDE6", "Champagne": "#D4B896", "Olive": "#6B7A5E",
  "Camel": "#C8965A", "Indigo": "#2C4070", "Ivory": "#EEE8DE",
  "Pink": "#E8A0A0", "Maroon": "#6B1A1A", "Grey": "#888888",
  "Brown": "#6B4226", "Coffee": "#6F4E37",
};

export default function TryOnPage({ userData, item, onBack, onGoHome }) {
  // Pre-warm the HF space the moment this page loads
  useEffect(() => {
    fetch("/api/tryon/warmup", { method: "POST" }).catch(() => {});
  }, []);

  const [adjustedMeasurements, setAdjustedMeasurements] = useState({ ...userData?.measurements });
  const [selectedSize, setSelectedSize] = useState(item?.sizes?.[1] || "M");
  const [activePanel, setActivePanel] = useState("tryon");
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiStatus, setAiStatus] = useState("");

  const runAiTryOn = async () => {
    if (!userData?.photoPreview || !item?.img) return;
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    setAiStatus("Connecting to AI service…");

    // Update status message over time to reflect cold-start wait
    const statusTimer1 = setTimeout(() => setAiStatus("AI model is waking up — this takes 1–2 min on first run…"), 15000);
    const statusTimer2 = setTimeout(() => setAiStatus("Still loading — almost there, hang tight…"), 60000);
    const statusTimer3 = setTimeout(() => setAiStatus("Processing your outfit — nearly done…"), 120000);

    try {
      const blob = await fetch(userData.photoPreview).then((r) => r.blob());
      const base64 = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result);
        reader.onerror = rej;
        reader.readAsDataURL(blob);
      });

      const resp = await fetch("/api/tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photo: base64,
          garment_url: item.img,
          garment_desc: `${item.name} ${item.style} ${item.color}`,
        }),
      });
      const data = await resp.json();
      if (data.success) {
        setAiResult(data.image);
      } else {
        setAiError(data.error || "AI try-on failed. Please try again.");
      }
    } catch (err) {
      setAiError("Could not reach the AI service. Is the backend running?");
    } finally {
      clearTimeout(statusTimer1);
      clearTimeout(statusTimer2);
      clearTimeout(statusTimer3);
      setAiLoading(false);
      setAiStatus("");
    }
  };

  // Download the AI try-on result image
  const downloadResult = () => {
    if (!aiResult) return;
    const a = document.createElement("a");
    a.href = aiResult;
    const itemSlug = item?.name?.toLowerCase().replace(/\s+/g, "-") || "tryon";
    a.download = `fitai-${itemSlug}-tryon.jpg`;
    a.click();
  };

  const clothingColor = CLOTHING_COLORS[item?.color] || "#C9A84C";
  const updateM = (key, val) => setAdjustedMeasurements((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="tryon-page">
      <nav className="nav">
        {/* Clicking the logo goes back to home */}
        <div className="nav-logo" style={{ cursor: "pointer" }} onClick={onGoHome}>
          Fit<span>AI</span>
        </div>
        <div className="nav-actions">
          <button className={`tab-btn ${activePanel === "tryon" ? "active" : ""}`} onClick={() => setActivePanel("tryon")}>Try-On</button>
          <button className={`tab-btn ${activePanel === "details" ? "active" : ""}`} onClick={() => setActivePanel("details")}>Item Details</button>
          <button className="btn-ghost" onClick={onBack}>← Back to Catalog</button>
        </div>
      </nav>

      <div className="tryon-body">
        {/* SIDEBAR */}
        <div className="tryon-sidebar">
          <div className="item-info card">
            <div className="item-image-mini-real">
              {item?.img && <img src={item.img} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <div className="item-brand">{item?.brand}</div>
            <div className="item-name-lg">{item?.name}</div>
            <div className="item-price-lg">PKR {item?.price?.toLocaleString()}</div>
            <div className="fit-score-row">
              <span className="section-label">AI Fit Score</span>
              <span className="fit-score-val">{item?.fit_score}%</span>
            </div>
            <div className="fit-bar"><div className="fit-fill" style={{ width: `${item?.fit_score}%` }}></div></div>
          </div>

          <div className="size-section card">
            <div className="section-label">Select Size</div>
            <div className="size-grid">
              {item?.sizes?.map((s) => (
                <button key={s} className={`size-btn ${selectedSize === s ? "active" : ""}`} onClick={() => setSelectedSize(s)}>
                  {s.charAt(0)}
                </button>
              ))}
            </div>
            <div className="size-recommendation">
              <span>◎</span> Based on your measurements, we recommend <strong>{item?.sizes?.[1] || "M"}</strong>
            </div>
          </div>

          <div className="adjust-section card">
            <div className="section-label">Adjust Body Model</div>
            <p className="adjust-hint">Drag sliders to fine-tune the 3D mannequin</p>
            {[
              { key: "height", label: "Height (cm)", min: 150, max: 210 },
              { key: "chest",  label: "Chest (cm)",  min: 70,  max: 130 },
              { key: "waist",  label: "Waist (cm)",  min: 55,  max: 120 },
              { key: "hips",   label: "Hips (cm)",   min: 75,  max: 135 },
            ].map(({ key, label, min, max }) => (
              <div key={key} className="slider-row">
                <div className="slider-labels">
                  <label>{label}</label>
                  <span className="slider-val">{adjustedMeasurements[key] || Math.round((min + max) / 2)}</span>
                </div>
                <input type="range" min={min} max={max}
                  value={adjustedMeasurements[key] || Math.round((min + max) / 2)}
                  onChange={(e) => updateM(key, e.target.value)}
                  className="measurement-slider" />
              </div>
            ))}
          </div>
        </div>

        {/* MAIN VIEW */}
        <div className="tryon-views">
          <div className="views-header">
            <span className="section-label">Virtual Try-On — Side by Side</span>
            <span className="drag-hint">◎ Drag to rotate 3D model</span>
          </div>

          <div className="side-by-side">
            {/* User Photo */}
            <div className="view-panel">
              <div className="view-label">
                Your Photo
                {userData?.photoPreview && (
                  <button
                    className="ai-tryon-btn"
                    onClick={runAiTryOn}
                    disabled={aiLoading}
                    title="Use AI to realistically place the garment on your photo"
                  >
                    {aiLoading ? "◎ AI Processing…" : "✦ Try On with AI"}
                  </button>
                )}
              </div>
              <div className="photo-view">
                {userData?.photoPreview ? (
                  <div className="user-photo-wrap">
                    {aiResult ? (
                      /* ── AI result view ── */
                      <>
                        <img src={aiResult} alt="AI Try-On Result" className="user-photo" />
                        <div className="ai-result-actions">
                          <button className="ai-download-btn" onClick={downloadResult}>
                            ↓ Download Photo
                          </button>
                          <button className="ai-reset-btn" onClick={() => { setAiResult(null); setAiError(null); }}>
                            ↩ Reset
                          </button>
                        </div>
                      </>
                    ) : (
                      /* ── Original photo + canvas overlay ── */
                      <>
                        <img src={userData.photoPreview} alt="You" className="user-photo" />
                        {aiLoading && (
                          <div className="ai-loading-overlay">
                            <div className="ai-spinner">◎</div>
                            <p>AI is fitting your outfit…</p>
                            <span>{aiStatus || "Connecting to Hugging Face…"}</span>
                          </div>
                        )}
                        {aiError && (
                          <div className="ai-error-overlay">
                            <p>⚠ {aiError}</p>
                            <button className="ai-retry-btn" onClick={runAiTryOn}>↺ Retry</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="no-photo">
                    <div style={{ fontSize: 48, marginBottom: 12 }}>◈</div>
                    <p>No photo uploaded</p>
                    <span>Go back to upload a photo</span>
                  </div>
                )}
              </div>
            </div>

            {/* 3D Mannequin */}
            <div className="view-panel">
              <div className="view-label">3D Body Model</div>
              <div className="mannequin-view">
                <Mannequin3D
                  key={JSON.stringify(adjustedMeasurements) + selectedSize}
                  measurements={adjustedMeasurements}
                  clothingColor={clothingColor}
                  selectedSize={selectedSize}
                />
                <div className="mannequin-legend">
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: clothingColor }}></span>
                    {item?.color} · {item?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis */}
          <div className="analysis-row">
            {[
              { label: "Body Type",        value: getBodyType(adjustedMeasurements), icon: "◈" },
              { label: "Recommended Size", value: selectedSize,                      icon: "◉" },
              { label: "Fit Confidence",   value: `${item?.fit_score}%`,             icon: "◎" },
              { label: "Style",            value: item?.style,                       icon: "✦" },
            ].map((a) => (
              <div key={a.label} className="analysis-card card">
                <span className="analysis-icon">{a.icon}</span>
                <span className="analysis-label">{a.label}</span>
                <strong className="analysis-val">{a.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getBodyType(m) {
  const chest = parseFloat(m?.chest) || 90;
  const waist = parseFloat(m?.waist) || 75;
  const hips  = parseFloat(m?.hips)  || 95;
  const ratio = waist / Math.max(chest, hips);
  if (ratio < 0.75)    return "Hourglass";
  if (chest > hips + 5) return "Inverted Triangle";
  if (hips > chest + 5) return "Pear";
  if (ratio > 0.88)    return "Rectangle";
  return "Oval";
}
