import { useEffect, useState } from "react";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type BookingStatus,
  type ServiceType
} from "@drivepro/shared";

const HERO_WORKFLOWS: Record<
  ServiceType,
  {
    label: string;
    badge: string;
    steps: Array<{ num: string; title: string; detail: string }>;
  }
> = {
  driver_for_my_car: {
    label: "Driver for My Car",
    badge: "One-Way or Round Trip · Immediate or Scheduled",
    steps: [
      {
        num: "01",
        title: "Enter Pickup & Destination",
        detail: "Choose one-way drop (e.g. Wakad to Pune Airport) or round trip."
      },
      {
        num: "02",
        title: "Upfront Pune Fare Estimate",
        detail: "Calculated transparently from active distance & timing rules."
      },
      {
        num: "03",
        title: "Verified Driver Dispatched",
        detail: "Receive driver name, phone number, and live milestone updates."
      }
    ]
  },
  showroom_delivery: {
    label: "Showroom Delivery",
    badge: "Dealership Pickup · Collection & Delivery Photos",
    steps: [
      {
        num: "01",
        title: "Share Showroom & Vehicle Details",
        detail: "Add showroom address, vehicle make/model, transmission & delivery time."
      },
      {
        num: "02",
        title: "Collection Photos at Dealership",
        detail: "Driver confirms collection and uploads vehicle photos before driving."
      },
      {
        num: "03",
        title: "Doorstep Handover & Notes",
        detail: "Delivery photos & handover notes recorded upon arrival at your address."
      }
    ]
  }
};

const LIFECYCLE_DETAILS: Array<{
  status: BookingStatus;
  actor: string;
  summary: string;
}> = [
  {
    status: "request_submitted",
    actor: "Customer",
    summary: "Customer submits pickup, destination, timing, and reviews the upfront fare estimate."
  },
  {
    status: "driver_assigned",
    actor: "Operations Admin",
    summary: "Admin reviews the request and assigns an approved, online Pune driver."
  },
  {
    status: "driver_accepted",
    actor: "Driver",
    summary: "Driver accepts the assignment; customer receives driver contact details and push alert."
  },
  {
    status: "driver_on_the_way",
    actor: "Driver",
    summary: "Driver is en route to your pickup point or vehicle dealership."
  },
  {
    status: "driver_arrived",
    actor: "Driver",
    summary: "Driver has arrived at the pickup location or showroom."
  },
  {
    status: "vehicle_collected",
    actor: "Driver (Showroom Only)",
    summary: "Driver confirms showroom collection and uploads mandatory collection photos."
  },
  {
    status: "trip_started",
    actor: "Driver",
    summary: "Journey has started in the customer's vehicle."
  },
  {
    status: "trip_completed",
    actor: "Driver",
    summary: "Trip finished or showroom vehicle handed over with delivery photos and notes."
  }
];

const FAQS = [
  {
    q: "Do you provide a cab or taxi with the driver?",
    a: `No. ${BRAND_CONFIG.appName} is strictly a driver-on-demand service. Our verified drivers travel to your location and drive your own personal or newly purchased vehicle.`
  },
  {
    q: "How does New Vehicle Showroom Delivery work?",
    a: "You enter the showroom address, vehicle make/model, and your delivery address. An approved driver coordinates collection at the showroom, captures mandatory photos at both collection and delivery, and records handover notes."
  },
  {
    q: "Are drivers verified before they can accept bookings?",
    a: "Yes. Every driver uploads their driving licence and identity documents during onboarding. Operations manually reviews and approves each driver before they can go online."
  },
  {
    q: "Which mobile platforms are supported?",
    a: `${BRAND_CONFIG.appName} is built for both iOS and Android across the Customer App and Driver App, backed by a unified Pune operations console.`
  }
];

const CORRIDORS = [
  "Wakad",
  "Hinjewadi",
  "Baner",
  "Kothrud",
  "Koregaon Park",
  "Viman Nagar",
  "Kharadi",
  "Pune Airport"
];

