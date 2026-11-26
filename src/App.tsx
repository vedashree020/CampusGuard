
import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowRight, Bell, Building2, Bus,
  CalendarDays, CheckCircle2, ChevronRight, FlaskConical,
  GraduationCap, Home, LayoutDashboard, Network, Play, Plus,
  Settings, ShieldCheck, Users, Wifi, Wrench,
} from "lucide-react";

import { api } from "./services/api";
import DigitalTwin from "./components/DigitalTwin";
import IncidentReportModal, { type Incident } from "./components/IncidentReportModal";
import NotificationCenter from "./components/NotificationCenter";
import type { CampusNotification, NotificationRole } from "./types/notification";
import { analyzeIncident, type IntelligenceReport } from "./engine/campusIntelligence";
import "./index.css";

type Page =
  | "Overview" | "Digital Twin" | "Dependencies" | "Incidents"
  | "Simulations" | "Recovery Planner" | "Notifications"
  | "Faculty Portal" | "Student Portal";

const systems = [
  { name: "Academic", icon: GraduationCap, health: 98, status: "Operational" },
  { name: "Faculty", icon: Users, health: 96, status: "Operational" },
  { name: "Students", icon: Users, health: 99, status: "Operational" },
  { name: "Laboratories", icon: FlaskConical, health: 82, status: "Warning" },
  { name: "Classrooms", icon: Building2, health: 97, status: "Operational" },
  { name: "Examinations", icon: CalendarDays, health: 100, status: "Operational" },
  { name: "Transportation", icon: Bus, health: 94, status: "Operational" },
  { name: "Hostel", icon: Home, health: 98, status: "Operational" },
  { name: "Placement", icon: GraduationCap, health: 95, status: "Operational" },
  { name: "Events", icon: CalendarDays, health: 97, status: "Operational" },
  { name: "Infrastructure", icon: Wrench, health: 91, status: "Operational" },
  { name: "Administration", icon: Building2, health: 99, status: "Operational" },
];

const dependencyGraph: Record<string, string[]> = {
  "Power supply – Block A": ["Academic Block A", "Classrooms A1–A4", "Computer Laboratory"],
  "Academic Block A": ["Scheduled classes", "Faculty timetable"],
  "Classrooms A1–A4": ["Student lectures", "Examination sessions"],
  "Computer Laboratory": ["Practical sessions", "Student lab activities"],
  "Scheduled classes": ["Student lectures"],
  "Faculty timetable": ["Student lectures"],
  "Network – Campus": ["Administration systems", "Online examinations", "Placement portal"],
  "Laboratory equipment": ["Practical sessions", "Student lab activities"],
  "Transport vehicle": ["Student transportation", "Faculty transportation"],
  "Water supply – Hostel": ["Hostel facilities", "Student accommodation"],
};

const incidentSources: Record<string, string> = {
  "Power failure": "Power supply – Block A",
  "Network outage": "Network – Campus",
  "Lab equipment failure": "Laboratory equipment",
  "Water supply failure": "Water supply – Hostel",
  "Transport breakdown": "Transport vehicle",
  "Infrastructure damage": "Academic Block A",
};

const recoverySuggestions: Record<string, string[]> = {
  "Power failure": [
    "Shift affected classes to an available powered classroom.",
    "Move practical sessions to an unaffected laboratory.",
    "Notify faculty and students about the revised timetable.",
  ],
  "Network outage": [
    "Use an unaffected campus network connection if available.",
    "Move online examination activities to an approved connected facility.",
    "Notify administration and placement teams about service disruption.",
  ],
  "Lab equipment failure": [
    "Move the practical session to another suitable laboratory.",
    "Reschedule the affected practical if equipment is unavailable.",
    "Notify the laboratory coordinator and affected students.",
  ],
  "Water supply failure": [
    "Inspect alternate water supply facilities.",
    "Arrange temporary water supply for affected residents.",
    "Notify hostel administration and students.",
  ],
  "Transport breakdown": [
    "Assign an available replacement vehicle.",
    "Adjust pickup schedules for affected routes.",
    "Notify affected students and transport coordinators.",
  ],
  "Infrastructure damage": [
    "Restrict access to the affected area.",
    "Relocate activities to an unaffected suitable building.",
    "Request an infrastructure safety inspection.",
  ],
};

