import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const THEME_CONFIG = {
  crimson: {
    bgHex: 0x090203,
    bgCss: "#090203",
    ambient: 0x4c0913,
    keyLight: 0xe11d48,
    rimLight: 0xffccd5,
    backLight: 0x8b1221,
    metalDark: 0x1a090d,
    ringAccent: 0x8b1221,
    ringEmissive: 0x5c0a14,
    wireColor: 0xfb7185,
    scanColor: 0xff4d6d,
    particles: [0xe11d48, 0x8b1221, 0xfda4af, 0xffffff],
    accentCss: "#fb7185",
    popCss: "#ff4d6d",
    pillBg: "rgba(38, 7, 13, 0.7)",
    pillBorder: "rgba(255, 195, 202, 0.3)",
    barGradient: "linear-gradient(90deg, #8b1221, #fb7185, #ffffff)",
  },
  violet: {
    bgHex: 0x040205,
    bgCss: "#040205",
    ambient: 0x1e1b5c,
    keyLight: 0xe5a83c, // Golden Yellow hero light!
    rimLight: 0x4b43e9, // Electric Violet support light
    backLight: 0x4b43e9,
    metalDark: 0x0c091f,
    ringAccent: 0x4b43e9,
    ringEmissive: 0x2c259e,
    wireColor: 0x818cf8,
    scanColor: 0xe5a83c,
    particles: [0x4b43e9, 0x818cf8, 0xe5a83c, 0xffffff],
    accentCss: "#a5a1ff",
    popCss: "#e5a83c", // Golden Yellow headline word pop!
    pillBg: "rgba(18, 15, 42, 0.72)",
    pillBorder: "rgba(75, 67, 233, 0.45)",
    barGradient: "linear-gradient(90deg, #4b43e9, #e5a83c, #ffffff)",
  },
};