export default function App() {
  const [heroService, setHeroService] = useState<ServiceType>("driver_for_my_car");
  const [activeStatus, setActiveStatus] = useState<BookingStatus>("request_submitted");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const currentHero = HERO_WORKFLOWS[heroService];
  const currentLifecycle =
    LIFECYCLE_DETAILS.find((l) => l.status === activeStatus) ?? LIFECYCLE_DETAILS[0]!;

  return (
    <div>
      {/* Sticky Glass Navbar */}
      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-badge">D</span>
            <span>{BRAND_CONFIG.appName}</span>
          </a>

          <nav className="nav-links">
            <a href="#services" className="nav-link">
              Services
            </a>
            <a href="#lifecycle" className="nav-link">
              Lifecycle
            </a>
            <a href="#about" className="nav-link">
              About
            </a>
            <a href="#faq" className="nav-link">
              FAQ
            </a>
          </nav>

          <span className="nav-pill">iOS · Android · Pune</span>
        </div>
      </header>

      {/* Editorial Dark Hero */}
      <section id="top" className="hero-section">
        <div className="hero-grid-bg" />
        <div className="hero-glow" />

        <div className="container hero-layout">
          <div>
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              Pune Driver-on-Demand &amp; Showroom Delivery
            </div>

            <h1 className="hero-title">
              Your car. <span>Our verified drivers.</span> Zero compromise.
            </h1>

            <p className="hero-subtitle">
              {BRAND_CONFIG.appName} sends licence-verified professional drivers directly to your
              doorstep or dealership. No cabs supplied — just safe, accountable driving for your
              personal vehicle across {BRAND_CONFIG.defaultCity}.
            </p>

            <div className="hero-actions">
              <a href="#services" className="btn-emerald">
                Explore Two Services
                <ArrowRightIcon />
              </a>
              <a href="#lifecycle" className="btn-ghost-dark">
                Inspect Trip Lifecycle
              </a>
            </div>
          </div>

          {/* Interactive Service Switcher Card */}
          <div className="console-card">
            <div className="console-tabs">
              <button
                type="button"
                className={`console-tab ${heroService === "driver_for_my_car" ? "active" : ""}`}
                onClick={() => setHeroService("driver_for_my_car")}
              >
                Driver for My Car
              </button>
              <button
                type="button"
                className={`console-tab ${heroService === "showroom_delivery" ? "active" : ""}`}
                onClick={() => setHeroService("showroom_delivery")}
              >
                Showroom Delivery
              </button>
            </div>

            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                color: "#94a3b8",
                marginBottom: 14
              }}
            >
              {currentHero.badge}
            </div>

            <div className="console-step-list">
              {currentHero.steps.map((s) => (
                <div key={s.num} className="console-step">
                  <span className="console-step-num">{s.num}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#ffffff" }}>
                      {s.title}
                    </div>
                    <div style={{ fontSize: 12.5, color: "#94a3b8", marginTop: 3, lineHeight: 1.45 }}>
                      {s.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pune Corridors Marquee */}
      <div className="corridor-strip">
        <div className="marquee-track">
          {[...CORRIDORS, ...CORRIDORS].map((area, idx) => (
            <span key={`${area}-${idx}`} className="marquee-item">
              <span className="marquee-dot" />
              {area}, Pune
            </span>
          ))}
        </div>
      </div>

      {/* Intro / Services Section */}
      <section id="services" className="section-pad">
        <div className="container reveal">
          <div className="section-label">Two Specialized Services</div>
          <h2 className="section-heading">Purpose-built for personal &amp; new vehicles</h2>
          <p className="section-lead">
            Unlike generic ride apps, {BRAND_CONFIG.appName} separates everyday personal driving from
            new-car dealership handovers — each with its own booking fields and driver checklist.
          </p>

          <div className="services-grid">
            <div className="service-card">
              <div
                className="service-icon-box"
                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#059669" }}
              >
                <SteeringIcon />
              </div>
              <h3 style={{ margin: "0 0 10px", fontFamily: "var(--font-display)", fontSize: 22 }}>
                Driver for My Car
              </h3>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--text-muted)" }}>
                Hire a vetted driver for airport drops, office commutes, family travel, or late-night
                returns in the comfort of your own car.
              </p>
              <ul className="service-list">
                <li>
                  <CheckIcon color="#10b981" />
                  <span>One-way or round-trip bookings</span>
                </li>
                <li>
                  <CheckIcon color="#10b981" />
                  <span>Immediate dispatch or scheduled date &amp; time</span>
                </li>
                <li>
                  <CheckIcon color="#10b981" />
                  <span>Upfront distance-based fare estimate</span>
                </li>
                <li>
                  <CheckIcon color="#10b981" />
                  <span>Direct call access to your assigned driver</span>
                </li>
              </ul>
            </div>

            <div className="service-card">
              <div
                className="service-icon-box"
                style={{ background: "rgba(59, 130, 246, 0.12)", color: "#2563eb" }}
              >
                <ShieldCameraIcon />
              </div>
              <h3 style={{ margin: "0 0 10px", fontFamily: "var(--font-display)", fontSize: 22 }}>
                New Vehicle Showroom Delivery
              </h3>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--text-muted)" }}>
                Bought a brand-new car in Pune? A trained driver collects it from the dealership and
                delivers it safely to your address.
              </p>
              <ul className="service-list">
                <li>
                  <CheckIcon color="#3b82f6" />
                  <span>Dedicated showroom name, vehicle make &amp; model fields</span>
                </li>
                <li>
                  <CheckIcon color="#3b82f6" />
                  <span>Mandatory vehicle photos captured at showroom collection</span>
                </li>
                <li>
                  <CheckIcon color="#3b82f6" />
                  <span>Mandatory vehicle photos &amp; handover notes at delivery</span>
                </li>
                <li>
                  <CheckIcon color="#3b82f6" />
                  <span>Full photo &amp; status record visible in your booking history</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Lifecycle Section */}
      <section id="lifecycle" className="section-pad lifecycle-section">
        <div className="container reveal">
          <div className="section-label" style={{ color: "var(--cobalt)" }}>
            Operational Transparency
          </div>
          <h2 className="section-heading">Every milestone tracked end-to-end</h2>
          <p className="section-lead">
            Click any stage below to see how customers, drivers, and Pune operations stay in sync
            from request to handover.
          </p>

          <div className="lifecycle-grid">
            <div className="lifecycle-pills">
              {LIFECYCLE_DETAILS.map((item, idx) => (
                <button
                  key={item.status}
                  type="button"
                  className={`lifecycle-pill-btn ${activeStatus === item.status ? "active" : ""}`}
                  onClick={() => setActiveStatus(item.status)}
                >
                  <span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        opacity: 0.65,
                        marginRight: 10
                      }}
                    >
                      0{idx + 1}
                    </span>
                    {BOOKING_STATUS_LABELS[item.status]}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.7 }}>{item.actor}</span>
                </button>
              ))}
            </div>

            <div className="lifecycle-detail">
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  color: "#6ee7b7",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em"
                }}
              >
                Updated by: {currentLifecycle.actor}
              </div>
              <h3
                style={{
                  margin: "12px 0 12px",
                  fontFamily: "var(--font-display)",
                  fontSize: 28,
                  color: "#ffffff"
                }}
              >
                {BOOKING_STATUS_LABELS[currentLifecycle.status]}
              </h3>
              <p style={{ margin: "0 0 24px", fontSize: 15.5, lineHeight: 1.65, color: "#cbd5e1" }}>
                {currentLifecycle.summary}
              </p>

              <div
                style={{
                  padding: 18,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  fontSize: 13,
                  color: "#94a3b8",
                  lineHeight: 1.55
                }}
              >
                Every transition is validated on the server, recorded in an immutable audit log, and
                triggers instant push notifications to both iOS and Android devices.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="section-pad">
        <div className="container about-grid reveal">
          <div>
            <div className="section-label">About {BRAND_CONFIG.appName}</div>
            <h2 className="section-heading">Built specifically for car owners in Pune</h2>
            <p style={{ margin: "0 0 16px", fontSize: 15.5, lineHeight: 1.7, color: "var(--text-muted)" }}>
              Handing over your personal or brand-new car requires trust, clear accountability, and
              local operational oversight. {BRAND_CONFIG.appName} combines mobile apps for customers
              and drivers with a centralized dispatch and verification console.
            </p>
            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7, color: "var(--text-muted)" }}>
              Drivers are manually reviewed before going online, showroom deliveries include photo
              records at both ends, and fares follow transparent Pune rules set by the operator.
            </p>
          </div>

          <div className="pillar-grid">
            <div className="pillar-card">
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Manual KYC Gate</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--text-muted)" }}>
                Driving licence &amp; ID documents are verified by operations before any driver can
                go online.
              </p>
            </div>
            <div className="pillar-card">
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Photo Accountability</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--text-muted)" }}>
                Showroom deliveries record collection and delivery photos linked directly to the
                booking.
              </p>
            </div>
            <div className="pillar-card">
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>iOS &amp; Android</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--text-muted)" }}>
                Dedicated Customer and Driver mobile applications built for both platforms.
              </p>
            </div>
            <div className="pillar-card">
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Clear Pune Fares</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--text-muted)" }}>
                Upfront estimates calculated before submission with offline Cash or UPI settlement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="section-pad" style={{ paddingTop: 16 }}>
        <div className="container reveal" style={{ maxWidth: 820 }}>
          <div className="section-label">FAQ</div>
          <h2 className="section-heading">Common questions</h2>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 18 }}>
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && <div className="faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 24,
              paddingBottom: 32,
              borderBottom: "1px solid var(--border-dark)"
            }}
          >
            <div>
              <div className="brand-mark">
                <span className="brand-badge">D</span>
                <span>{BRAND_CONFIG.appName}</span>
              </div>
              <p style={{ margin: "10px 0 0", fontSize: 14, color: "#94a3b8", maxWidth: 420 }}>
                {BRAND_CONFIG.tagline} · {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}.
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span className="nav-pill">Customer App (iOS &amp; Android)</span>
              <span className="nav-pill">Driver App (iOS &amp; Android)</span>
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 12,
              fontSize: 13,
              color: "#64748b"
            }}
          >
            <span>
              © {new Date().getFullYear()} {BRAND_CONFIG.appName}. All rights reserved.
            </span>
            <span>Contact: {BRAND_CONFIG.supportEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SteeringIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M3.5 10.5h6M14.5 10.5h6M12 14.5V21" strokeLinecap="round" />
    </svg>
  );
}

function ShieldCameraIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" strokeLinejoin="round" />
      <circle cx="12" cy="11.5" r="2.5" />
    </svg>
  );
}

function CheckIcon({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      style={{ flexShrink: 0, marginTop: 2 }}
    >
      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
