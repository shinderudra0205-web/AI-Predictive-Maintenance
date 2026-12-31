import React, { useState, useEffect, useCallback } from "react";
import AnimatedBackground from "./components/AnimatedBackground";
import ThemeSelectPage from "./pages/ThemeSelectPage";
import SplashIntro from "./components/SplashIntro";
import LoginPage from "./pages/LoginPage";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import AdminPage from "./pages/AdminPage";
import MachineViewer3D from "./components/MachineViewer3D";
import * as api from "./api";

const DEFAULT_SENSORS = {
  temperature: 68,
  vibration: 3.2,
  rpm: 1450,
  pressure: 105,
  operating_hours: 1200,
  torque: 42,
  machine_load: 65,
};

export default function App() {
  // Startup flow: "theme" -> "splash" -> "auth" -> "app"
  const [stage, setStage] = useState("theme");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("predictai_theme") || "crimson"
  );

  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [machines, setMachines] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [sensors, setSensors] = useState(DEFAULT_SENSORS);
  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);

  // Sync theme to <html data-theme="..."> so CSS + AnimatedBackground stay in sync
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("predictai_theme", theme);
  }, [theme]);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const fetchMachinesFn = api.getMachines || api.fetchMachines;
      const fetchAlertsFn = api.getAlerts || api.fetchAlerts;
      const [mList, aList] = await Promise.all([
        fetchMachinesFn ? fetchMachinesFn() : Promise.resolve([]),
        fetchAlertsFn ? fetchAlertsFn() : Promise.resolve([]),
      ]);
      const safeMachines = Array.isArray(mList) ? mList : [];
      setMachines(safeMachines);
      setAlerts(Array.isArray(aList) ? aList : []);
      setSelectedMachine((prev) => prev || safeMachines[0] || null);
    } catch (err) {
      console.error("Failed to load workspace data:", err);
    }
  }, []);

  const handleThemeSelect = (chosenTheme) => {
    setTheme(chosenTheme);
    setStage("splash");
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "crimson" ? "violet" : "crimson"));
  };

  const handleSplashDone = async () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("access_token") ||
      (api.getToken ? api.getToken() : null);

    if (!token) {
      setStage("auth");
      return;
    }

    try {
      const meFn = api.getMe || api.getCurrentUser;
      const currentUser = meFn ? await meFn() : null;
      if (currentUser) {
        setUser(currentUser);
        setActiveTab(
          currentUser.role === "admin" ? "admin-overview" : "dashboard"
        );
        await loadWorkspaceData();
        setStage("app");
      } else {
        setStage("auth");
      }
    } catch {
      setStage("auth");
    }
  };

  const handleLoginSuccess = async (loggedInUser) => {
    let resolvedUser = loggedInUser;
    if (!resolvedUser) {
      const meFn = api.getMe || api.getCurrentUser;
      if (meFn) resolvedUser = await meFn();
    }
    setUser(resolvedUser);
    setActiveTab(
      resolvedUser?.role === "admin" ? "admin-overview" : "dashboard"
    );
    await loadWorkspaceData();
    setStage("app");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    if (api.clearToken) api.clearToken();
    setUser(null);
    setPrediction(null);
    setStage("auth");
  };

  const handleInspect3D = (machine) => {
    setSelectedMachine(machine);
    setPrediction(null);
    setActiveTab("twin");
  };

  const handleRunPrediction = async (e) => {
    e.preventDefault();
    if (!selectedMachine) return;
    setPredicting(true);
    try {
      const predictFn = api.predictMachine || api.runPrediction;
      const payload = Object.fromEntries(
        Object.entries(sensors).map(([k, v]) => [k, Number(v)])
      );
      const res = await predictFn(selectedMachine.id, payload);
      setPrediction(res);
      await loadWorkspaceData();
    } catch (err) {
      alert(err.message || "Prediction failed. Check backend connection.");
    } finally {
      setPredicting(false);
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <>
      {/* 60 FPS Theme-Matched Animated Neural Background */}
      <AnimatedBackground theme={theme} />

      {stage === "theme" && (
        <ThemeSelectPage
          currentTheme={theme}
          onSelectTheme={handleThemeSelect}
          onSelect={handleThemeSelect}
        />
      )}

      {stage === "splash" && (
        <SplashIntro
          theme={theme}
          onComplete={handleSplashDone}
          onFinish={handleSplashDone}
        />
      )}

      {stage === "auth" && (
        <LoginPage
          theme={theme}
          onLoginSuccess={handleLoginSuccess}
          onLogin={handleLoginSuccess}
        />
      )}

      {stage === "app" && user && (
        <div className="app-shell">
          <Sidebar
            user={user}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onSelectTab={setActiveTab}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onLogout={handleLogout}
            alertCount={alerts.filter((a) => !a.is_resolved).length}
          />

          <main className="main-content">
            {isAdmin ? (
              <AdminPage
                activeTab={activeTab}
                user={user}
                machines={machines}
                alerts={alerts}
                onRefresh={loadWorkspaceData}
              />
            ) : (
              <>
                {activeTab === "dashboard" && (
                  <DashboardPage
                    user={user}
                    machines={machines}
                    alerts={alerts}
                    onInspect3D={handleInspect3D}
                    onRefresh={loadWorkspaceData}
                  />
                )}

                {activeTab === "twin" && (
                  <div>
                    <div className="page-header">
                      <div>
                        <h1 className="page-title">
                          3D Digital <span>Twin</span> &amp; AI Predictor
                        </h1>
                        <p className="page-subtitle">
                          Inspect live machine geometry and run TensorFlow
                          failure diagnostics.
                        </p>
                      </div>

                      {machines.length > 0 && (
                        <select
                          className="input-field"
                          style={{ width: "260px" }}
                          value={selectedMachine?.id || ""}
                          onChange={(e) => {
                            const found = machines.find(
                              (m) => String(m.id) === e.target.value
                            );
                            setSelectedMachine(found || null);
                            setPrediction(null);
                          }}
                        >
                          {machines.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.machine_code})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="twin-layout">
                      <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
                        <MachineViewer3D
                          machine={selectedMachine}
                          faultyComponent={prediction?.faulty_component || "None"}
                          status={
                            prediction?.predicted_status ||
                            selectedMachine?.status ||
                            "Healthy"
                          }
                          theme={theme}
                        />
                      </div>

                      <form className="glass-card" onSubmit={handleRunPrediction}>
                        <h3 style={{ marginBottom: 6 }}>7-Parameter Sensor Input</h3>
                        <p className="page-subtitle" style={{ marginBottom: 12 }}>
                          Adjust live telemetry and run AI prediction.
                        </p>

                        <div className="sensor-grid">
                          {Object.keys(DEFAULT_SENSORS).map((key) => (
                            <div className="sensor-field" key={key}>
                              <label>{key.replace("_", " ").toUpperCase()}</label>
                              <input
                                type="number"
                                step="any"
                                className="input-field"
                                value={sensors[key]}
                                onChange={(e) =>
                                  setSensors((prev) => ({
                                    ...prev,
                                    [key]: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          ))}
                        </div>

                        <button
                          type="submit"
                          className="btn-primary"
                          style={{ width: "100%" }}
                          disabled={predicting || !selectedMachine}
                        >
                          {predicting
                            ? "Running TensorFlow Model..."
                            : "Run AI Failure Prediction"}
                        </button>

                        {prediction && (
                          <div
                            style={{
                              marginTop: 18,
                              paddingTop: 16,
                              borderTop: "1px solid var(--glass-border)",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                              <span>Health Score</span>
                              <strong>{prediction.health_score}%</strong>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                              <span>Failure Risk</span>
                              <strong>{prediction.failure_probability}%</strong>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span>Faulty Component</span>
                              <strong style={{ color: "var(--accent)" }}>
                                {prediction.faulty_component || "None"}
                              </strong>
                            </div>
                          </div>
                        )}
                      </form>
                    </div>
                  </div>
                )}

                {activeTab !== "dashboard" && activeTab !== "twin" && (
                  <div className="glass-card">
                    <h2 className="page-title" style={{ marginBottom: 8 }}>
                      {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}{" "}
                      <span>Module</span>
                    </h2>
                    <p className="page-subtitle">
                      Ready to build this operator page next!
                    </p>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      )}
    </>
  );
}