const dependencyEdges = Object.entries(dependencyGraph).flatMap(
  ([source, targets]) => targets.map((target) => ({ source, target }))
);

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function mapIncident(item: any): Incident {
  return {
    id: item.id,
    title: item.title,
    building:
      item.location ||
      item.resource?.building ||
      item.resource?.name ||
      "Campus",
    category: item.category,
    severity: titleCase(item.severity || "MEDIUM"),
    description: item.description,
    reportedAt: item.createdAt
      ? new Date(item.createdAt).toLocaleString()
      : "",
    status: titleCase(item.status || "OPEN"),
  };
}

function mapNotification(item: any): CampusNotification {
  const role = item.recipientRole || "Administration";

  return {
    id: item.id,
    title: item.incident?.title || item.title || "Campus alert",
    severity: titleCase(item.incident?.severity || "MEDIUM"),
    recipientName: item.recipientName || "Campus user",
    role: role as NotificationRole,
    message: item.message,
    createdAt: item.createdAt
      ? new Date(item.createdAt).toLocaleString()
      : "",
    building:
      item.incident?.location ||
      item.incident?.resource?.building ||
      "Campus",
    incidentId: item.incidentId,
    read: item.status !== "UNREAD",
    acknowledged: item.status === "ACKNOWLEDGED",
  };
}

