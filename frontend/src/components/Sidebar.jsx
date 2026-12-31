import React, { useState } from "react";
import "./Sidebar.css";

const Icons = {
  gear: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.14 12.94a7.49 7.49 0 0 0 .05-.94 7.49 7.49 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.06 7.06 0 0 0-1.63-.94l-.36-2.54a.49.49 0 0 0-.49-.42h-3.84a.49.49 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.49 7.49 0 0 0-.05.94c0 .32.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.4 1.05.71 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.58-.23 1.13-.54 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
    </svg>
  ),
  collapse: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="9" y1="4" x2="9" y2="20" />
    </svg>
  ),
  home: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </svg>
  ),
  cube: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 3 7l9 5 9-5-9-5Z" />
      <path d="M3 7v10l9 5 9-5V7" />
      <path d="M12 12v10" />
    </svg>
  ),
  users: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  alert: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  chart: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16" />
      <path d="M7 20v-6" />
      <path d="M12 20V9" />
      <path d="M17 20v-9" />
    </svg>
  ),
  clock: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 15" />
    </svg>
  ),
  sliders: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="8" x2="20" y2="8" />
      <line x1="4" y1="16" x2="20" y2="16" />
      <circle cx="9" cy="8" r="2" />
      <circle cx="15" cy="16" r="2" />
    </svg>
  ),
  chevron: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  logout: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
};

const ADMIN_TABS = [
  { id: "admin-overview", label: "Overview", icon: "home" },
  { id: "admin-users", label: "Users", icon: "users" },
  { id: "admin-machines", label: "Machines", icon: "cube" },
  { id: "admin-alerts", label: "Alerts", icon: "alert", showBadge: true },
  { id: "admin-reports", label: "Reports", icon: "chart" },
];

const OPERATOR_TABS = [
  { id: "dashboard", label: "Home", icon: "home" },
  { id: "twin", label: "3D Twin", icon: "cube" },
  { id: "machines", label: "Machines", icon: "clock" },
  { id: "alerts", label: "Alerts", icon: "alert", showBadge: true },
  { id: "analytics", label: "Analytics", icon: "chart" },
  { id: "maintenance", label: "Maintenance", icon: "sliders" },
];

export default function Sidebar({
  user,
  activeTab,
  setActiveTab,
  onSelectTab,
  theme = "crimson",
  onToggleTheme,
  onLogout,
  alertCount = 0,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(true);

  const isAdmin = user?.role === "admin";
  const tabs = isAdmin ? ADMIN_TABS : OPERATOR_TABS;
  const displayName = user?.full_name || user?.name || user?.email || "User";

  const selectTab = (id) => {
    if (setActiveTab) setActiveTab(id);
    else if (onSelectTab) onSelectTab(id);
  };

  const chooseTheme = (targetTheme) => {
    if (targetTheme !== theme && onToggleTheme) {
      onToggleTheme();
    }
  };

  return (
    <aside className={`glass-sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Top Brand + Collapse Button */}
      <div className="gs-header">
        {!collapsed && (
          <div className="gs-brand">
            <span className="gs-brand-icon">{Icons.gear}</span>
            <span>PredictAI</span>
          </div>
        )}
        <button
          type="button"
          className="gs-collapse-btn"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((c) => !c)}
        >
          {Icons.collapse}
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="gs-nav">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              title={collapsed ? tab.label : undefined}
              className={`gs-item ${isActive ? "active" : ""}`}
              onClick={() => selectTab(tab.id)}
            >
              <span className="gs-icon">{Icons[tab.icon]}</span>
              {!collapsed && <span className="gs-label">{tab.label}</span>}
              {!collapsed && tab.showBadge && alertCount > 0 && (
                <span className="gs-badge">{alertCount}</span>
              )}
            </button>
          );
        })}

        {/* Expandable Theme Selector (like Deliveries -> Active / Completed) */}
        <button
          type="button"
          title={collapsed ? "Switch Theme" : undefined}
          className={`gs-item ${themeMenuOpen && !collapsed ? "active" : ""}`}
          style={{ marginTop: 6 }}
          onClick={() => {
            if (collapsed) {
              if (onToggleTheme) onToggleTheme();
            } else {
              setThemeMenuOpen((o) => !o);
            }
          }}
        >
          <span className="gs-icon">{Icons.sliders}</span>
          {!collapsed && (
            <>
              <span className="gs-label">Theme</span>
              <span className={`gs-chevron ${themeMenuOpen ? "open" : ""}`}>
                {Icons.chevron}
              </span>
            </>
          )}
        </button>

        {!collapsed && themeMenuOpen && (
          <div className="gs-submenu">
            <button
              type="button"
              className={`gs-subitem ${theme === "crimson" ? "active" : ""}`}
              onClick={() => chooseTheme("crimson")}
            >
              <span className="gs-subdot" />
              <span>Crimson Noir</span>
            </button>
            <button
              type="button"
              className={`gs-subitem ${theme === "violet" ? "active" : ""}`}
              onClick={() => chooseTheme("violet")}
            >
              <span className="gs-subdot" />
              <span>Midnight Violet</span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom User & Logout */}
      <div className="gs-footer">
        {!collapsed && (
          <div className="gs-user-pill">
            <div className="gs-user-name">{displayName}</div>
            <div className="gs-user-role">
              {(user?.role || "operator").toUpperCase()}
            </div>
          </div>
        )}

        <button
          type="button"
          className="gs-item"
          title={collapsed ? "Logout" : undefined}
          onClick={onLogout}
        >
          <span className="gs-icon">{Icons.logout}</span>
          {!collapsed && <span className="gs-label">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
