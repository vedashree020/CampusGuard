
import { useState } from "react";
import {
  Building2,
  FlaskConical,
  GraduationCap,
  Home,
  MapPin,
  Wifi,
  Zap,
} from "lucide-react";

const buildings = [
  {
    id: "A",
    name: "Academic Block A",
    type: "Classrooms",
    x: 55,
    y: 55,
    icon: GraduationCap,
    status: "Operational",
    details: "12 classrooms · 640 student capacity",
  },
  {
    id: "B",
    name: "Science & Lab Block",
    type: "Laboratories",
    x: 350,
    y: 55,
    icon: FlaskConical,
    status: "Warning",
    details: "6 laboratories · 180 student capacity",
  },
  {
    id: "C",
    name: "Administration Block",
    type: "Administration",
    x: 55,
    y: 245,
    icon: Building2,
    status: "Operational",
    details: "Admissions · Finance · Management",
  },
  {
    id: "D",
    name: "Student Residence",
    type: "Hostel",
    x: 350,
    y: 245,
    icon: Home,
    status: "Operational",
    details: "Residential facilities · 320 capacity",
  },
];

function DigitalTwin() {
  const [selected, setSelected] = useState("A");

  const selectedBuilding = buildings.find(
    (building) => building.id === selected
  );

  return (
    <section id="digital-twin" className="twin-section">
      <div className="twin-heading">
        <div>
          <h3>Campus Digital Twin</h3>
          <p>Visual model of campus buildings and operational resources</p>
        </div>
        <span className="twin-live"><i /> MODEL ACTIVE</span>
      </div>

      <div className="twin-layout">
        <div className="campus-map">
          <div className="map-label">
            <MapPin size={14} />
            CAMPUS SITE PLAN
          </div>

          <svg
            className="campus-svg"
            viewBox="0 0 650 440"
            role="img"
            aria-label="Schematic campus map showing four buildings"
          >
            <defs>
              <pattern
                id="grid"
                width="25"
                height="25"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 25 0 L 0 0 0 25"
                  fill="none"
                  stroke="#e7edf4"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="650" height="440" fill="#f7f9fc" />
            <rect width="650" height="440" fill="url(#grid)" />

            <path
              d="M 20 210 H 630 M 310 20 V 420"
              stroke="#d8e0eb"
              strokeWidth="35"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 20 210 H 630 M 310 20 V 420"
              stroke="white"
              strokeWidth="2"
              strokeDasharray="10 9"
              fill="none"
            />

            {buildings.map((building) => {
              const Icon = building.icon;
              const active = selected === building.id;
              const warning = building.status === "Warning";

              return (
                <g
                  key={building.id}
                  transform={`translate(${building.x}, ${building.y})`}
                  onClick={() => setSelected(building.id)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x="0"
                    y="0"
                    width="210"
                    height="115"
                    rx="13"
                    fill={active ? "#e3edff" : "white"}
                    stroke={warning ? "#e8a53b" : active ? "#477bd0" : "#d9e2ee"}
                    strokeWidth={active ? "3" : "1.5"}
                  />
                  <rect
                    x="0"
                    y="0"
                    width="210"
                    height="8"
                    rx="5"
                    fill={warning ? "#e8a53b" : "#477bd0"}
                  />
                  <foreignObject x="15" y="25" width="34" height="34">
                    <div className="map-building-icon">
                      <Icon size={22} />
                    </div>
                  </foreignObject>
                  <text x="15" y="78" className="map-building-title">
                    {building.name}
                  </text>
                  <text x="15" y="96" className="map-building-subtitle">
                    {building.type}
                  </text>
                  <circle
                    cx="190"
                    cy="28"
                    r="6"
                    fill={warning ? "#e8a53b" : "#1aa77b"}
                  />
                </g>
              );
            })}

            <g transform="translate(500, 385)">
              <circle r="5" fill="#1aa77b" />
              <text x="12" y="4" className="map-legend-text">Operational</text>
              <circle cx="0" cy="23" r="5" fill="#e8a53b" />
              <text x="12" y="27" className="map-legend-text">Warning</text>
            </g>
          </svg>

          <div className="map-note">
            <span>SCHEMATIC CAMPUS MODEL</span>
            <span>DEMO DATA · NOT A REAL CAMPUS MAP</span>
          </div>
        </div>

        <aside className="building-details">
          <span className="detail-label">SELECTED BUILDING</span>

          {selectedBuilding && (
            <>
              <div className="detail-icon">
                <selectedBuilding.icon size={25} />
              </div>
              <h4>{selectedBuilding.name}</h4>
              <p>{selectedBuilding.details}</p>

              <div className="detail-divider" />

              <div className="detail-row">
                <span>Building ID</span>
                <strong>{selectedBuilding.id}</strong>
              </div>
              <div className="detail-row">
                <span>Category</span>
                <strong>{selectedBuilding.type}</strong>
              </div>
              <div className="detail-row">
                <span>Current status</span>
                <strong
                  className={
                    selectedBuilding.status === "Warning"
                      ? "detail-warning"
                      : "detail-good"
                  }
                >
                  {selectedBuilding.status}
                </strong>
              </div>

              <div className="detail-divider" />

              <div className="resource-heading">Connected infrastructure</div>
              <div className="resource-item">
                <Zap size={16} /> Power supply
                <span>Connected</span>
              </div>
              <div className="resource-item">
                <Wifi size={16} /> Network
                <span>Connected</span>
              </div>

              <div className="building-selector">
                <span>SELECT A BUILDING</span>
                <div>
                  {buildings.map((building) => (
                    <button
                      key={building.id}
                      className={selected === building.id ? "selected" : ""}
                      onClick={() => setSelected(building.id)}
                    >
                      {building.id}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

export default DigitalTwin;
