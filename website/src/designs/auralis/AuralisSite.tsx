import { useEffect, useRef, useState } from "react";
import {
  BRAND_CONFIG,
  LIFECYCLE_STEPS,
  PUNE_FARE_RULES,
  PUNE_ZONES,
  SERVICES,
  calculateEstimatedFare,
  type ServiceType,
  type TripType
} from "../../data/drivepro.ts";
import "./auralis.css";

function AuralisWaveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let phase = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const lines = 4;
      for (let i = 0; i < lines; i++) {
        ctx.beginPath();
        ctx.strokeStyle = i % 2 === 0 ? "rgba(79, 70, 229, 0.14)" : "rgba(6, 182, 212, 0.14)";
        ctx.lineWidth = 1.25;
        for (let x = 0; x <= w; x += 12) {
          const y =
            h * 0.55 +
            Math.sin(x * 0.008 + phase + i * 0.9) * (24 + i * 10) +
            Math.cos(x * 0.004 - phase * 0.6) * 14;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!prefersReduced) {
        phase += 0.015;
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="au-hero-canvas" aria-hidden="true" />;
}

export default function AuralisSite() {
  const [serviceType, setServiceType] = useState<ServiceType>("driver_for_my_car");
  const [tripType, setTripType] = useState<TripType>("one_way");
  const [distanceKm, setDistanceKm] = useState<number>(14);
  const [isNightTrip, setIsNightTrip] = useState<boolean>(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);

  const rule = PUNE_FARE_RULES[serviceType];
  const fare = calculateEstimatedFare(rule, {
    serviceType,
    distanceKm,
    tripType,
    isNightTrip
  });

  return (
    <div className="auralis-root">
      <header className="au-header">
        <div className="au-container au-header-inner">
          <a href="#top" className="au-brand">
            <span className="au-brand-mark">DP</span>
            <span>{BRAND_CONFIG.appName}</span>
          </a>
          <nav className="au-nav" aria-label="Primary">
            <a href="#services">Services</a>
            <a href="#lifecycle">Handover Flow</a>
            <a href="#zones">Pune Coverage</a>
          </nav>
          <a href="#estimator" className="au-btn-primary">
            Estimate &amp; Book
          </a>
        </div>
      </header>

      <main id="top">
        <section className="au-hero">
          <AuralisWaveBackdrop />
          <div className="au-container au-hero-grid">
            <div>
              <span className="au-meta-pill">Pune · Driver-on-Demand &amp; Showroom Delivery</span>
              <h1 className="au-h1">Drive Your Car. Verified Hands.</h1>
              <p className="au-lead">
                {BRAND_CONFIG.tagline}. Book KYC-verified manual and automatic drivers or
                photo-documented dealership deliveries across {BRAND_CONFIG.defaultCity}.
              </p>
              <div className="au-hero-actions">
                <a href="#estimator" className="au-btn-primary">
                  Calculate Pune Fare
                </a>
                <a href="#services" className="au-btn-secondary">
                  Explore Services
                </a>
              </div>
              <div className="au-hero-facts">
                <div className="au-fact-item">
                  <span className="au-fact-label">Driver Base</span>
                  <span className="au-fact-value">₹350 / 10 km</span>
                </div>
                <div className="au-fact-item">
                  <span className="au-fact-label">Showroom Base</span>
                  <span className="au-fact-value">₹500 / 10 km</span>
                </div>
                <div className="au-fact-item">
                  <span className="au-fact-label">Verification</span>
                  <span className="au-fact-value">Licence + Aadhaar</span>
                </div>
              </div>
            </div>

            <aside id="estimator" className="au-focal-panel" aria-label="Live Fare Estimator">
              <div className="au-panel-head">
                <h2 className="au-panel-title">Instant Pune Fare Engine</h2>
                <span className="au-panel-badge">INR · Live Rule</span>
              </div>

              <div className="au-seg-group" role="group" aria-label="Service type">
                <button
                  type="button"
                  className={`au-seg-btn ${serviceType === "driver_for_my_car" ? "is-active" : ""}`}
                  onClick={() => {
                    setServiceType("driver_for_my_car");
                    setBookingConfirmed(false);
                  }}
                >
                  Driver for My Car
                </button>
                <button
                  type="button"
                  className={`au-seg-btn ${serviceType === "showroom_delivery" ? "is-active" : ""}`}
                  onClick={() => {
                    setServiceType("showroom_delivery");
                    setBookingConfirmed(false);
                  }}
                >
                  Showroom Delivery
                </button>
              </div>

              <div className="au-field-row">
                <label htmlFor="au-distance" className="au-field-label">
                  Estimated Distance
                </label>
                <span className="au-field-val">{distanceKm} km</span>
              </div>
              <input
                id="au-distance"
                type="range"
                min={2}
                max={60}
                value={distanceKm}
                onChange={(e) => {
                  setDistanceKm(Number(e.target.value));
                  setBookingConfirmed(false);
                }}
                className="au-range"
              />

              <div className="au-toggles">
                {serviceType === "driver_for_my_car" && (
                  <>
                    <button
                      type="button"
                      className={`au-toggle-chip ${tripType === "one_way" ? "is-active" : ""}`}
                      onClick={() => setTripType("one_way")}
                    >
                      One-way
                    </button>
                    <button
                      type="button"
                      className={`au-toggle-chip ${tripType === "round_trip" ? "is-active" : ""}`}
                      onClick={() => setTripType("round_trip")}
                    >
                      Round-trip (1.8x)
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={`au-toggle-chip ${isNightTrip ? "is-active" : ""}`}
                  onClick={() => setIsNightTrip((v) => !v)}
                >
                  Night Trip (+₹{rule.night_surcharge_inr})
                </button>
              </div>

              <div className="au-fare-summary">
                <div className="au-fare-total-row">
                  <span className="au-field-label">Estimated Total</span>
                  <span className="au-fare-total">
                    {BRAND_CONFIG.currencySymbol}
                    {fare.estimatedTotalInr}
                  </span>
                </div>
                <div className="au-fare-lines">
                  <div className="au-fare-line">
                    <span>Base ({rule.base_distance_km} km)</span>
                    <span>₹{fare.baseFareInr}</span>
                  </div>
                  <div className="au-fare-line">
                    <span>Distance &amp; Trip Factor</span>
                    <span>₹{fare.extraDistanceFeeInr}</span>
                  </div>
                  {fare.showroomHandlingFeeInr > 0 && (
                    <div className="au-fare-line">
                      <span>Showroom Handling</span>
                      <span>₹{fare.showroomHandlingFeeInr}</span>
                    </div>
                  )}
                  {fare.nightSurchargeInr > 0 && (
                    <div className="au-fare-line">
                      <span>Night Surcharge</span>
                      <span>₹{fare.nightSurchargeInr}</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="au-btn-primary"
                style={{ width: "100%" }}
                onClick={() => setBookingConfirmed(true)}
              >
                {bookingConfirmed
                  ? "Request Ready in DrivePro App"
                  : "Continue to Dispatch Request"}
              </button>
            </aside>
          </div>
        </section>

        <section id="services" className="au-section">
          <div className="au-container">
            <div className="au-section-head">
              <span className="au-kicker">Core Capabilities</span>
              <h2 className="au-h2">Built for private car owners and Pune dealerships.</h2>
            </div>
            <div className="au-cards-3">
              {SERVICES.map((svc) => (
                <article key={svc.id} className="au-card">
                  <span className="au-card-code">{svc.code}</span>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                  <ul className="au-list">
                    {svc.points.map((pt) => (
                      <li key={pt}>
                        <span className="au-dot" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="lifecycle" className="au-section au-section-dark">
          <div className="au-container">
            <div className="au-section-head">
              <span className="au-kicker">Operational Accountability</span>
              <h2 className="au-h2">Every trip tracked from request to handover.</h2>
            </div>
            <div className="au-steps-4">
              {LIFECYCLE_STEPS.map((step, idx) => (
                <div key={step.key} className="au-step-card">
                  <span className="au-step-idx">0{idx + 1}</span>
                  <h3>{step.label}</h3>
                  <p>{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="zones" className="au-section">
          <div className="au-container">
            <div className="au-section-head">
              <span className="au-kicker">Service Area</span>
              <h2 className="au-h2">Active across Pune corridors.</h2>
            </div>
            <div className="au-zones">
              {PUNE_ZONES.map((zone) => (
                <span key={zone} className="au-zone-pill">
                  {zone}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="au-footer">
        <div className="au-container au-footer-inner">
          <span>
            {BRAND_CONFIG.appName} · {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}
          </span>
          <span>{BRAND_CONFIG.supportEmail}</span>
        </div>
      </footer>
    </div>
  );
}
