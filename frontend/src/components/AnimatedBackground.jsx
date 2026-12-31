import React from "react";

const AnimatedBackground = React.memo(function AnimatedBackground() {
  return (
    <div className="aurora-bg" aria-hidden="true">
      <style>{`
        .aurora-bg {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
          background: var(--ab-base);
          transition: background 0.8s ease;
        }

        /* === CRIMSON NOIR PALETTE === */
        :root,
        [data-theme="crimson"] {
          --ab-base: #070102;
          --ab-mesh-1: rgba(168, 18, 38, 0.58);
          --ab-mesh-2: rgba(112, 10, 24, 0.52);
          --ab-mesh-3: rgba(251, 113, 133, 0.24);
          --ab-beam-1: rgba(251, 113, 133, 0.16);
          --ab-beam-2: rgba(200, 30, 50, 0.22);
        }

        /* === MIDNIGHT VIOLET PALETTE (60-30-10) === */
        [data-theme="violet"] {
          --ab-base: #040205;
          --ab-mesh-1: rgba(75, 67, 233, 0.55);
          --ab-mesh-2: rgba(45, 32, 158, 0.52);
          --ab-mesh-3: rgba(229, 168, 60, 0.22); /* 10% Golden Yellow hero light */
          --ab-beam-1: rgba(229, 168, 60, 0.18);
          --ab-beam-2: rgba(75, 67, 233, 0.24);
        }

        /* Seamless Organic Fluid Light Fields (NOT round bubbles) */
        .ab-mesh {
          position: absolute;
          filter: blur(110px);
          opacity: 0.9;
          will-change: transform;
          transition: background 0.8s ease;
        }

        .ab-mesh-1 {
          width: 72vw;
          height: 58vh;
          top: -18vh;
          left: -12vw;
          border-radius: 44% 56% 62% 38% / 48% 36% 64% 52%;
          background: radial-gradient(ellipse at center, var(--ab-mesh-1) 0%, transparent 72%);
          animation: ab-drift-1 18s ease-in-out infinite alternate;
        }

        .ab-mesh-2 {
          width: 78vw;
          height: 62vh;
          bottom: -22vh;
          right: -14vw;
          border-radius: 58% 42% 39% 61% / 52% 60% 40% 48%;
          background: radial-gradient(ellipse at center, var(--ab-mesh-2) 0%, transparent 72%);
          animation: ab-drift-2 22s ease-in-out infinite alternate;
        }

        .ab-mesh-3 {
          width: 56vw;
          height: 46vh;
          top: 24vh;
          left: 26vw;
          border-radius: 50% 50% 42% 58% / 60% 40% 60% 40%;
          background: radial-gradient(ellipse at center, var(--ab-mesh-3) 0%, transparent 70%);
          animation: ab-drift-3 16s ease-in-out infinite alternate;
        }

        /* Cinematic Diagonal Volumetric Light Rays */
        .ab-beam {
          position: absolute;
          top: -30vh;
          width: 34vw;
          height: 165vh;
          filter: blur(55px);
          mix-blend-mode: screen;
          will-change: transform, opacity;
          transition: background 0.8s ease;
        }

        .ab-beam-1 {
          left: 18vw;
          background: linear-gradient(
            180deg,
            transparent 0%,
            var(--ab-beam-1) 35%,
            transparent 80%
          );
          transform: rotate(28deg);
          animation: ab-ray-1 14s ease-in-out infinite alternate;
        }

        .ab-beam-2 {
          right: 12vw;
          background: linear-gradient(
            180deg,
            transparent 0%,
            var(--ab-beam-2) 45%,
            transparent 85%
          );
          transform: rotate(-24deg);
          animation: ab-ray-2 19s ease-in-out infinite alternate;
        }

        /* Subtle Studio Vignette for Depth & Crisp Glass Contrast */
        .ab-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            circle at 50% 45%,
            transparent 30%,
            rgba(0, 0, 0, 0.62) 100%
          );
        }

        @keyframes ab-drift-1 {
          0%   { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
          100% { transform: translate3d(12vw, 10vh, 0) scale(1.12) rotate(12deg); }
        }

        @keyframes ab-drift-2 {
          0%   { transform: translate3d(0, 0, 0) scale(1.06) rotate(0deg); }
          100% { transform: translate3d(-14vw, -9vh, 0) scale(0.95) rotate(-14deg); }
        }

        @keyframes ab-drift-3 {
          0%   { transform: translate3d(-6vw, -4vh, 0) scale(0.92); }
          100% { transform: translate3d(10vw, 8vh, 0) scale(1.15); }
        }

        @keyframes ab-ray-1 {
          0%   { transform: translate3d(-6vw, 0, 0) rotate(26deg); opacity: 0.55; }
          100% { transform: translate3d(8vw, 0, 0) rotate(32deg); opacity: 0.95; }
        }

        @keyframes ab-ray-2 {
          0%   { transform: translate3d(6vw, 0, 0) rotate(-22deg); opacity: 0.45; }
          100% { transform: translate3d(-8vw, 0, 0) rotate(-28deg); opacity: 0.85; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ab-mesh, .ab-beam { animation: none !important; }
        }
      `}</style>

      <div className="ab-mesh ab-mesh-1" />
      <div className="ab-mesh ab-mesh-2" />
      <div className="ab-mesh ab-mesh-3" />
      <div className="ab-beam ab-beam-1" />
      <div className="ab-beam ab-beam-2" />
      <div className="ab-vignette" />
    </div>
  );
});

export default AnimatedBackground;
