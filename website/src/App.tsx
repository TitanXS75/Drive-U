import { BRAND_CONFIG, DESIGN_TOKENS } from "@drivepro/shared";

export default function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: DESIGN_TOKENS.colors.background,
        padding: 24
      }}
    >
      <main
        style={{
          maxWidth: 520,
          width: "100%",
          background: DESIGN_TOKENS.colors.card,
          border: `1px solid ${DESIGN_TOKENS.colors.border}`,
          borderRadius: 14,
          padding: 32
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 600, color: DESIGN_TOKENS.colors.accent, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {BRAND_CONFIG.defaultCity} Operations
        </div>
        <h1 style={{ margin: "8px 0 8px", fontSize: 28, color: DESIGN_TOKENS.colors.primary }}>
          {BRAND_CONFIG.appName} Admin
        </h1>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: DESIGN_TOKENS.colors.textSecondary }}>
          {BRAND_CONFIG.tagline}. Web console codebase initialized and ready for development.
        </p>
      </main>
    </div>
  );
}