export default function SplashIntro({ theme = "crimson", onFinish }) {
  const cfg = THEME_CONFIG[theme] || THEME_CONFIG.crimson;
  const mountRef = useRef(null);
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [fading, setFading] = useState(false);

  const handleFinish = () => {
    setFading(true);
    setTimeout(() => onFinish(), 550);
  };

  useEffect(() => {
    const container = mountRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(cfg.bgHex, 0.048);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(cfg.bgHex, 1);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(cfg.ambient, 1.3));
    const keyLight = new THREE.PointLight(cfg.keyLight, 58, 30);
    keyLight.position.set(5, 4, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(cfg.rimLight, 45, 28);
    rimLight.position.set(-6, 5, 5);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(cfg.backLight, 48, 28);
    backLight.position.set(0, -5, -4);
    scene.add(backLight);

    const machineGroup = new THREE.Group();
    scene.add(machineGroup);

    const darkSteel = new THREE.MeshStandardMaterial({ color: cfg.metalDark, metalness: 0.9, roughness: 0.22 });
    const accentMetal = new THREE.MeshStandardMaterial({
      color: cfg.ringAccent,
      metalness: 0.85,
      roughness: 0.2,
      emissive: cfg.ringEmissive,
      emissiveIntensity: 0.5,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.12, 20, 72), darkSteel);
    const gearRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.09, 16, 60), accentMetal);
    gearRing.rotation.x = Math.PI / 3;

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.6, 28), darkSteel);
    rotor.rotation.z = Math.PI / 2;

    const aiCoreMat = new THREE.MeshStandardMaterial({
      color: cfg.keyLight,
      emissive: cfg.ringAccent,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    const aiCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshBasicMaterial({ color: cfg.wireColor, wireframe: true, transparent: true, opacity: 0.48 })
    );
    const heartSphere = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 24), aiCoreMat);

    const scanRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.025, 12, 64),
      new THREE.MeshBasicMaterial({ color: cfg.scanColor, transparent: true, opacity: 0.92 })
    );
    scanRing.rotation.x = Math.PI / 2;

    machineGroup.add(outerRing, gearRing, rotor, aiCore, heartSphere, scanRing);

    const count = 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = cfg.particles.map((c) => new THREE.Color(c));

    for (let i = 0; i < count; i++) {
      const r = 3.8 + Math.random() * 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.075,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(stars);

    const t1 = setTimeout(() => { stageRef.current = 1; setStage(1); }, 2200);
    const t2 = setTimeout(() => { stageRef.current = 2; setStage(2); }, 4400);
    const t3 = setTimeout(() => setFading(true), 6250);
    const t4 = setTimeout(() => onFinish(), 6800);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const curStage = stageRef.current;

      const spinSpeed = curStage === 1 ? 2.4 : 1.0;
      outerRing.rotation.z += 0.4 * delta * spinSpeed;
      gearRing.rotation.y += 0.75 * delta * spinSpeed;
      rotor.rotation.x += 1.4 * delta * spinSpeed;
      aiCore.rotation.y -= 0.6 * delta * spinSpeed;
      stars.rotation.y += 0.04 * delta;
      scanRing.position.y = Math.sin(t * 2.4) * 1.9;

      if (curStage === 1) {
        aiCoreMat.emissive.setHex(cfg.keyLight);
        aiCoreMat.emissiveIntensity = 1.4 + Math.sin(t * 10) * 0.75;
        keyLight.intensity = 78 + Math.sin(t * 10) * 24;
      } else {
        aiCoreMat.emissive.setHex(cfg.ringAccent);
        aiCoreMat.emissiveIntensity = 0.85;
        keyLight.intensity = 58;
      }

      const targetZ = curStage === 0 ? 7.6 : curStage === 1 ? 6.6 : 8.8;
      camera.position.z += (targetZ - camera.position.z) * 0.035;
      camera.position.x = Math.sin(t * 0.45) * 0.65;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [cfg, onFinish]);

  const pillStyle = {
    padding: "6px 14px",
    borderRadius: "999px",
    background: cfg.pillBg,
    backdropFilter: "blur(12px)",
    border: `1px solid ${cfg.pillBorder}`,
    fontSize: "12px",
    fontWeight: 600,
    color: "#ffffff",
    letterSpacing: "0.05em",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: cfg.bgCss,
        opacity: fading ? 0 : 1,
        transform: fading ? "scale(1.03)" : "scale(1)",
        transition: "opacity 0.55s ease, transform 0.55s ease",
        overflow: "hidden",
      }}
    >
      <div ref={mountRef} style={{ position: "absolute", inset: 0 }} />

      <div style={{ position: "absolute", top: "26px", left: "50%", transform: "translateX(-50%)", ...pillStyle, letterSpacing: "0.18em", fontSize: "11px" }}>
        PREDICT AI • LIVE SYSTEM PREVIEW
      </div>

      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center", pointerEvents: "none" }}>
        {stage === 0 && (
          <div style={{ animation: "fadeUpIn 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <div style={{ fontSize: "12px", letterSpacing: "0.24em", color: cfg.accentCss, fontWeight: 700, marginBottom: "10px" }}>
              01 • 3D MACHINE DIGITAL TWIN
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(34px, 6vw, 68px)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Monitor Every Machine<br />in Real-Time <span style={{ color: cfg.popCss }}>3D.</span>
            </h1>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "22px" }}>
              <span style={pillStyle}>TEMP 68.4°C</span>
              <span style={pillStyle}>VIBRATION 2.4 mm/s</span>
              <span style={pillStyle}>RPM 1520</span>
              <span style={pillStyle}>PRESSURE 6.3 bar</span>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div style={{ animation: "fadeUpIn 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <div style={{ fontSize: "12px", letterSpacing: "0.24em", color: cfg.accentCss, fontWeight: 800, marginBottom: "10px" }}>
              02 • TENSORFLOW AI FAILURE ENGINE
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(34px, 6vw, 68px)", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Predict <span style={{ color: cfg.popCss }}>Breakdowns</span><br />Before They Happen.
            </h1>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "22px" }}>
              <span style={{ ...pillStyle, borderColor: cfg.popCss }}>● FAULT DETECTED: BEARINGS &amp; SHAFT</span>
              <span style={pillStyle}>FAILURE RISK: 94.2%</span>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div
            className="glass-panel"
            style={{
              width: "min(640px, 92vw)",
              padding: "30px 36px",
              borderRadius: "26px",
              border: `1px solid ${cfg.pillBorder}`,
              animation: "fadeUpIn 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div style={{ fontSize: "11.5px", letterSpacing: "0.26em", color: cfg.accentCss, fontWeight: 700, marginBottom: "8px" }}>
              WELCOME TO
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: "clamp(36px, 6vw, 56px)", fontWeight: 900, letterSpacing: "-0.03em" }}>
              PREDICT <span style={{ color: cfg.popCss }}>AI.</span>
            </h1>
            <p style={{ margin: "0 0 22px", fontSize: "14px", color: "rgba(255,255,255,0.78)" }}>
              AI-Based Predictive Maintenance • 3D Diagnostics • Smart Alerts
            </p>
            <div style={{ width: "100%", height: "5px", borderRadius: "999px", background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: "100%",
                  background: cfg.barGradient,
                  transformOrigin: "left",
                  animation: "welcomeBarFill 1.85s cubic-bezier(0.22, 1, 0.36, 1) forwards",
                }}
              />
            </div>
          </div>
        )}
      </div>

      <button onClick={handleFinish} className="btn-ghost" style={{ position: "absolute", bottom: "28px", right: "32px", padding: "8px 18px", borderRadius: "999px", fontSize: "12.5px", fontWeight: 600 }}>
        Skip Intro →
      </button>

      <style>{`@keyframes welcomeBarFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>
    </div>
  );
}
