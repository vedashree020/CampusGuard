
import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export type Incident = {
  id: string;
  title: string;
  building: string;
  category: string;
  severity: string;
  description: string;
  reportedAt: string;
  status: string;
};

type Props = {
  onClose: () => void;
  onSubmit: (incident: Incident) => void;
};

function IncidentReportModal({ onClose, onSubmit }: Props) {
  const [building, setBuilding] = useState("Academic Block A");
  const [category, setCategory] = useState("Power failure");
  const [severity, setSeverity] = useState("High");
  const [description, setDescription] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const incident: Incident = {
      id: `INC-${Date.now()}`,
      title: `${category} - ${building}`,
      building,
      category,
      severity,
      description,
      reportedAt: new Date().toLocaleString(),
      status: "Open",
    };

    onSubmit(incident);
  }

  return (
    <div className="cg-modal-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="cg-incident-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cg-modal-title"
      >
        <header className="cg-modal-header">
          <div className="cg-modal-heading">
            <div className="cg-modal-icon">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h2 id="cg-modal-title">Report Campus Failure</h2>
              <p>Create a new operational incident</p>
            </div>
          </div>

          <button
            type="button"
            className="cg-modal-close"
            onClick={onClose}
            aria-label="Close report form"
          >
            <X size={20} />
          </button>
        </header>

        <form className="cg-incident-form" onSubmit={handleSubmit}>
          <div className="cg-form-field">
            <label htmlFor="cg-building">Campus building</label>
            <select
              id="cg-building"
              value={building}
              onChange={(event) => setBuilding(event.target.value)}
            >
              <option>Academic Block A</option>
              <option>Science &amp; Lab Block</option>
              <option>Administration Block</option>
              <option>Student Residence</option>
            </select>
          </div>

          <div className="cg-form-field">
            <label htmlFor="cg-category">Failure category</label>
            <select
              id="cg-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>Power failure</option>
              <option>Network outage</option>
              <option>Lab equipment failure</option>
              <option>Water supply failure</option>
              <option>Transport breakdown</option>
              <option>Infrastructure damage</option>
            </select>
          </div>

          <div className="cg-form-field">
            <label htmlFor="cg-severity">Severity level</label>
            <select
              id="cg-severity"
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
          </div>

          <div className="cg-form-field">
            <label htmlFor="cg-description">Incident description</label>
            <textarea
              id="cg-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what happened..."
              required
              rows={4}
            />
          </div>

          <footer className="cg-modal-actions">
            <button
              type="button"
              className="cg-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="cg-submit-button">
              Submit incident
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default IncidentReportModal;
