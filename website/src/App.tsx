import { BRAND_CONFIG, DESIGN_TOKENS } from "@drivepro/shared";

const SERVICES = [
  {
    tag: "Personal Vehicle",
    accent: DESIGN_TOKENS.colors.accent,
    title: "Driver for My Car",
    description:
      "Book a verified professional driver to drive your own vehicle across Pune — one-way or round trip, immediate or scheduled.",
    points: [
      "One-way drops (e.g. home to Pune Airport) or round trips",
      "Immediate dispatch or scheduled date & time",
      "Upfront fare estimate before you confirm",
      "Direct phone call with your assigned driver"
    ]
  },
  {
    tag: "Dealership Handover",
    accent: DESIGN_TOKENS.colors.secondary,
    title: "New Vehicle Showroom Delivery",
    description:
      "Bought a new car and need it safely driven home from the showroom? A vetted driver handles collection and delivery with photo records.",
    points: [
      "Dedicated showroom pickup & customer delivery workflow",
      "Mandatory vehicle photos at showroom collection",
      "Mandatory vehicle photos & handover notes at delivery",
      "Clear status updates from collection to doorstep"
    ]
  }
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Choose Your Service",
    text: "Select Driver for My Car or New Vehicle Showroom Delivery and enter your pickup and destination."
  },
  {
    step: "02",
    title: "Review Upfront Estimate",
    text: "See the estimated Pune fare based on distance, trip type, and timing before submitting."
  },
  {
    step: "03",
    title: "Verified Driver Assigned",
    text: "Operations assigns an approved, available driver. Receive instant push updates and driver contact details."
  },
  {
    step: "04",
    title: "Safe Trip & Handover",
    text: "Track every milestone from Driver on the Way to Completed — with collection and delivery photos for showroom jobs."
  }
];

const PUNE_AREAS = [
  "Wakad",
  "Hinjewadi",
  "Baner",
  "Kothrud",
  "Viman Nagar",
  "Kharadi",
  "Koregaon Park",
  "Pune Airport"
];

