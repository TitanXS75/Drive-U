import { useState } from "react";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type BookingStatus
} from "@drivepro/shared";
import {
  Check,
  ShieldCheck,
  Camera,
  Smartphone,
  Wallet,
  ChevronDown,
  PhoneCall,
  MapPin,
  Clock,
  KeyRound,
  UserCheck
} from "lucide-react";
import { SplitText } from "./components/reactbits/SplitText";
import { SpotlightCard } from "./components/reactbits/SpotlightCard";
import { TiltedCard } from "./components/reactbits/TiltedCard";
import { Magnet } from "./components/reactbits/Magnet";
import { AnimatedContent } from "./components/reactbits/AnimatedContent";
import {
  LivePulseBadge,
  SegmentedPillSwitch,
  TactileButton
} from "./components/uiverse/UiverseControls";
import { FareEstimatorCard } from "./components/FareEstimatorCard";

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
    id: "client" as const,
    name: `${BRAND_CONFIG.appName} Customer App`,
    bundleId: BRAND_CONFIG.bundleIds.clientIos,
    platforms: "iOS & Android",
    image: "/images/app-customer-nav.jpg",
    imageAlt:
      "Smartphone mounted on a car dashboard showing live city route navigation",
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
    id: "driver" as const,
    name: `${BRAND_CONFIG.appName} Driver App`,
    bundleId: BRAND_CONFIG.bundleIds.driverIos,
    platforms: "iOS & Android",
    image: "/images/app-driver-route.jpg",
    imageAlt:
      "Driver perspective with mounted smartphone routing along an expressway",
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
};

