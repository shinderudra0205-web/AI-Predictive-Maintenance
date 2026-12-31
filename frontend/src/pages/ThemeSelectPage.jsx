import React, { useState } from "react";

const THEMES = [
  {
    id: "crimson",
    name: "Crimson Noir",
    subtitle: "Red & Obsidian",
    previewBg: "linear-gradient(145deg, #1a0408 0%, #3d0811 55%, #0c0204 100%)",
    accent: "#FB7185",
    primary: "#C81E32",
    curve: "#FB7185",
    glow: "rgba(200, 30, 50, 0.45)",
    border: "rgba(251, 113, 133, 0.55)",
    btnBg: "linear-gradient(135deg, #8B1221, #C81E32)",
    btnText: "#ffffff",
  },
  {
    id: "violet",
    name: "Midnight Violet",
    subtitle: "Violet & Gold",
    previewBg: "linear-gradient(145deg, #09061a 0%, #241d7a 55%, #05030d 100%)",
    accent: "#E5A83C",
    primary: "#4B43E9",
    curve: "#7C76FF",
    glow: "rgba(229, 168, 60, 0.4)",
    border: "rgba(229, 168, 60, 0.65)",
    btnBg: "linear-gradient(135deg, #E5A83C, #F4C15D)",
    btnText: "#040205",
  },
];

export default function ThemeSelectPage({
  currentTheme = "crimson",
  onSelectTheme,
  onSelect,
}) {
  const [selected, setSelected] = useState(
    currentTheme === "violet" ? "violet" : "crimson"
  );

  const active = THEMES.find((t) => t.id === selected) || THEMES[0];

  const handlePreview = (id) => {
    setSelected(id);
    document.documentElement.setAttribute("data-theme", id);
  };

  const handleLaunch = (id = selected) => {
    document.documentElement.setAttribute("data-theme", id);
    if (onSelectTheme) onSelectTheme(id);
    else if (onSelect) onSelect(id);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        position: "relative",
        zIndex: 2,
      }}
    >
      {/* Minimal Header */}
      <div style={{ textAlign: "center", marginBottom: 34 }}>
        <div
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.55)",
            marginBottom: 10,
          }}
        >
          PREDICTAI
        </div>
        <h1
          style={{
            fontSize: "clamp(1.85rem, 3.8vw, 2.55rem)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: "#ffffff",
          }}
        >
          Pick your{" "}
          <span style={{ color: active.accent, transition: "color 0.3s ease" }}>
            theme
          </span>
        </h1>
      </div>

      {/* 2 Clean Visual Preview Tiles */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 22,
          width: "100%",
          maxWidth: 660,
          marginBottom: 32,
        }}
      >
        {THEMES.map((t) => {
          const isSelected = selected === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handlePreview(t.id)}
              onDoubleClick={() => handleLaunch(t.id)}
              style={{
                textAlign: "left",
                padding: 14,
                borderRadius: 24,
                cursor: "pointer",
                background: isSelected
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(255, 255, 255, 0.04)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                border: `1.5px solid ${
                  isSelected ? t.border : "rgba(255, 255, 255, 0.12)"
                }`,
                boxShadow: isSelected
                  ? `0 20px 50px rgba(0,0,0,0.55), 0 0 28px ${t.glow}`
                  : "0 14px 36px rgba(0,0,0,0.38)",
                transform: isSelected ? "translateY(-4px)" : "translateY(0)",
                transition:
                  "transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease",
              }}
            >
              {/* Mini Live Glass UI Mockup */}
              <div
                style={{
                  height: 152,
                  borderRadius: 16,
                  background: t.previewBg,
                  padding: 12,
                  display: "flex",
                  gap: 10,
                  overflow: "hidden",
                  position: "relative",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {/* Mini Floating Sidebar */}
                <div
                  style={{
                    width: 44,
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.09)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    padding: "10px 8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: t.accent,
                      marginBottom: 4,
                    }}
                  />
                  <div style={{ height: 5, borderRadius: 4, background: "rgba(255,255,255,0.5)" }} />
                  <div style={{ height: 5, borderRadius: 4, background: "rgba(255,255,255,0.22)" }} />
                  <div style={{ height: 5, borderRadius: 4, background: "rgba(255,255,255,0.22)" }} />
                </div>

                {/* Mini Main Area */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {/* Mini KPI Row */}
                  <div style={{ display: "flex", gap: 8 }}>
                    <div
                      style={{
                        flex: 1,
                        height: 36,
                        borderRadius: 9,
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        height: 36,
                        borderRadius: 9,
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    />
                  </div>

                  {/* Mini Telemetry Wave Card */}
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      padding: 8,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <svg viewBox="0 0 180 42" width="100%" height="36" fill="none">
                      <path
                        d="M2 32 C 30 28, 45 10, 75 18 C 105 26, 128 6, 178 14"
                        stroke={t.curve}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <circle cx="145" cy="11" r="4" fill={t.accent} />
                    </svg>
                    <div
                      style={{
                        width: 58,
                        height: 12,
                        borderRadius: 999,
                        background: t.btnBg,
                        alignSelf: "flex-end",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Clean Footer Label + Radio Dot */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 6px 4px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: 700,
                      color: "#ffffff",
                    }}
                  >
                    {t.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "rgba(255,255,255,0.58)",
                      marginTop: 2,
                    }}
                  >
                    {t.subtitle}
                  </div>
                </div>

                {/* Selection Indicator */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    border: `2px solid ${
                      isSelected ? t.accent : "rgba(255,255,255,0.28)"
                    }`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "border-color 0.2s ease",
                  }}
                >
                  {isSelected && (
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: t.accent,
                        boxShadow: `0 0 10px ${t.accent}`,
                      }}
                    />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Single Clean Launch CTA */}
      <button
        type="button"
        onClick={() => handleLaunch(selected)}
        style={{
          padding: "13px 34px",
          borderRadius: 999,
          border: "none",
          background: active.btnBg,
          color: active.btnText,
          fontSize: "0.95rem",
          fontWeight: 800,
          letterSpacing: "0.01em",
          cursor: "pointer",
          boxShadow: `0 12px 30px ${active.glow}`,
          transition: "transform 0.2s ease, background 0.3s ease, box-shadow 0.3s ease",
        }}
      >
        Enter PredictAI →
      </button>
    </div>
  );
}
