import { memo, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const MachineViewer3D = memo(function MachineViewer3D({
  status = "Healthy",
  faultyComponent = "None",
  rpm = 1500,
  onSelectComponent,
}) {
  const mountRef = useRef(null);
  const partsRef = useRef({});
  const shaftRef = useRef(null);
  const rpmRef = useRef(rpm);
  rpmRef.current = rpm;
  const [fps, setFps] = useState(60);

  useEffect(() => {
    const container = mountRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5, 3.8, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
    dirLight.position.set(6, 10, 6);
    scene.add(dirLight);
    scene.add(new THREE.GridHelper(12, 12, 0x334155, 0x1e293b));

    const makePart = (geometry, color, name, pos, rot = [0, 0, 0]) => {
      const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.45,
        roughness: 0.35,
      });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      mesh.userData.partName = name;
      scene.add(mesh);
      partsRef.current[name] = mesh;
      return mesh;
    };

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.35, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.5 })
    );
    base.position.set(0, 0.18, 0);
    scene.add(base);

    makePart(new THREE.CylinderGeometry(0.95, 0.95, 2.2, 24), 0x3b82f6, "Main Motor", [-0.9, 1.35, 0], [0, 0, Math.PI / 2]);
    makePart(new THREE.BoxGeometry(1.7, 0.55, 1.3), 0x0ea5e9, "Cooling System", [-0.9, 2.45, 0]);
    makePart(new THREE.BoxGeometry(1.3, 1.5, 1.5), 0x64748b, "Gearbox / Drive", [1.2, 1.2, 0]);
    makePart(new THREE.CylinderGeometry(0.32, 0.32, 1.2, 18), 0x14b8a6, "Hydraulic Valve", [0.2, 1.35, 1.05]);

    const shaft = makePart(
      new THREE.CylinderGeometry(0.24, 0.24, 1.5, 18),
      0x94a3b8,
      "Bearings & Shaft",
      [2.35, 1.2, 0],
      [0, 0, Math.PI / 2]
    );
    shaftRef.current = shaft;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const handleClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(Object.values(partsRef.current));
      if (hits.length > 0 && onSelectComponent) {
        onSelectComponent(hits[0].object.userData.partName);
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let frameCount = 0;
    let lastFpsTime = performance.now();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);

      if (shaftRef.current) {
        shaftRef.current.rotation.x += (rpmRef.current / 1500) * 4.5 * delta;
      }

      controls.update();
      renderer.render(scene, camera);

      frameCount++;
      const now = performance.now();
      if (now - lastFpsTime >= 500) {
        setFps(Math.round((frameCount * 1000) / (now - lastFpsTime)));
        frameCount = 0;
        lastFpsTime = now;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("click", handleClick);
      controls.dispose();
      renderer.dispose();
    };
  }, [onSelectComponent]);

  useEffect(() => {
    Object.entries(partsRef.current).forEach(([name, mesh]) => {
      if (name === faultyComponent && status !== "Healthy") {
        const highlight = status === "Critical" ? 0xef4444 : 0xf59e0b;
        mesh.material.emissive.setHex(highlight);
        mesh.material.emissiveIntensity = 0.75;
      } else {
        mesh.material.emissive.setHex(0x000000);
        mesh.material.emissiveIntensity = 0;
      }
    });
  }, [faultyComponent, status]);

  return (
    <div style={{ position: "relative", width: "100%", height: "420px", borderRadius: "12px", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          zIndex: 10,
          padding: "4px 10px",
          borderRadius: "6px",
          background: "rgba(2, 6, 23, 0.75)",
          border: "1px solid #334155",
          fontSize: "12px",
          fontWeight: "600",
          color: fps >= 50 ? "#4ade80" : fps >= 30 ? "#fbbf24" : "#f87171",
          pointerEvents: "none",
        }}
      >
        {fps} FPS
      </div>
      <div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab" }} />
    </div>
  );
});

export default MachineViewer3D;