const OPERATIONAL_GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "Manual KYC Gate",
    copy: "Driving licence and ID documents are manually reviewed by Pune operations before any driver can toggle online."
  },
  {
    icon: Camera,
    title: "Photo Accountability",
    copy: "Showroom deliveries enforce collection and delivery photos linked directly to the booking record."
  },
  {
    icon: Smartphone,
    title: "iOS & Android Parity",
    copy: "Dedicated Customer and Driver native apps with real-time push alerts and direct phone calling."
  },
  {
    icon: Wallet,
    title: "Upfront Pune Fares",
    copy: "Distance-based fare estimates calculated before submission with offline Cash or UPI settlement."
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
  const [activeStatus, setActiveStatus] =
    useState<BookingStatus>("request_submitted");
  const [activeApp, setActiveApp] = useState<"client" | "driver">("client");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentApp = APP_SHOWCASE[activeApp];
  const currentLifecycleIdx = LIFECYCLE_DETAILS.findIndex(
    (l) => l.status === activeStatus
  );
  const currentLifecycle =
    LIFECYCLE_DETAILS[currentLifecycleIdx >= 0 ? currentLifecycleIdx : 0]!;

  return (
    <div className="site-wrap">
      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-badge" aria-hidden="true">
              D
            </span>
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
              Operations
            </a>
            <a href="#faq" className="nav-link">
              FAQ
            </a>
          </nav>

          <LivePulseBadge
            label={`${BRAND_CONFIG.defaultCity} · iOS & Android`}
          />
        </div>
      </header>

      <main>
        {/* Full-bleed dark editorial hero with distinct evening drive photo + interactive Pune fare preview */}
        <section id="top" className="hero-editorial">
          <div className="hero-bg-media" aria-hidden="true">
            <img
              src="/images/hero-evening-drive.jpg"
              alt=""
              className="hero-bg-img"
            />
            <div className="hero-bg-scrim" />
          </div>

          <div className="container hero-editorial-grid">
            <div className="hero-copy-col">
              <SplitText
                as="h1"
                text="Your car. Our verified drivers."
                className="hero-display-title"
              />

              <p className="hero-lead-copy">
                Licence-verified drivers dispatched to your doorstep or{" "}
                {BRAND_CONFIG.defaultCity} dealership—built exclusively to drive
                your personal or brand-new car.
              </p>

              <div className="hero-cta-row">
                <Magnet>
                  <TactileButton href="#apps" variant="primary">
                    Explore Mobile Apps
                  </TactileButton>
                </Magnet>
                <TactileButton href="#services" variant="dark">
                  Two Distinct Services
                </TactileButton>
              </div>

              <div className="hero-fact-strip">
                <div className="hero-fact">
                  <UserCheck size={16} strokeWidth={2} />
                  <span>Manual KYC approval</span>
                </div>
                <div className="hero-fact">
                  <MapPin size={16} strokeWidth={2} />
                  <span>{BRAND_CONFIG.defaultCity} corridors</span>
                </div>
                <div className="hero-fact">
                  <PhoneCall size={16} strokeWidth={2} />
                  <span>Direct driver call</span>
                </div>
              </div>
            </div>

            <div className="hero-estimator-col">
              <FareEstimatorCard />
            </div>
          </div>
        </section>

        {/* Corridor Marquee */}
        <div className="corridor-strip" aria-label="Pune service corridors">
          <div className="marquee-track">
            {[...CORRIDORS, ...CORRIDORS, ...CORRIDORS].map((area, idx) => (
              <span key={`${area}-${idx}`} className="marquee-item">
                <span className="marquee-dot" aria-hidden="true" />
                {area}, {BRAND_CONFIG.defaultCity}
              </span>
            ))}
          </div>
        </div>

        {/* Asymmetric Editorial Services Showcase — 2 distinct photos, never repeated */}
        <section id="services" className="section-pad">
          <div className="container">
            <AnimatedContent>
              <div className="section-intro-split">
                <h2 className="section-heading">
                  Purpose-built for personal and new vehicles
                </h2>
                <p className="section-lead">
                  {BRAND_CONFIG.appName} keeps everyday personal driving and
                  new-car dealership handovers cleanly separated—each with its
                  own booking fields, fare rules, and driver checklists.
                </p>
              </div>
            </AnimatedContent>

            <div className="editorial-services-stack">
              <AnimatedContent>
                <article className="editorial-service-row">
                  <TiltedCard className="editorial-media-col">
                    <div className="editorial-photo-frame">
                      <img
                        src="/images/service-personal-cockpit.jpg"
                        alt="Luxury car steering wheel and leather cockpit ready for a personal driver"
                        className="editorial-photo"
                      />
                      <div className="photo-tag-bar">
                        <span>Personal Vehicle</span>
                        <span>One-way &amp; Round-trip</span>
                      </div>
                    </div>
                  </TiltedCard>

                  <SpotlightCard className="editorial-detail-col">
                    <div className="service-icon-badge">
                      <Clock size={20} strokeWidth={2} />
                    </div>
                    <h3 className="service-title">Driver for My Car</h3>
                    <p className="service-copy">
                      Hire a vetted driver for airport drops, office commutes,
                      family travel, or late-night returns in your own vehicle.
                    </p>
                    <ul className="service-list">
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>One-way or round-trip bookings</span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>Immediate dispatch or scheduled date &amp; time</span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>Upfront distance-based Pune fare estimate</span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>Direct call access to your assigned driver</span>
                      </li>
                    </ul>
                  </SpotlightCard>
                </article>
              </AnimatedContent>

              <AnimatedContent delay={0.08}>
                <article className="editorial-service-row editorial-service-row--reverse">
                  <TiltedCard className="editorial-media-col">
                    <div className="editorial-photo-frame">
                      <img
                        src="/images/service-showroom-bay.jpg"
                        alt="Modern car dealership showroom interior with new vehicles ready for delivery"
                        className="editorial-photo"
                      />
                      <div className="photo-tag-bar">
                        <span>Dealership Handover</span>
                        <span>Collection &amp; Delivery Photos</span>
                      </div>
                    </div>
                  </TiltedCard>

                  <SpotlightCard className="editorial-detail-col">
                    <div className="service-icon-badge">
                      <KeyRound size={20} strokeWidth={2} />
                    </div>
                    <h3 className="service-title">
                      New Vehicle Showroom Delivery
                    </h3>
                    <p className="service-copy">
                      Bought a brand-new car in {BRAND_CONFIG.defaultCity}? A
                      trained driver collects it from the dealership and
                      delivers it safely to your address.
                    </p>
                    <ul className="service-list">
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>
                          Dedicated showroom, vehicle make, and model fields
                        </span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>
                          Mandatory vehicle photos captured at showroom
                          collection
                        </span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>
                          Mandatory photos and handover notes recorded at
                          delivery
                        </span>
                      </li>
                      <li>
                        <Check size={17} strokeWidth={2.3} />
                        <span>Full photo and status record in booking history</span>
                      </li>
                    </ul>
                  </SpotlightCard>
                </article>
              </AnimatedContent>
            </div>
          </div>
        </section>

        {/* Mobile App Showcase with Uiverse Segmented Switch + Distinct Dashboard/Route Photos */}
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

              <SegmentedPillSwitch<"client" | "driver">
                layoutId="app-showcase-pill"
                ariaLabel="Select mobile app"
                value={activeApp}
                onChange={setActiveApp}
                options={[
                  { value: "client", label: "Customer App" },
                  { value: "driver", label: "Driver App" }
                ]}
              />
            </div>

            <div className="apps-showcase-grid">
              <SpotlightCard className="apps-info-panel">
                <div className="apps-meta-row">
                  <span className="apps-meta-tag">{currentApp.platforms}</span>
                  <span className="apps-meta-id">{currentApp.bundleId}</span>
                </div>
                <h3 className="apps-panel-title">{currentApp.name}</h3>
                <p className="apps-panel-copy">{currentApp.summary}</p>

                <div className="apps-sections-list">
                  {currentApp.sections.map((sec) => (
                    <div key={sec.title} className="apps-section-row">
                      <div className="apps-section-title">{sec.title}</div>
                      <div className="apps-section-detail">{sec.detail}</div>
                    </div>
                  ))}
                </div>
              </SpotlightCard>

              <TiltedCard className="apps-visual-col">
                <figure className="apps-preview-figure">
                  <img
                    src={currentApp.image}
                    alt={currentApp.imageAlt}
                    className="apps-preview-photo"
                  />
                  <figcaption className="apps-preview-caption">
                    <span className="apps-preview-badge">
                      {currentApp.id === "client"
                        ? "Customer Flow"
                        : "Driver Flow"}
                    </span>
                    <span>
                      {BRAND_CONFIG.defaultCity} · {currentApp.platforms}
                    </span>
                  </figcaption>
                </figure>
              </TiltedCard>
            </div>
          </div>
        </section>

        {/* Booking Lifecycle — Dark Obsidian Band */}
        <section id="lifecycle" className="section-pad band--ink">
          <div className="container">
            <div className="section-intro-split section-intro-split--dark">
              <h2 className="section-heading">
                Every milestone tracked end-to-end
              </h2>
              <p className="section-lead">
                Select any stage to see how customers, drivers, and{" "}
                {BRAND_CONFIG.defaultCity} operations stay in sync from request
                to handover.
              </p>
            </div>

            <div className="lifecycle-grid">
              <div className="lifecycle-pills" role="list">
                {LIFECYCLE_DETAILS.map((item, idx) => {
                  const isActive = activeStatus === item.status;
                  return (
                    <button
                      key={item.status}
                      type="button"
                      className={`lifecycle-pill-btn ${isActive ? "active" : ""}`}
                      onClick={() => setActiveStatus(item.status)}
                    >
                      <span className="lifecycle-step-label">
                        <span className="lifecycle-step-num num">
                          {idx + 1}
                        </span>
                        <span>{BOOKING_STATUS_LABELS[item.status]}</span>
                      </span>
                      <span className="lifecycle-actor-pill">{item.actor}</span>
                    </button>
                  );
                })}
              </div>

              <SpotlightCard
                className="lifecycle-detail"
                spotlightColor="rgba(52, 211, 153, 0.16)"
              >
                <div className="lifecycle-detail-top">
                  <LivePulseBadge
                    label={`Stage ${currentLifecycleIdx + 1} of ${LIFECYCLE_DETAILS.length}`}
                    tone="emerald"
                  />
                  <span className="lifecycle-actor-tag">
                    {currentLifecycle.actor}
                  </span>
                </div>
                <h3 className="lifecycle-title">
                  {BOOKING_STATUS_LABELS[currentLifecycle.status]}
                </h3>
                <p className="lifecycle-summary">{currentLifecycle.summary}</p>
                <div className="lifecycle-note">
                  Every transition is validated on the server, recorded in an
                  immutable audit log, and triggers push updates to both iOS and
                  Android devices.
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Operations & Trust — Editorial Photo + Structured List (no generic 4-card grid) */}
        <section id="about" className="section-pad">
          <div className="container about-editorial-grid">
            <div className="about-left-col">
              <h2 className="section-heading">
                Built specifically for car owners in {BRAND_CONFIG.defaultCity}
              </h2>
              <p className="section-lead">
                Handing over your personal or brand-new car requires trust,
                clear accountability, and local operational oversight.{" "}
                {BRAND_CONFIG.appName} combines Customer and Driver mobile apps
                with a centralized verification and dispatch console.
              </p>

              <TiltedCard className="about-photo-wrap">
                <div className="editorial-photo-frame">
                  <img
                    src="/images/about-night-wheel.jpg"
                    alt="Driver steering a vehicle safely at night along city streets"
                    className="editorial-photo"
                  />
                  <div className="photo-tag-bar">
                    <span>Verified Dispatch</span>
                    <span>
                      {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}
                    </span>
                  </div>
                </div>
              </TiltedCard>
            </div>

            <div className="guarantees-list">
              {OPERATIONAL_GUARANTEES.map((item) => {
                const Icon = item.icon;
                return (
                  <SpotlightCard key={item.title} className="guarantee-row">
                    <div className="guarantee-row-inner">
                      <div className="guarantee-icon-box">
                        <Icon size={20} strokeWidth={2} />
                      </div>
                      <div>
                        <h3 className="guarantee-title">{item.title}</h3>
                        <p className="guarantee-copy">{item.copy}</p>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ — Editorial Split */}
        <section id="faq" className="section-pad faq-section">
          <div className="container faq-split-grid">
            <div>
              <h2 className="section-heading">Common questions</h2>
              <p className="section-lead" style={{ marginTop: 14 }}>
                Everything you need to know about booking a verified driver or
                scheduling a dealership handover in {BRAND_CONFIG.defaultCity}.
              </p>
            </div>

            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`faq-item ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        strokeWidth={2}
                        className="faq-chevron"
                        aria-hidden="true"
                      />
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
          <p className="footer-tagline">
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