export default function App() {
  return (
    <div style={{ minHeight: "100vh", background: DESIGN_TOKENS.colors.background }}>
      {/* Sticky Top Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "rgba(248, 250, 252, 0.9)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}`
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16
          }}
        >
          <a href="#top" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: DESIGN_TOKENS.colors.primary,
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 15
              }}
            >
              D
            </span>
            <span style={{ fontSize: 18, fontWeight: 700, color: DESIGN_TOKENS.colors.primary }}>
              {BRAND_CONFIG.appName}
            </span>
          </a>

          <nav style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
            <a href="#services" className="nav-link">
              Services
            </a>
            <a href="#how-it-works" className="nav-link">
              How It Works
            </a>
            <a href="#about" className="nav-link">
              About
            </a>
            <a href="#platforms" className="nav-link">
              Apps
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "72px 24px 64px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 40,
          alignItems: "center"
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              padding: "6px 12px",
              borderRadius: 999,
              background: "#DCFCE7",
              color: "#166534",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.04em",
              textTransform: "uppercase"
            }}
          >
            Serving {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}
          </span>

          <h1
            style={{
              margin: "18px 0 16px",
              fontSize: "clamp(32px, 5vw, 48px)",
              lineHeight: 1.12,
              fontWeight: 800,
              letterSpacing: "-0.025em",
              color: DESIGN_TOKENS.colors.primary
            }}
          >
            Verified professional drivers for your own car.
          </h1>

          <p
            style={{
              margin: "0 0 28px",
              fontSize: 17,
              lineHeight: 1.65,
              color: DESIGN_TOKENS.colors.textSecondary,
              maxWidth: 540
            }}
          >
            {BRAND_CONFIG.appName} is not a cab service — we do not supply vehicles. Hire a vetted
            driver who comes to you to drive your personal car, or safely deliver your newly
            purchased vehicle from the showroom to your doorstep.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a href="#services" className="btn-primary">
              Explore Services
            </a>
            <a href="#how-it-works" className="btn-outline">
              See How It Works
            </a>
          </div>
        </div>

        <div
          style={{
            background: DESIGN_TOKENS.colors.primary,
            color: "#FFFFFF",
            borderRadius: 20,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            gap: 20
          }}
        >
          <div style={{ fontSize: 12, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Two Dedicated Services · One Platform
          </div>

          <div style={{ borderLeft: `3px solid ${DESIGN_TOKENS.colors.accent}`, paddingLeft: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Driver for My Car</div>
            <div style={{ fontSize: 13, color: "#CBD5E1", marginTop: 4, lineHeight: 1.5 }}>
              Daily commutes, airport drops, late evenings, or round trips in the comfort of your
              own vehicle.
            </div>
          </div>

          <div style={{ borderLeft: `3px solid ${DESIGN_TOKENS.colors.secondary}`, paddingLeft: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>New Vehicle Showroom Delivery</div>
            <div style={{ fontSize: 13, color: "#CBD5E1", marginTop: 4, lineHeight: 1.5 }}>
              Showroom collection and home delivery with mandatory collection &amp; delivery photo
              documentation.
            </div>
          </div>

          <div
            style={{
              marginTop: 4,
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.12)",
              fontSize: 13,
              color: "#94A3B8"
            }}
          >
            Available on iOS &amp; Android · Manual &amp; Automatic vehicle specialists
          </div>
        </div>
      </section>

      {/* Intro / Services Section */}
      <section id="services" style={{ maxWidth: 1120, margin: "0 auto", padding: "56px 24px" }}>
        <div style={{ maxWidth: 620, marginBottom: 32 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DESIGN_TOKENS.colors.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Services
          </div>
          <h2 style={{ margin: "8px 0 10px", fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Built for two distinct driving needs
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: DESIGN_TOKENS.colors.textSecondary }}>
            Every trip type has its own booking form, driver checklist, and status workflow so
            nothing is treated like a generic ride.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24
          }}
        >
          {SERVICES.map((svc) => (
            <div key={svc.title} className="feature-card">
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: svc.accent
                }}
              >
                {svc.tag}
              </span>
              <h3 style={{ margin: "10px 0 10px", fontSize: 22, fontWeight: 700 }}>{svc.title}</h3>
              <p style={{ margin: "0 0 18px", fontSize: 14, lineHeight: 1.6, color: DESIGN_TOKENS.colors.textSecondary }}>
                {svc.description}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8, fontSize: 14, color: DESIGN_TOKENS.colors.textPrimary }}>
                {svc.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        style={{
          background: "#FFFFFF",
          borderTop: `1px solid ${DESIGN_TOKENS.colors.border}`,
          borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}`
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "64px 24px" }}>
          <div style={{ maxWidth: 560, marginBottom: 36 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: DESIGN_TOKENS.colors.secondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Workflow
            </div>
            <h2 style={{ margin: "8px 0 10px", fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
              How {BRAND_CONFIG.appName} works
            </h2>
            <p style={{ margin: 0, fontSize: 15, color: DESIGN_TOKENS.colors.textSecondary }}>
              Simple, transparent booking from request to completion.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20
            }}
          >
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                style={{
                  padding: 22,
                  borderRadius: 14,
                  background: DESIGN_TOKENS.colors.background,
                  border: `1px solid ${DESIGN_TOKENS.colors.border}`
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: DESIGN_TOKENS.colors.accent }}>
                  STEP {item.step}
                </div>
                <h3 style={{ margin: "8px 0 8px", fontSize: 17, fontWeight: 700 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: DESIGN_TOKENS.colors.textSecondary }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Pune Coverage Section */}
      <section id="about" style={{ maxWidth: 1120, margin: "0 auto", padding: "64px 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 32,
            alignItems: "start"
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: DESIGN_TOKENS.colors.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              About {BRAND_CONFIG.appName}
            </div>
            <h2 style={{ margin: "8px 0 14px", fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
              Your car, your comfort — driven by verified professionals.
            </h2>
            <p style={{ margin: "0 0 14px", fontSize: 15, lineHeight: 1.7, color: DESIGN_TOKENS.colors.textSecondary }}>
              Unlike ride-hailing apps where you sit in someone else’s cab, {BRAND_CONFIG.appName}{" "}
              sends an approved, licence-verified driver directly to your location to drive your own
              car.
            </p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: DESIGN_TOKENS.colors.textSecondary }}>
              Every driver goes through document verification before they can accept trips, and
              operations oversees dispatch, fare transparency, and showroom handovers across{" "}
              {BRAND_CONFIG.defaultCity}.
            </p>
          </div>

          <div className="feature-card">
            <h3 style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 700 }}>
              {BRAND_CONFIG.defaultCity} Service Coverage
            </h3>
            <p style={{ margin: "0 0 16px", fontSize: 13.5, color: DESIGN_TOKENS.colors.textSecondary }}>
              Launching across key residential, IT, and dealership corridors in Pune:
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {PUNE_AREAS.map((area) => (
                <span
                  key={area}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 500,
                    background: "#F1F5F9",
                    color: DESIGN_TOKENS.colors.primary,
                    border: `1px solid ${DESIGN_TOKENS.colors.border}`
                  }}
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Platforms / Footer */}
      <footer
        id="platforms"
        style={{
          background: DESIGN_TOKENS.colors.primary,
          color: "#FFFFFF",
          padding: "48px 24px"
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24
          }}
        >
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{BRAND_CONFIG.appName}</div>
            <div style={{ fontSize: 13.5, color: "#94A3B8", marginTop: 6 }}>
              Customer App (iOS &amp; Android) · Driver App (iOS &amp; Android) · {BRAND_CONFIG.defaultCity},{" "}
              {BRAND_CONFIG.defaultState}
            </div>
          </div>
          <div style={{ fontSize: 13, color: "#CBD5E1" }}>
            Support: {BRAND_CONFIG.supportEmail}
          </div>
        </div>
      </footer>
    </div>
  );
}