function App() {
  const [intelligenceReport, setIntelligenceReport] =
    useState<IntelligenceReport | null>(null);

  const [activePage, setActivePage] = useState<Page>("Overview");
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [notifications, setNotifications] = useState<CampusNotification[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState("");
  const [simulationRun, setSimulationRun] = useState(false);
  const [recoveryApproved, setRecoveryApproved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const [savingIncident, setSavingIncident] = useState(false);

  // OPEN REPORT FAILURE FORM
  function openIncidentModal() {
    setShowIncidentModal(true);
  }

  function closeIncidentModal() {
    if (!savingIncident) {
      setShowIncidentModal(false);
    }
  }

  // LOAD DATABASE RECORDS
  async function loadCampusData() {
    setLoading(true);
    setConnectionError("");

    try {
      const [incidentData, notificationData] = await Promise.all([
        api.get<any>("/incidents"),
        api.get<any>("/notifications"),
      ]);

      const incidentList = Array.isArray(incidentData)
        ? incidentData
        : incidentData.incidents || [];

      const notificationList = Array.isArray(notificationData)
        ? notificationData
        : notificationData.notifications || [];

      setIncidents(incidentList.map(mapIncident));
      setNotifications(notificationList.map(mapNotification));
    } catch (error) {
      console.error("Could not load CampusGuard data:", error);

      setConnectionError(
        error instanceof Error
          ? error.message
          : "Backend connection failed"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCampusData();
  }, []);

  const selectedIncident = useMemo(
    () => incidents.find((item) => item.id === selectedIncidentId),
    [incidents, selectedIncidentId]
  );

  const operationalSystems = systems.filter(
    (system) => system.status === "Operational"
  ).length;

  const unreadNotifications = notifications.filter(
    (item) => !item.read
  ).length;

  const acknowledgedNotifications = notifications.filter(
    (item) => item.acknowledged
  ).length;

  // SUBMIT REPORT FAILURE AND SAVE TO POSTGRESQL
  async function handleIncidentSubmit(incident: Incident) {
    if (savingIncident) return;

    setSavingIncident(true);
    setConnectionError("");

    try {
      const response = await api.post<any>("/incidents", {
        title: incident.title,
        description: incident.description,
        category: incident.category,
        severity: incident.severity.toUpperCase(),
        location: incident.building,
      });

      // Support either a direct incident response or { incident: ... }.
      const saved = response.incident || response.data || response;

      if (!saved || !saved.id) {
        throw new Error(
          "The server did not return a saved incident. Check the backend POST /api/incidents route."
        );
      }

      const newIncident = mapIncident(saved);

      // Immediately display the newly saved incident.
      setIncidents((previous) => [
        newIncident,
        ...previous.filter((item) => item.id !== newIncident.id),
      ]);

      setSelectedIncidentId(newIncident.id);
      setIntelligenceReport(null);
      setSimulationRun(false);
      setRecoveryApproved(false);

      // Close the form only after successful database save.
      setShowIncidentModal(false);
      setActivePage("Incidents");

      // Load notifications separately so notification failure
      // does not undo a successfully saved incident.
      try {
        const notificationData = await api.get<any>("/notifications");

        const list = Array.isArray(notificationData)
          ? notificationData
          : notificationData.notifications || [];

        setNotifications(list.map(mapNotification));
      } catch (notificationError) {
        console.error(
          "Incident saved, but notifications could not be refreshed:",
          notificationError
        );
      }

      alert("Incident successfully reported and saved to CampusGuard!");
    } catch (error) {
      console.error("Incident submission failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not submit the incident. Check your backend connection."
      );
    } finally {
      setSavingIncident(false);
    }
  }

  // MARK AS READ LOCALLY
  function markNotificationRead(id: string) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }

  // ACKNOWLEDGE NOTIFICATION IN DATABASE
  async function acknowledgeNotification(id: string) {
    try {
      await api.patch(`/notifications/${id}/acknowledge`);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, read: true, acknowledged: true }
            : item
        )
      );
    } catch (error) {
      console.error("Acknowledgement failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not acknowledge notification"
      );
    }
  }

  // RUN SIMULATION
  async function runSimulation() {
    if (!selectedIncident) return;

    try {
      const report = analyzeIncident({
        id: selectedIncident.id,
        title: selectedIncident.title,
        category: selectedIncident.category,
        description: selectedIncident.description,
      });

      await api.post(
        `/incidents/${selectedIncident.id}/simulate`,
        {}
      );

      setIntelligenceReport(report);
      setSimulationRun(true);
      setRecoveryApproved(false);
    } catch (error) {
      console.error("Simulation failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Simulation could not be saved. Check the backend."
      );
    }
  }

  function openSimulation(incident: Incident) {
    setIntelligenceReport(null);
    setSelectedIncidentId(incident.id);
    setSimulationRun(false);
    setRecoveryApproved(false);
    setActivePage("Simulations");
  }

  const currentSource = selectedIncident
    ? incidentSources[selectedIncident.category] ?? "Academic Block A"
    : "";

  const suggestions = selectedIncident
    ? recoverySuggestions[selectedIncident.category] ??
      recoverySuggestions["Infrastructure damage"]
    : [];

  const navItems = [
    { name: "Overview" as Page, icon: LayoutDashboard },
    { name: "Digital Twin" as Page, icon: Building2 },
    { name: "Dependencies" as Page, icon: Network },
    { name: "Incidents" as Page, icon: AlertTriangle },
    { name: "Simulations" as Page, icon: Activity },
    { name: "Recovery Planner" as Page, icon: CheckCircle2 },
    { name: "Notifications" as Page, icon: Bell },
    { name: "Faculty Portal" as Page, icon: GraduationCap },
    { name: "Student Portal" as Page, icon: Users },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h2>CampusGuard</h2>
            <span>INSTITUTIONAL INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                {item.name}

                {item.name === "Notifications" &&
                  unreadNotifications > 0 && (
                    <span className="nav-notification-count">
                      {unreadNotifications}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button type="button" className="nav-item">
            <Settings size={19} /> Settings
          </button>

          <div className="admin-card">
            <div className="avatar">AD</div>
            <div>
              <strong>Administrator</strong>
              <span>Campus Operations</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              CAMPUSGUARD / {activePage.toUpperCase()}
            </span>
            <h1>{activePage}</h1>
          </div>

          <div className="top-actions">
            <span className="live-indicator">
              <i /> DEMO MODE
            </span>

            <button
              type="button"
              className="notification-bell"
              onClick={() => setActivePage("Notifications")}
              title="Open notifications"
            >
              <Bell size={20} />
              {unreadNotifications > 0 && (
                <span className="notification-badge">
                  {unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              className="submit-incident top-report-button"
              onClick={openIncidentModal}
            >
              <Plus size={16} /> Report Failure
            </button>
          </div>
        </header>

        {connectionError && (
          <div className="notice">
            <Wifi size={18} />
            Backend connection issue: {connectionError}

            <button
              type="button"
              className="small-action"
              onClick={() => void loadCampusData()}
            >
              Retry connection
            </button>
          </div>
        )}

        {loading && (
          <div className="notice">
            Connecting to CampusGuard database...
          </div>
        )}

        {/* OVERVIEW */}
        {activePage === "Overview" && (
          <>
            <section className="welcome">
              <div>
                <span className="eyebrow">
                  CAMPUS INTELLIGENCE PLATFORM
                </span>

                <h2>Good evening, Administrator.</h2>

                <p>
                  Monitor your campus, detect operational risks, and
                  prevent cascading failures.
                </p>

                <button
                  type="button"
                  className="submit-incident"
                  onClick={openIncidentModal}
                >
                  <AlertTriangle size={16} /> Report a Failure
                </button>
              </div>

              <div className="welcome-icon">
                <ShieldCheck size={42} />
              </div>
            </section>

            <section className="metrics-grid">
              <Metric
                label="Institutional Health"
                value="96.4%"
                foot="Demo campus health score"
              />
              <Metric
                label="Systems Monitored"
                value="12 / 12"
                foot="Institutional systems"
              />
              <Metric
                label="Reported Incidents"
                value={String(incidents.length).padStart(2, "0")}
                foot="Saved database incidents"
              />
              <Metric
                label="Operational Systems"
                value={`${operationalSystems} / 12`}
                foot="Demo system status"
              />
            </section>

            <section className="section-heading">
              <div>
                <h3>Institutional Systems</h3>
                <p>Current status of campus operations</p>
              </div>
              <span className="demo-tag">DEMO DATA</span>
            </section>

            <SystemGrid />

            <section className="overview-bottom">
              <div className="overview-card">
                <h3>Recent incidents</h3>

                {incidents.length === 0 ? (
                  <p className="muted">
                    No incidents have been reported.
                  </p>
                ) : (
                  incidents.slice(0, 3).map((incident) => (
                    <button
                      type="button"
                      className="recent-incident"
                      key={incident.id}
                      onClick={() => {
                        setSelectedIncidentId(incident.id);
                        setActivePage("Incidents");
                      }}
                    >
                      <AlertTriangle size={17} />
                      <span>{incident.title}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))
                )}
              </div>

              <div className="overview-card">
                <h3>Platform workflow</h3>

                <div className="workflow">
                  <span>1. Model</span>
                  <ArrowRight size={15} />
                  <span>2. Detect</span>
                  <ArrowRight size={15} />
                  <span>3. Simulate</span>
                  <ArrowRight size={15} />
                  <span>4. Recover</span>
                </div>

                <p className="muted">
                  A connected workflow for institutional risk management.
                </p>
              </div>
            </section>

            <section className="overview-card notification-summary">
              <div className="section-heading">
                <div>
                  <h3>Notification summary</h3>
                  <p>Alerts generated for affected campus users</p>
                </div>

                <button
                  type="button"
                  className="small-action"
                  onClick={() => setActivePage("Notifications")}
                >
                  View notifications
                </button>
              </div>

              <div className="metrics-grid">
                <Metric
                  label="Notifications generated"
                  value={String(notifications.length)}
                  foot="Faculty and students"
                />
                <Metric
                  label="Unread notifications"
                  value={String(unreadNotifications)}
                  foot="Awaiting review"
                />
                <Metric
                  label="Acknowledged"
                  value={String(acknowledgedNotifications)}
                  foot="Confirmed alerts"
                />
              </div>
            </section>
          </>
        )}

        {/* DIGITAL TWIN */}
        {activePage === "Digital Twin" && (
          <section className="page-section">
            <div className="page-intro">
              <h2>Campus Digital Twin</h2>
              <p>
                Explore the schematic campus, select buildings and inspect
                their demo operational status.
              </p>
            </div>

            <DigitalTwin />

            <div className="notice">
              <Wifi size={18} />
              This prototype uses a schematic campus model and demo resource
              states. It is not connected to physical sensors.
            </div>
          </section>
        )}

        {/* DEPENDENCIES */}
        {activePage === "Dependencies" && (
          <section className="page-section">
            <div className="page-intro">
              <h2>Institutional Dependency Network</h2>
              <p>
                Each connection represents a possible operational dependency.
                A failure can affect connected activities.
              </p>
            </div>

            <div className="metrics-grid">
              <Metric label="Dependency Nodes" value="20+" foot="Demo model" />
              <Metric
                label="Dependency Links"
                value={String(dependencyEdges.length)}
                foot="Directed relationships"
              />
              <Metric label="Model Type" value="Graph" foot="Breadth-first traversal" />
              <Metric label="Network Status" value="Ready" foot="Simulation model" />
            </div>

            <div className="dependency-list">
              {dependencyEdges.map((edge, index) => (
                <div
                  className="dependency-row"
                  key={`${edge.source}-${edge.target}`}
                >
                  <span className="dependency-node">{edge.source}</span>
                  <ArrowRight size={18} />
                  <span className="dependency-node target">
                    {edge.target}
                  </span>
                  <span className="dependency-number">{index + 1}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* INCIDENTS */}
        {activePage === "Incidents" && (
          <section className="page-section">
            <div className="page-intro page-intro-row">
              <div>
                <h2>Incident Management</h2>
                <p>
                  Reported failures, severity and incident tracking.
                </p>
              </div>

              <button
                type="button"
                className="submit-incident"
                onClick={openIncidentModal}
              >
                <Plus size={16} /> New Incident
              </button>
            </div>

            {incidents.length === 0 ? (
              <div className="empty-incidents">
                <CheckCircle2 size={30} />
                <strong>No incidents reported</strong>
                <p>Use Report Failure to create an incident.</p>

                <button
                  type="button"
                  className="submit-incident"
                  onClick={openIncidentModal}
                >
                  <Plus size={16} /> Report Failure
                </button>
              </div>
            ) : (
              incidents.map((incident) => (
                <article
                  className="incident-history-card"
                  key={incident.id}
                >
                  <div className="incident-icon">
                    <AlertTriangle size={20} />
                  </div>

                  <div className="incident-history-content">
                    <strong>{incident.title}</strong>
                    <p>{incident.description}</p>
                    <span>
                      {incident.id} · {incident.reportedAt}
                    </span>
                  </div>

                  <div className="incident-meta">
                    <span
                      className={`severity-${incident.severity.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>
                    <span>{incident.status}</span>

                    <button
                      type="button"
                      className="small-action"
                      onClick={() => openSimulation(incident)}
                    >
                      Analyse impact
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* SIMULATIONS */}
        {activePage === "Simulations" && (
          <section className="page-section">
            <div className="page-intro">
              <h2>Cascading Failure Simulation</h2>
              <p>
                Select a reported incident and calculate downstream impact
                through the dependency graph.
              </p>
            </div>

            <div className="simulation-panel">
              <label>Select an incident</label>

              <select
                value={selectedIncidentId}
                onChange={(event) => {
                  setSelectedIncidentId(event.target.value);
                  setIntelligenceReport(null);
                  setSimulationRun(false);
                  setRecoveryApproved(false);
                }}
              >
                <option value="">Choose a reported incident</option>

                {incidents.map((incident) => (
                  <option value={incident.id} key={incident.id}>
                    {incident.title}
                  </option>
                ))}
              </select>

              {selectedIncident && (
                <div className="selected-incident-summary">
                  <AlertTriangle size={20} />
                  <div>
                    <strong>{selectedIncident.title}</strong>
                    <p>
                      Severity: {selectedIncident.severity} · Source:{" "}
                      {currentSource}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="primary-action"
                disabled={!selectedIncident}
                onClick={runSimulation}
              >
                <Play size={17} /> Run cascading simulation
              </button>
            </div>

            {simulationRun && intelligenceReport && (
              <div className="simulation-results">
                <div className="result-heading">
                  <div>
                    <h3>Institutional Impact Analysis</h3>
                    <p>{intelligenceReport.summary}</p>
                  </div>
                  <span className="demo-tag">ENGINE ANALYSIS</span>
                </div>

                <div className="metrics-grid">
                  <Metric
                    label="Risk Score"
                    value={`${intelligenceReport.riskScore}/100`}
                    foot="Rule-based risk indicator"
                  />
                  <Metric
                    label="Affected Resources"
                    value={String(intelligenceReport.impacts.length)}
                    foot="Direct and indirect"
                  />
                  <Metric
                    label="Conflicts Detected"
                    value={String(intelligenceReport.conflicts.length)}
                    foot="Potential conflicts"
                  />
                  <Metric
                    label="Recovery Options"
                    value={String(intelligenceReport.recoveryOptions.length)}
                    foot="Candidate solutions"
                  />
                </div>

                <h3>Institutional Dependency Impact</h3>

                {intelligenceReport.impacts.map((impact) => (
                  <div className="impact-row" key={impact.node.id}>
                    <span className="impact-index">
                      {impact.level === "Direct" ? "D" : "I"}
                    </span>
                    <div>
                      <strong>{impact.node.name}</strong>
                      <p className="muted">{impact.reason}</p>
                    </div>
                    <span className="impact-status">{impact.level}</span>
                  </div>
                ))}

                <h3>Detected Conflicts</h3>

                {intelligenceReport.conflicts.length === 0 ? (
                  <p className="muted">
                    No conflicts were detected by the current demo rules.
                  </p>
                ) : (
                  intelligenceReport.conflicts.map((conflict, index) => (
                    <div className="incident-history-card" key={index}>
                      <AlertTriangle size={20} />
                      <div className="incident-history-content">
                        <strong>{conflict.title}</strong>
                        <p>{conflict.description}</p>
                        <span>
                          {conflict.affectedResource} · Rule: {conflict.rule}
                        </span>
                      </div>
                      <span
                        className={`severity-${conflict.severity.toLowerCase()}`}
                      >
                        {conflict.severity}
                      </span>
                    </div>
                  ))
                )}

                <h3>Affected Institutional Domains</h3>

                <div className="systems-grid">
                  {intelligenceReport.affectedDomains.map((domain) => (
                    <article className="system-card" key={domain}>
                      <h4>{domain}</h4>
                      <span className="status warning">
                        Potentially affected
                      </span>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  className="primary-action"
                  onClick={() => setActivePage("Recovery Planner")}
                >
                  View Recovery Options <ArrowRight size={17} />
                </button>

                <p className="notice">
                  Results use the CampusGuard demo dependency graph and
                  sample schedules. Validate real-world assignments before
                  action.
                </p>
              </div>
            )}
          </section>
        )}

        {/* RECOVERY PLANNER */}
        {activePage === "Recovery Planner" && (
          <section className="page-section">
            <div className="page-intro">
              <h2>Recovery Planner</h2>
              <p>
                Review suggested response actions for the selected incident.
                Final decisions remain with the administrator.
              </p>
            </div>

            <div className="simulation-panel">
              <label>Select an incident</label>

              <select
                value={selectedIncidentId}
                onChange={(event) => {
                  setSelectedIncidentId(event.target.value);
                  setIntelligenceReport(null);
                  setSimulationRun(false);
                  setRecoveryApproved(false);
                }}
              >
                <option value="">Choose a reported incident</option>

                {incidents.map((incident) => (
                  <option value={incident.id} key={incident.id}>
                    {incident.title}
                  </option>
                ))}
              </select>
            </div>

            {!selectedIncident ? (
              <div className="empty-incidents">
                <Wrench size={28} />
                <strong>No incident selected</strong>
                <p>
                  Report or select an incident to view recovery suggestions.
                </p>
              </div>
            ) : (
              <div className="recovery-panel">
                <div className="result-heading">
                  <div>
                    <h3>Suggested recovery actions</h3>
                    <p>{selectedIncident.title}</p>
                  </div>
                  <span className="demo-tag">RULE-BASED PLAN</span>
                </div>

                {intelligenceReport ? (
                  intelligenceReport.recoveryOptions.length > 0 ? (
                    intelligenceReport.recoveryOptions.map(
                      (option, index) => (
                        <div
                          className="recovery-action"
                          key={`${option.title}-${index}`}
                        >
                          <span className="impact-index">{index + 1}</span>

                          <div style={{ flex: 1 }}>
                            <strong>{option.title}</strong>
                            <p>{option.description}</p>
                            <strong>
                              Priority score: {option.score}/100
                            </strong>
                            <ul>
                              {option.constraints.map((constraint) => (
                                <li key={constraint}>{constraint}</li>
                              ))}
                            </ul>
                          </div>

                          <span className="status warning">
                            {option.feasible ? "Candidate" : "Unavailable"}
                          </span>
                        </div>
                      )
                    )
                  ) : (
                    <p className="muted">
                      No recovery options were generated. Review the incident
                      and campus resources manually.
                    </p>
                  )
                ) : (
                  <>
                    <p className="notice">
                      Run the cascading simulation first to generate
                      intelligence-based recovery options.
                    </p>

                    {suggestions.map((suggestion, index) => (
                      <div className="recovery-action" key={suggestion}>
                        <span className="impact-index">{index + 1}</span>
                        <p>{suggestion}</p>
                        <CheckCircle2 size={18} />
                      </div>
                    ))}

                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => setActivePage("Simulations")}
                    >
                      <Play size={17} /> Run simulation for recovery options
                    </button>
                  </>
                )}

                <div className="notice">
                  <AlertTriangle size={18} />
                  These are proposed actions, not automatically executed
                  changes. Verify capacity, availability, safety and
                  scheduling before approval.
                </div>

                <button
                  type="button"
                  className="primary-action"
                  disabled={!intelligenceReport}
                  onClick={() => setRecoveryApproved(true)}
                >
                  <CheckCircle2 size={17} /> Approve demo recovery plan
                </button>

                {recoveryApproved && (
                  <div className="approval-message">
                    <CheckCircle2 size={19} />
                    Demo plan marked as approved. No real campus systems
                    have been changed.
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* NOTIFICATIONS */}
        {activePage === "Notifications" && (
          <NotificationCenter
            notifications={notifications}
            audience="All"
            onMarkRead={markNotificationRead}
            onAcknowledge={acknowledgeNotification}
          />
        )}

        {activePage === "Faculty Portal" && (
          <NotificationCenter
            notifications={notifications}
            audience="Faculty"
            onMarkRead={markNotificationRead}
            onAcknowledge={acknowledgeNotification}
          />
        )}

        {activePage === "Student Portal" && (
          <NotificationCenter
            notifications={notifications}
            audience="Student"
            onMarkRead={markNotificationRead}
            onAcknowledge={acknowledgeNotification}
          />
        )}

        <footer>
          CampusGuard · Institutional Digital Twin · Prototype v1.0 · Demo Data
        </footer>
      </main>

      {/* REPORT FAILURE MODAL */}
      {showIncidentModal && (
        <IncidentReportModal
          onClose={closeIncidentModal}
          onSubmit={handleIncidentSubmit}
        />
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  foot,
}: {
  label: string;
  value: string;
  foot: string;
}) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{foot}</div>
    </div>
  );
}

function SystemGrid() {
  return (
    <section className="systems-grid">
      {systems.map((system) => {
        const Icon = system.icon;

        return (
          <article className="system-card" key={system.name}>
            <div className="system-top">
              <div className="system-icon">
                <Icon size={21} />
              </div>

              <span
                className={
                  system.status === "Warning"
                    ? "status warning"
                    : "status"
                }
              >
                {system.status}
              </span>
            </div>

            <h4>{system.name}</h4>

            <div className="system-bottom">
              <strong>{system.health}%</strong>
              <span>Demo health score</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default App;
