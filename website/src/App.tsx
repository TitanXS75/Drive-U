import { useState } from "react";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type BookingStatus
} from "@drivepro/shared";

const LIFECYCLE_DETAILS: Array<{
  status: BookingStatus;
  actor: string;
  summary: string;
}> = [
  {
    status: "request_submitted",
    actor: "Customer",
    summary:
      "Customer submits pickup, destination, timing, and reviews the upfront Pune fare estimate."
  },
  {
    status: "driver_assigned",
    actor: "Operations Admin",
    summary:
      "Operations reviews the request and assigns a licence-verified, online Pune driver."
  },
  {
    status: "driver_accepted",
    actor: "Driver",
    summary:
      "Driver accepts the assignment; customer receives driver contact details and status alert."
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
    summary:
      "Driver confirms showroom collection and uploads mandatory collection photos."
  },
  {
    status: "trip_started",
    actor: "Driver",
    summary: "Journey has started in the customer's vehicle."
  },
  {
    status: "trip_completed",
    actor: "Driver",
    summary:
      "Trip finished or showroom vehicle handed over with delivery photos and notes."
  }
];

const APP_SHOWCASE = {
  client: {
    id: "client",
    name: `${BRAND_CONFIG.appName} Customer App`,
    bundleId: BRAND_CONFIG.bundleIds.clientIos,
    platforms: "iOS & Android",
    image: "/images/driver-cockpit.jpg",
    imageAlt: "Driver hands on steering wheel during a smooth Pune drive",
    summary:
      "Book a verified driver for your own car or schedule a new-car dealership delivery with transparent Pune fare rules and live status tracking.",
    sections: [
      {
        title: "Login & OTP Verification",
        detail: "Mobile OTP sign-in with persistent session and profile sync."
      },
      {
        title: "Home & Service Selector",
        detail:
          "Cleanly separated flows for Driver for My Car and Showroom Delivery."
      },
      {
        title: "Bookings & Live Milestones",
        detail:
          "Track every stage from Request Submitted through Trip Completed."
      },
      {
        title: "Profile & Operations Support",
        detail: "Manage account details and call Pune dispatch directly."
      }
    ]
  },
  driver: {
    id: "driver",
    name: `${BRAND_CONFIG.appName} Driver App`,
    bundleId: BRAND_CONFIG.bundleIds.driverIos,
    platforms: "iOS & Android",
    image: "/images/showroom-handover.jpg",
    imageAlt: "New car ready in a bright dealership delivery bay",
    summary:
      "Built for vetted Pune drivers to complete KYC onboarding, manage online availability, and execute assignments with photo-verified handovers.",
    sections: [
      {
        title: "Login & KYC Approval Gate",
        detail:
          "Driving licence & ID approval status checked before going online."
      },
      {
        title: "Driver Home & Dispatch Queue",
        detail: "Toggle online availability and open assigned Pune trips."
      },
      {
        title: "Active Job Checklist",
        detail:
          "Validated status transitions plus collection & delivery photo rules."
      },
      {
        title: "Earnings & Settlement",
        detail: "Review completed trips and Cash or UPI settlement records."
      }
    ]
  }
} as const;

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
  const [activeStatus, setActiveStatus] =
    useState<BookingStatus>("request_submitted");
  const [activeApp, setActiveApp] = useState<"client" | "driver">("client");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentApp = APP_SHOWCASE[activeApp];
  const currentLifecycle =
    LIFECYCLE_DETAILS.find((l) => l.status === activeStatus) ??
    LIFECYCLE_DETAILS[0]!;

  return (
    <div className="site-wrap">
      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-badge">D</span>
            <span>{BRAND_CONFIG.appName}</span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <a href="#services" className="nav-link">
              Services
            </a>
            <a href="#apps" className="nav-link">
              Apps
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

          <span className="nav-city">
            {BRAND_CONFIG.defaultCity} · iOS &amp; Android
          </span>
        </div>
      </header>

      <main>
        <section id="top" className="hero-section">
          <div className="container hero-layout">
            <div>
              <h1 className="hero-title">Your car. Our verified drivers.</h1>

              <p className="hero-subtitle">
                Licence-verified drivers sent to your doorstep or Pune
                dealership for your car.
              </p>

              <div className="hero-actions">
                <a href="#apps" className="btn btn--primary">
                  Explore Mobile Apps
                  <ArrowRightIcon />
                </a>
                <a href="#services" className="btn btn--secondary">
                  Our Two Services
                </a>
              </div>
            </div>

            <div className="hero-stage">
              <div className="hero-photo-frame">
                <img
                  src="/images/hero-chauffeur.jpg"
                  alt="Uniformed DrivePro driver standing beside a dark sedan at a Pune residential entrance"
                  className="hero-photo"
                />
                <div className="hero-photo-caption">
                  <span>Manual KYC verified · Doorstep pickup</span>
                  <span>{BRAND_CONFIG.defaultCity}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="corridor-strip" aria-label="Pune service corridors">
          <div className="marquee-track">
            {[...CORRIDORS, ...CORRIDORS].map((area, idx) => (
              <span key={`${area}-${idx}`} className="marquee-item">
                {area}, {BRAND_CONFIG.defaultCity}
              </span>
            ))}
          </div>
        </div>

        <section id="services" className="section-pad">
          <div className="container">
            <h2 className="section-heading">
              Purpose-built for personal and new vehicles
            </h2>
            <p className="section-lead">
              {BRAND_CONFIG.appName} separates everyday personal driving from
              new-car dealership handovers, with separate booking fields and
              driver checklists.
            </p>

            <div className="services-grid">
              <article className="service-card">
                <img
                  src="/images/driver-cockpit.jpg"
                  alt="Driver hands on leather steering wheel driving along a tree-lined Pune expressway"
                  className="service-photo"
                />
                <div className="service-body">
                  <h3 className="service-title">Driver for My Car</h3>
                  <p className="service-copy">
                    Hire a vetted driver for airport drops, office commutes,
                    family travel, or late-night returns in your own car.
                  </p>
                  <ul className="service-list">
                    <li>
                      <CheckIcon />
                      <span>One-way or round-trip bookings</span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>Immediate dispatch or scheduled date and time</span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>Upfront distance-based Pune fare estimate</span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>Direct call access to your assigned driver</span>
                    </li>
                  </ul>
                </div>
              </article>

              <article className="service-card">
                <img
                  src="/images/showroom-handover.jpg"
                  alt="New SUV parked inside a bright dealership delivery bay ready for handover"
                  className="service-photo"
                />
                <div className="service-body">
                  <h3 className="service-title">
                    New Vehicle Showroom Delivery
                  </h3>
                  <p className="service-copy">
                    Bought a brand-new car in Pune? A trained driver collects it
                    from the dealership and delivers it safely to your address.
                  </p>
                  <ul className="service-list">
                    <li>
                      <CheckIcon />
                      <span>
                        Dedicated showroom, vehicle make, and model fields
                      </span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>
                        Mandatory vehicle photos captured at showroom collection
                      </span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>
                        Mandatory photos and handover notes recorded at delivery
                      </span>
                    </li>
                    <li>
                      <CheckIcon />
                      <span>Full photo and status record in booking history</span>
                    </li>
                  </ul>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="apps" className="section-pad apps-section">
          <div className="container">
            <div className="apps-header-row">
              <div>
                <h2 className="section-heading">
                  Two dedicated apps for iOS and Android
                </h2>
                <p className="section-lead">
                  Customers book and track every milestone in the Customer App;
                  vetted drivers manage KYC, availability, and handovers in the
                  Driver App.
                </p>
              </div>

              <div
                className="apps-switcher"
                role="tablist"
                aria-label="Select mobile app"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeApp === "client"}
                  className={`apps-switch-btn ${activeApp === "client" ? "active" : ""}`}
                  onClick={() => setActiveApp("client")}
                >
                  Customer App
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeApp === "driver"}
                  className={`apps-switch-btn ${activeApp === "driver" ? "active" : ""}`}
                  onClick={() => setActiveApp("driver")}
                >
                  Driver App
                </button>
              </div>
            </div>

            <div className="apps-showcase-grid">
              <div className="apps-info-panel">
                <div className="apps-meta-row">
                  <span className="apps-meta-tag">{currentApp.platforms}</span>
                  <span className="apps-meta-id">{currentApp.bundleId}</span>
                </div>
                <h3 className="apps-panel-title">{currentApp.name}</h3>
                <p className="apps-panel-copy">{currentApp.summary}</p>

                <div className="apps-sections-grid">
                  {currentApp.sections.map((sec) => (
                    <div key={sec.title} className="apps-section-card">
                      <div className="apps-section-title">{sec.title}</div>
                      <div className="apps-section-detail">{sec.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              <figure className="apps-preview-figure">
                <img
                  src={currentApp.image}
                  alt={currentApp.imageAlt}
                  className="apps-preview-photo"
                />
                <figcaption className="apps-preview-body">
                  <div className="apps-preview-head">
                    <span>{BRAND_CONFIG.defaultCity}</span>
                    <span>
                      {currentApp.id === "client" ? "Customer App" : "Driver App"}
                    </span>
                  </div>
                  <div className="apps-preview-list">
                    {currentApp.sections.map((sec) => (
                      <div key={sec.title} className="apps-preview-item">
                        <span className="apps-preview-item-title">
                          {sec.title}
                        </span>
                        <span className="apps-preview-item-sub">
                          {sec.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="lifecycle" className="section-pad band--ink">
          <div className="container">
            <h2 className="section-heading">
              Every milestone tracked end-to-end
            </h2>
            <p className="section-lead">
              Select any stage to see how customers, drivers, and Pune
              operations stay in sync from request to handover.
            </p>

            <div className="lifecycle-grid">
              <div className="lifecycle-pills">
                {LIFECYCLE_DETAILS.map((item) => (
                  <button
                    key={item.status}
                    type="button"
                    className={`lifecycle-pill-btn ${activeStatus === item.status ? "active" : ""}`}
                    onClick={() => setActiveStatus(item.status)}
                  >
                    <span>{BOOKING_STATUS_LABELS[item.status]}</span>
                    <span style={{ fontSize: 12.5, opacity: 0.8 }}>
                      {item.actor}
                    </span>
                  </button>
                ))}
              </div>

              <div className="lifecycle-detail">
                <h3 className="lifecycle-title">
                  {BOOKING_STATUS_LABELS[currentLifecycle.status]}
                </h3>
                <p className="lifecycle-summary">{currentLifecycle.summary}</p>
                <div className="lifecycle-note">
                  <div className="lifecycle-actor-meta">
                    Updated by: {currentLifecycle.actor}
                  </div>
                  Every transition is validated on the server, recorded in an
                  immutable audit log, and triggers push updates to both iOS and
                  Android devices.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section-pad">
          <div className="container about-grid">
            <div>
              <h2 className="section-heading">
                Built specifically for car owners in Pune
              </h2>
              <p className="section-lead">
                Handing over your personal or brand-new car requires trust,
                clear accountability, and local operational oversight.{" "}
                {BRAND_CONFIG.appName} combines Customer and Driver mobile apps
                with a centralized verification and dispatch console.
              </p>
            </div>

            <div className="pillar-grid">
              <div className="pillar-card">
                <div className="pillar-title">Manual KYC Gate</div>
                <p className="pillar-copy">
                  Driving licence and ID documents are verified by operations
                  before any driver can go online.
                </p>
              </div>
              <div className="pillar-card">
                <div className="pillar-title">Photo Accountability</div>
                <p className="pillar-copy">
                  Showroom deliveries record collection and delivery photos
                  linked directly to the booking.
                </p>
              </div>
              <div className="pillar-card">
                <div className="pillar-title">iOS and Android</div>
                <p className="pillar-copy">
                  Dedicated Customer and Driver mobile applications built for
                  both platforms.
                </p>
              </div>
              <div className="pillar-card">
                <div className="pillar-title">Clear Pune Fares</div>
                <p className="pillar-copy">
                  Upfront estimates calculated before submission with offline
                  Cash or UPI settlement.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="section-pad" style={{ paddingTop: 0 }}>
          <div className="container" style={{ maxWidth: 820 }}>
            <h2 className="section-heading">Common questions</h2>

            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && <div className="faq-body">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-statement">
            Verified drivers for your car, across {BRAND_CONFIG.defaultCity}.
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 15,
              color: "color-mix(in oklab, var(--color-paper) 75%, transparent)"
            }}
          >
            {BRAND_CONFIG.tagline} · {BRAND_CONFIG.defaultCity},{" "}
            {BRAND_CONFIG.defaultState}.
          </p>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {BRAND_CONFIG.appName}. All rights
              reserved.
            </span>
            <span>Support: {BRAND_CONFIG.supportEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      <path
        d="M5 12h14M13 5l7 7-7 7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-accent)"
      strokeWidth="2.4"
      style={{ flexShrink: 0, marginTop: 2 }}
      aria-hidden="true"
    >
      <path
        d="M20 6L9 17l-5-5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
