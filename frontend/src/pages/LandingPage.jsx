import "./LandingPage.css";

const STATS = [
  { value: "20+",  label: "Curated Styles" },
  { value: "AI",   label: "Fit Engine" },
  { value: "3D",   label: "Body Model" },
  { value: "IDM",  label: "Try-On Tech" },
];

const FEATURES = [
  {
    step: "01",
    icon: "◈",
    title: "Body Analysis",
    desc: "Upload your photo and enter measurements. Computer vision maps your proportions and body type in real time.",
    pill: "MediaPipe · CV",
    accent: "Upload photo",
  },
  {
    step: "02",
    icon: "◉",
    title: "AI Matching",
    desc: "Hybrid collaborative + content-based filtering surfaces clothing shaped around your body, style, and budget.",
    pill: "Hybrid ML",
    accent: "Smart fit scoring",
  },
  {
    step: "03",
    icon: "◎",
    title: "3D Try-On",
    desc: "See garments on a proportional 3D mannequin and your own photo — powered by IDM-VTON diffusion models.",
    pill: "Three.js · IDM-VTON",
    accent: "AI virtual fitting",
  },
];

export default function LandingPage({ onStart }) {
  return (
    <div className="landing">

      {/* ── Ambient background ────────────────────────────── */}
      <div className="bg-grid"         aria-hidden="true" />
      <div className="bg-orb bg-orb-a" aria-hidden="true" />
      <div className="bg-orb bg-orb-b" aria-hidden="true" />

      {/* ── Nav ───────────────────────────────────────────── */}
      <nav className="nav">
        <div className="nav-logo">Fit<span>AI</span></div>
        <div className="nav-actions">
          <span className="nav-pill">Beta</span>
          <button className="btn-ghost" onClick={onStart}>Get Started</button>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="s-hero">
        <div className="hero-eyebrow fade-up">
          <span className="eyebrow-dot" />
          AI-Powered Fashion · LAMA Retail Collection
        </div>

        <h1 className="hero-title fade-up" style={{ animationDelay: "0.1s" }}>
          Wear what fits<br />
          <em className="shimmer-text">your body</em>
        </h1>

        <p className="hero-body fade-up" style={{ animationDelay: "0.2s" }}>
          Upload your photo, enter your measurements, and let our AI recommend
          clothing that actually fits — then see yourself wearing it before you buy.
        </p>

        <div className="hero-actions fade-up" style={{ animationDelay: "0.28s" }}>
          <button className="btn-hero" onClick={onStart}>
            Start Styling <span className="btn-arrow">→</span>
          </button>
          <span className="hero-caption">No account needed · Completely free</span>
        </div>

        {/* Floating figure card */}
        <div className="hero-figure fade-in" style={{ animationDelay: "0.4s" }}>
          <div className="figure-frame">
            <span className="f-corner f-tl" /><span className="f-corner f-tr" />
            <span className="f-corner f-bl" /><span className="f-corner f-br" />

            <svg viewBox="0 0 200 380" className="mannequin-svg" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="100" cy="40" rx="22" ry="26" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.65"/>
              <rect x="93" y="65" width="14" height="18" rx="4" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.65"/>
              <path d="M65 83 Q58 100 56 130 Q54 160 58 190 L142 190 Q146 160 144 130 Q142 100 135 83 Z" fill="rgba(201,168,76,0.04)" stroke="#C9A84C" strokeWidth="1.2" opacity="0.7"/>
              <path d="M65 83 Q40 80 30 95 Q25 110 32 120" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.55"/>
              <path d="M135 83 Q160 80 170 95 Q175 110 168 120" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.55"/>
              <path d="M32 120 Q28 150 35 180" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.45"/>
              <path d="M168 120 Q172 150 165 180" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.45"/>
              <path d="M58 190 Q50 200 52 220 L148 220 Q150 200 142 190" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.65"/>
              <path d="M52 220 Q48 260 50 310 L90 310 Q95 260 100 230" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.55"/>
              <path d="M148 220 Q152 260 150 310 L110 310 Q105 260 100 230" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.55"/>
              <ellipse cx="70" cy="320" rx="18" ry="8" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.45"/>
              <ellipse cx="130" cy="320" rx="18" ry="8" fill="none" stroke="#C9A84C" strokeWidth="1.2" opacity="0.45"/>
              {/* Annotation lines */}
              <line x1="30" y1="130" x2="12" y2="130" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <line x1="170" y1="130" x2="188" y2="130" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <line x1="12" y1="125" x2="12" y2="135" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <line x1="188" y1="125" x2="188" y2="135" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <text x="100" y="119" textAnchor="middle" fill="#C9A84C" fontSize="7" opacity="0.4" fontFamily="DM Mono">CHEST</text>
              <line x1="40" y1="200" x2="18" y2="200" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <line x1="160" y1="200" x2="182" y2="200" stroke="#C9A84C" strokeWidth="0.5" opacity="0.3"/>
              <text x="100" y="198" textAnchor="middle" fill="#C9A84C" fontSize="7" opacity="0.4" fontFamily="DM Mono">WAIST</text>
              <text x="100" y="222" textAnchor="middle" fill="#C9A84C" fontSize="7" opacity="0.4" fontFamily="DM Mono">HIPS</text>
            </svg>

            <div className="figure-glow" aria-hidden="true" />
          </div>

          {/* Floating tags */}
          <div className="ftag ftag-1">AI Recommendations</div>
          <div className="ftag ftag-2">3D Try-On</div>
          <div className="ftag ftag-3">Body Analysis</div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator" aria-hidden="true">
          <span className="scroll-bar" />
          <span className="scroll-lbl">scroll</span>
        </div>
      </section>

      {/* ── Stats strip ───────────────────────────────────── */}
      <div className="s-stats">
        {STATS.map((s, i) => (
          <div className="stat-cell" key={i}>
            <span className="stat-val">{s.value}</span>
            <span className="stat-lbl">{s.label}</span>
          </div>
        ))}
      </div>

      {/* ── How it works ──────────────────────────────────── */}
      <section className="s-features">
        <div className="feat-header">
          <p className="section-label">How It Works</p>
          <h2 className="feat-title">
            Three steps to your<br /><em>perfect fit</em>
          </h2>
        </div>

        <div className="feat-grid">
          {FEATURES.map((f) => (
            <div className="feat-card" key={f.step}>
              <div className="feat-step">{f.step}</div>
              <span className="feat-icon">{f.icon}</span>
              <h3 className="feat-name">{f.title}</h3>
              <p className="feat-desc">{f.desc}</p>
              <div className="feat-footer">
                <span className="feat-accent">◎ {f.accent}</span>
                <span className="feat-pill">{f.pill}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA banner ────────────────────────────────────── */}
      <section className="s-cta">
        <div className="cta-glow" aria-hidden="true" />
        <div className="cta-content">
          <p className="section-label">Ready?</p>
          <h2 className="cta-headline">
            Find clothes that<br /><em className="shimmer-text">fit you perfectly</em>
          </h2>
          <p className="cta-body">
            No account. No credit card. Just your measurements and a photo.
          </p>
          <button className="btn-hero" onClick={onStart}>
            Begin Styling <span className="btn-arrow">→</span>
          </button>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="s-footer">
        <span className="section-label" style={{ opacity: 0.5 }}>
          FitAI · Final Year Project · Computing
        </span>
        <div className="footer-line" />
      </footer>

    </div>
  );
}
