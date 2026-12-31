export default function DashboardPage({ machines, alerts, onOpen3D }) {
  const total = machines.length;
  const healthy = machines.filter((m) => m.status === "Healthy").length;
  const atRisk = machines.filter((m) => m.status !== "Healthy").length;
  const activeAlerts = alerts.filter((a) => !a.is_resolved).length;

  const kpis = [
    { label: "Total Machines", value: total, color: "var(--accent-cyan)" },
    { label: "Healthy Machines", value: healthy, color: "var(--ok)" },
    { label: "Warning / Critical", value: atRisk, color: "var(--crit)" },
    { label: "Active Alerts", value: activeAlerts, color: "var(--warn)" },
  ];

  const statusColor = (status) => {
    if (status === "Critical") return "var(--crit)";
    if (status === "Warning") return "var(--warn)";
    return "var(--ok)";
  };

  return (
    <div>
      <div style={{ marginBottom: "22px" }}>
        <div style={{ fontSize: "11px", letterSpacing: "0.18em", color: "var(--accent-cyan)", textTransform: "uppercase", fontWeight: 700 }}>
          Plant Telemetry
        </div>
        <h1 style={{ margin: "4px 0 0", fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>
          Overview Dashboard
        </h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "22px" }}>
        {kpis.map((kpi) => (
          <div key={kpi.label} className="glass-card" style={{ padding: "20px" }}>
            <div style={{ fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)" }}>
              {kpi.label}
            </div>
            <div style={{ fontSize: "34px", fontWeight: 800, color: kpi.color, marginTop: "8px", fontVariantNumeric: "tabular-nums" }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "20px" }}>
        <div className="glass-panel" style={{ padding: "20px" }}>
          <h3 style={{ marginTop: 0, fontSize: "16px" }}>Machine Fleet Status</h3>
          {machines.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No machines added yet. Open 3D Digital Twin or Machines to add one.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--glass-border)", color: "var(--text-muted)", textAlign: "left", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  <th style={{ padding: "10px 0" }}>Code</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {machines.map((m) => (
                  <tr key={m.id} style={{ borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
                    <td style={{ padding: "12px 0", color: "var(--accent-cyan)", fontWeight: 600 }}>{m.machine_code}</td>
                    <td>{m.name}</td>
                    <td style={{ color: "var(--text-muted)" }}>{m.location}</td>
                    <td>
                      <span style={{ color: statusColor(m.status), fontWeight: 700 }}>● {m.status}</span>
                    </td>
                    <td>
                      <button onClick={() => onOpen3D(m.id)} className="btn-ghost" style={{ padding: "6px 12px", fontSize: "12px" }}>
                        Inspect 3D →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="glass-panel" style={{ padding: "20px" }}>
          <h3 style={{ marginTop: 0, fontSize: "16px" }}>Latest Alerts</h3>
          {alerts.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No alerts triggered yet.</p>
          ) : (
            alerts.slice(0, 6).map((a) => (
              <div
                key={a.id}
                style={{
                  padding: "11px 12px",
                  marginBottom: "10px",
                  borderRadius: "10px",
                  background: "rgba(15, 23, 42, 0.7)",
                  border: "1px solid var(--glass-border)",
                  borderLeft: `3px solid ${a.severity === "Critical" ? "var(--crit)" : "var(--warn)"}`,
                  fontSize: "13px",
                }}
              >
                <strong>{a.alert_type}</strong>
                <div style={{ color: "#cbd5e1", marginTop: "3px" }}>{a.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
