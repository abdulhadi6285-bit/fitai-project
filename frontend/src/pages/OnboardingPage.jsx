import { useRef, useState } from "react";
import "./OnboardingPage.css";

const STYLE_OPTIONS = ["Casual", "Formal", "Streetwear", "Minimalist", "Bohemian", "Athletic", "Business", "Evening"];
const COLOR_OPTIONS = ["Neutrals", "Bold", "Pastels", "Monochrome", "Earth Tones", "Bright"];
const OCCASIONS = ["Everyday", "Work", "Night Out", "Sport", "Travel", "Special Event"];

export default function OnboardingPage({ onComplete }) {
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [measurements, setMeasurements] = useState({
    height: "", weight: "", chest: "", waist: "", hips: "", gender: "unspecified"
  });
  const [prefs, setPrefs] = useState({ styles: [], colors: [], occasions: [], budget: "medium" });
  const fileRef = useRef();

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const togglePref = (key, val) => {
    setPrefs((p) => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter((x) => x !== val) : [...p[key], val],
    }));
  };

  const handleSubmit = () => {
    onComplete({ photo, photoPreview, measurements, preferences: prefs });
  };

  const canNext1 = photo && measurements.height && measurements.chest;
  const canNext2 = prefs.styles.length > 0;

  return (
    <div className="onboarding">
      <nav className="nav">
        <div className="nav-logo">Fit<span>AI</span></div>
        <div className="steps-indicator">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`step-dot ${step === s ? "active" : ""} ${step > s ? "done" : ""}`}>
              <span>{step > s ? "✓" : s}</span>
            </div>
          ))}
        </div>
      </nav>

      <div className="onboarding-body">
        {/* STEP 1: Photo + Measurements */}
        {step === 1 && (
          <div className="step-content fade-up">
            <div className="section-label">Step 1 of 3</div>
            <h2 className="display-title">Your body,<br /><em>measured precisely</em></h2>
            <p className="step-sub">Upload a full-body photo and enter your measurements for accurate AI fitting.</p>

            <div className="step1-grid">
              <div className="upload-zone" onClick={() => fileRef.current.click()}>
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} hidden />
                {photoPreview ? (
                  <div className="photo-preview-wrap">
                    <img src={photoPreview} alt="Your photo" className="photo-preview" />
                    <div className="photo-overlay">
                      <span>Change Photo</span>
                    </div>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <div className="upload-icon">◈</div>
                    <p>Click to upload<br />full-body photo</p>
                    <span>JPG, PNG · Max 10MB</span>
                  </div>
                )}
              </div>

              <div className="measurements-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Gender</label>
                    <select value={measurements.gender} onChange={(e) => setMeasurements({ ...measurements, gender: e.target.value })}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="unspecified">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Height (cm)</label>
                    <input type="number" placeholder="e.g. 175" value={measurements.height}
                      onChange={(e) => setMeasurements({ ...measurements, height: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input type="number" placeholder="e.g. 70" value={measurements.weight}
                      onChange={(e) => setMeasurements({ ...measurements, weight: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Chest (cm)</label>
                    <input type="number" placeholder="e.g. 95" value={measurements.chest}
                      onChange={(e) => setMeasurements({ ...measurements, chest: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Waist (cm)</label>
                    <input type="number" placeholder="e.g. 80" value={measurements.waist}
                      onChange={(e) => setMeasurements({ ...measurements, waist: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Hips (cm)</label>
                    <input type="number" placeholder="e.g. 98" value={measurements.hips}
                      onChange={(e) => setMeasurements({ ...measurements, hips: e.target.value })} />
                  </div>
                </div>
                <div className="measurement-tip">
                  <span>◎</span> Measurements in centimetres give the most accurate size recommendations
                </div>
              </div>
            </div>

            <div className="step-nav">
              <button className="btn-primary" onClick={() => setStep(2)} disabled={!canNext1}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Style Preferences */}
        {step === 2 && (
          <div className="step-content fade-up">
            <div className="section-label">Step 2 of 3</div>
            <h2 className="display-title">Define your<br /><em>aesthetic</em></h2>
            <p className="step-sub">Select the styles that resonate with you — our AI will filter the catalog accordingly.</p>

            <div className="pref-section">
              <label>Style Direction</label>
              <div className="tag-cloud">
                {STYLE_OPTIONS.map((s) => (
                  <span key={s} className={`tag ${prefs.styles.includes(s) ? "active" : ""}`}
                    onClick={() => togglePref("styles", s)}>{s}</span>
                ))}
              </div>
            </div>

            <div className="pref-section">
              <label>Colour Palette</label>
              <div className="tag-cloud">
                {COLOR_OPTIONS.map((c) => (
                  <span key={c} className={`tag ${prefs.colors.includes(c) ? "active" : ""}`}
                    onClick={() => togglePref("colors", c)}>{c}</span>
                ))}
              </div>
            </div>

            <div className="pref-section">
              <label>Occasions</label>
              <div className="tag-cloud">
                {OCCASIONS.map((o) => (
                  <span key={o} className={`tag ${prefs.occasions.includes(o) ? "active" : ""}`}
                    onClick={() => togglePref("occasions", o)}>{o}</span>
                ))}
              </div>
            </div>

            <div className="pref-section">
              <label>Budget Range</label>
              <div className="budget-options">
                {[["budget", "Under Rs.5,000"], ["medium", "Rs.5,000–15,000"], ["premium", "Rs.15,000–30,000"], ["luxury", "Rs.30,000+"]].map(([val, lbl]) => (
                  <button key={val} className={`budget-btn ${prefs.budget === val ? "active" : ""}`}
                    onClick={() => setPrefs({ ...prefs, budget: val })}>{lbl}</button>
                ))}
              </div>
            </div>

            <div className="step-nav">
              <button className="btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn-primary" onClick={() => setStep(3)} disabled={!canNext2}>Continue →</button>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {step === 3 && (
          <div className="step-content fade-up">
            <div className="section-label">Step 3 of 3</div>
            <h2 className="display-title">Ready to<br /><em>find your fit</em></h2>
            <p className="step-sub">Review your profile and let the AI build your personalised recommendations.</p>

            <div className="review-grid">
              <div className="review-card card">
                <div className="section-label">Body Profile</div>
                <div className="review-items">
                  {[
                    ["Height", measurements.height ? `${measurements.height} cm` : "—"],
                    ["Weight", measurements.weight ? `${measurements.weight} kg` : "—"],
                    ["Chest", measurements.chest ? `${measurements.chest} cm` : "—"],
                    ["Waist", measurements.waist ? `${measurements.waist} cm` : "—"],
                    ["Hips", measurements.hips ? `${measurements.hips} cm` : "—"],
                    ["Gender", measurements.gender],
                  ].map(([k, v]) => (
                    <div key={k} className="review-item">
                      <span>{k}</span><span>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="review-card card">
                <div className="section-label">Style Profile</div>
                <div className="review-items">
                  <div className="review-item"><span>Styles</span><span>{prefs.styles.join(", ") || "—"}</span></div>
                  <div className="review-item"><span>Colours</span><span>{prefs.colors.join(", ") || "—"}</span></div>
                  <div className="review-item"><span>Occasions</span><span>{prefs.occasions.join(", ") || "—"}</span></div>
                  <div className="review-item"><span>Budget</span><span>{prefs.budget}</span></div>
                </div>
              </div>

              {photoPreview && (
                <div className="review-photo card">
                  <div className="section-label">Uploaded Photo</div>
                  <img src={photoPreview} alt="Profile" className="review-photo-img" />
                </div>
              )}
            </div>

            <div className="step-nav">
              <button className="btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn-primary" onClick={handleSubmit}>
                Generate Recommendations ✦
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
