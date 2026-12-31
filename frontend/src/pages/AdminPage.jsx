import React, { useState, useEffect, useCallback } from "react";

const API_BASE = `http://${window.location.hostname}:8000`;

function authHeaders() {
  const token =
    localStorage.getItem("token") || localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) {
    alert("No data available to export yet.");
    return;
  }
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage({
  activeTab = "admin-overview",
  setActiveTab,
  machines = [],
  alerts = [],
  onRefresh,
}) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [backendHint, setBackendHint] = useState("");
  const [alertFilter, setAlertFilter] = useState("all");

  // New User Form
  const [newUser, setNewUser] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "operator",
  });

  // New Machine Form
  const [newMachine, setNewMachine] = useState({
    name: "",
    machine_code: "",
    machine_type: "CNC Mill",
    location: "Plant Floor A",
  });

  const loadAdminData = useCallback(async () => {
    setBackendHint("");
    try {
      const [statsRes, usersRes, predRes] = await Promise.all([
        fetch(`${API_BASE}/admin/stats`, { headers: authHeaders() }),
        fetch(`${API_BASE}/admin/users`, { headers: authHeaders() }),
        fetch(`${API_BASE}/admin/predictions`, { headers: authHeaders() }),
      ]);

      if (statsRes.status === 404) {
        setBackendHint(
          "Restart your backend terminal (Ctrl+C, then run: uvicorn main:app --host 0.0.0.0 --port 8000) to activate /admin endpoints."
        );
      } else if (statsRes.ok) {
        setStats(await statsRes.json());
      }

      if (usersRes.ok) setUsers(await usersRes.json());
      if (predRes.ok) setPredictions(await predRes.json());
    } catch {
      setBackendHint("Cannot reach backend on port 8000.");
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData, activeTab]);

  // --- USER ACTIONS ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/users`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        ...newUser,
        name: newUser.full_name,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.detail || "Could not create user.");
      return;
    }
    setNewUser({ full_name: "", email: "", password: "", role: "operator" });
    loadAdminData();
  };

  const handleToggleRole = async (u) => {
    const nextRole = u.role === "admin" ? "operator" : "admin";
    await fetch(`${API_BASE}/admin/users/${u.id}/role`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ role: nextRole }),
    });
    loadAdminData();
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    await fetch(`${API_BASE}/admin/users/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    loadAdminData();
  };

  // --- MACHINE ACTIONS ---
  const handleAddMachine = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/machines`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(newMachine),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.detail || "Could not add machine.");
      return;
    }
    setNewMachine({
      name: "",
      machine_code: "",
      machine_type: "CNC Mill",
      location: "Plant Floor A",
    });
    if (onRefresh) onRefresh();
    loadAdminData();
  };

  const handleDeleteMachine = async (id) => {
    if (!window.confirm("Delete this machine?")) return;
    await fetch(`${API_BASE}/machines/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (onRefresh) onRefresh();
    loadAdminData();
  };

  // --- ALERT ACTIONS ---
  const handleResolveAlert = async (id) => {
    await fetch(`${API_BASE}/alerts/${id}/resolve`, {
      method: "PATCH",
      headers: authHeaders(),
    });
    if (onRefresh) onRefresh();
    loadAdminData();
  };

  const handleClearResolved = async () => {
    await fetch(`${API_BASE}/alerts/resolved`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (onRefresh) onRefresh();
    loadAdminData();
  };

  const activeAlertsCount = alerts.filter((a) => !a.is_resolved).length;
  const filteredAlerts = alerts.filter((a) => {
    if (alertFilter === "active") return !a.is_resolved;
    if (alertFilter === "resolved") return a.is_resolved;
    return true;
  });

  const kpis = [
    { label: "Total Users", value: stats?.total_users ?? users.length },
    {
      label: "Admins",
      value:
        stats?.total_admins ?? users.filter((u) => u.role === "admin").length,
    },
    { label: "Machines", value: stats?.total_machines ?? machines.length },
    {
      label: "AI Predictions",
      value: stats?.total_predictions ?? predictions.length,
    },
    {
      label: "Active Alerts",
      value: stats?.active_alerts ?? activeAlertsCount,
    },
  ];

  return (
    <div>
      {backendHint && (
        <div
          className="glass-card"
          style={{
            marginBottom: 20,
            padding: "12px 16px",
            borderColor: "rgba(251, 191, 36, 0.45)",
            color: "#fde68a",
            fontSize: "0.88rem",
          }}
        >
          {backendHint}
        </div>
      )}

      {/* 1. ADMIN OVERVIEW */}
      {activeTab === "admin-overview" && (
        <>
          <div className="page-header">
            <div>
              <div className="sidebar-role-tag" style={{ marginBottom: 4 }}>
                ADMIN CONSOLE
              </div>
              <h1 className="page-title">
                System <span>Overview</span>
              </h1>
            </div>
          </div>

          <div className="kpi-grid">
            {kpis.map((item) => (
              <div className="kpi-card" key={item.label}>
                <div className="kpi-label">{item.label}</div>
                <div className="kpi-value">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="glass-card">
            <h3 style={{ marginBottom: 14 }}>Quick Admin Actions</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button
                className="btn-primary"
                onClick={() => setActiveTab && setActiveTab("admin-users")}
              >
                + Add / Manage Users
              </button>
              <button
                className="btn-ghost"
                onClick={() => setActiveTab && setActiveTab("admin-machines")}
              >
                Manage Machines
              </button>
              <button
                className="btn-ghost"
                onClick={() => setActiveTab && setActiveTab("admin-alerts")}
              >
                Review Active Alerts
              </button>
              <button
                className="btn-ghost"
                onClick={() => setActiveTab && setActiveTab("admin-reports")}
              >
                Export CSV Reports
              </button>
            </div>
          </div>
        </>
      )}

      {/* 2. USER MANAGEMENT */}
      {activeTab === "admin-users" && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">
                User <span>Management</span>
              </h1>
              <p className="page-subtitle">
                Create operators or admins and control role permissions.
              </p>
            </div>
          </div>

          <form
            className="glass-card"
            onSubmit={handleCreateUser}
            style={{ marginBottom: 22 }}
          >
            <h3 style={{ marginBottom: 14 }}>Create New User</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
              }}
            >
              <input
                className="input-field"
                placeholder="Full Name"
                value={newUser.full_name}
                onChange={(e) =>
                  setNewUser({ ...newUser, full_name: e.target.value })
                }
                required
              />
              <input
                className="input-field"
                type="email"
                placeholder="Email Address"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                required
              />
              <input
                className="input-field"
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                required
              />
              <select
                className="input-field"
                value={newUser.role}
                onChange={(e) =>
                  setNewUser({ ...newUser, role: e.target.value })
                }
              >
                <option value="operator">Operator</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" className="btn-primary">
                + Create User
              </button>
            </div>
          </form>

          <div className="glass-card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ color: "var(--text-muted)" }}>
                      No users loaded yet.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.full_name || u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span
                          className={`badge ${
                            u.role === "admin"
                              ? "badge-warning"
                              : "badge-healthy"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td style={{ display: "flex", gap: 8 }}>
                        <button
                          className="btn-ghost"
                          onClick={() => handleToggleRole(u)}
                        >
                          Switch Role
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteUser(u.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 3. MACHINE REGISTRY */}
      {activeTab === "admin-machines" && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">
                Machine <span>Registry</span>
              </h1>
              <p className="page-subtitle">
                Register plant machinery with unique codes for 3D monitoring.
              </p>
            </div>
          </div>

          <form
            className="glass-card"
            onSubmit={handleAddMachine}
            style={{ marginBottom: 22 }}
          >
            <h3 style={{ marginBottom: 14 }}>Register Machine</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
              }}
            >
              <input
                className="input-field"
                placeholder="Machine Name (e.g. Hydraulic Press 1)"
                value={newMachine.name}
                onChange={(e) =>
                  setNewMachine({ ...newMachine, name: e.target.value })
                }
                required
              />
              <input
                className="input-field"
                placeholder="Code (e.g. MCH-101)"
                value={newMachine.machine_code}
                onChange={(e) =>
                  setNewMachine({ ...newMachine, machine_code: e.target.value })
                }
                required
              />
              <input
                className="input-field"
                placeholder="Type (e.g. CNC Mill)"
                value={newMachine.machine_type}
                onChange={(e) =>
                  setNewMachine({ ...newMachine, machine_type: e.target.value })
                }
                required
              />
              <input
                className="input-field"
                placeholder="Location"
                value={newMachine.location}
                onChange={(e) =>
                  setNewMachine({ ...newMachine, location: e.target.value })
                }
                required
              />
              <button type="submit" className="btn-primary">
                + Add Machine
              </button>
            </div>
          </form>

          <div className="glass-card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {machines.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ color: "var(--text-muted)" }}>
                      No machines registered yet.
                    </td>
                  </tr>
                ) : (
                  machines.map((m) => (
                    <tr key={m.id}>
                      <td>{m.machine_code}</td>
                      <td>{m.name}</td>
                      <td>{m.machine_type}</td>
                      <td>{m.location}</td>
                      <td>
                        <span
                          className={`badge ${
                            m.status === "Critical"
                              ? "badge-critical"
                              : m.status === "Warning"
                              ? "badge-warning"
                              : "badge-healthy"
                          }`}
                        >
                          {m.status || "Healthy"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteMachine(m.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 4. ALERTS CONTROL */}
      {activeTab === "admin-alerts" && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">
                Alerts <span>Control</span>
              </h1>
              <p className="page-subtitle">
                Review and resolve AI-triggered machine warnings.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {["all", "active", "resolved"].map((f) => (
                <button
                  key={f}
                  className={alertFilter === f ? "btn-primary" : "btn-ghost"}
                  onClick={() => setAlertFilter(f)}
                >
                  {f.toUpperCase()}
                </button>
              ))}
              <button className="btn-danger" onClick={handleClearResolved}>
                Clear Resolved
              </button>
            </div>
          </div>

          <div className="glass-card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ color: "var(--text-muted)" }}>
                      No alerts match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <span
                          className={`badge ${
                            a.severity === "Critical"
                              ? "badge-critical"
                              : "badge-warning"
                          }`}
                        >
                          {a.severity || "Warning"}
                        </span>
                      </td>
                      <td>{a.message}</td>
                      <td>{a.is_resolved ? "Resolved" : "Active"}</td>
                      <td>
                        {!a.is_resolved && (
                          <button
                            className="btn-ghost"
                            onClick={() => handleResolveAlert(a.id)}
                          >
                            Mark Resolved
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 5. REPORTS & EXPORT */}
      {activeTab === "admin-reports" && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">
                Reports &amp; <span>Export</span>
              </h1>
              <p className="page-subtitle">
                Download live PostgreSQL tables as CSV files for project reports.
              </p>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="glass-card">
              <div className="kpi-label">Users Dataset</div>
              <div className="kpi-value" style={{ marginBottom: 14 }}>
                {users.length}
              </div>
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => downloadCSV("predictai_users.csv", users)}
              >
                Export Users CSV
              </button>
            </div>

            <div className="glass-card">
              <div className="kpi-label">Machines Fleet</div>
              <div className="kpi-value" style={{ marginBottom: 14 }}>
                {machines.length}
              </div>
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => downloadCSV("predictai_machines.csv", machines)}
              >
                Export Machines CSV
              </button>
            </div>

            <div className="glass-card">
              <div className="kpi-label">AI Predictions Log</div>
              <div className="kpi-value" style={{ marginBottom: 14 }}>
                {predictions.length}
              </div>
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() =>
                  downloadCSV("predictai_predictions.csv", predictions)
                }
              >
                Export Predictions CSV
              </button>
            </div>

            <div className="glass-card">
              <div className="kpi-label">Alerts History</div>
              <div className="kpi-value" style={{ marginBottom: 14 }}>
                {alerts.length}
              </div>
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => downloadCSV("predictai_alerts.csv", alerts)}
              >
                Export Alerts CSV
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
