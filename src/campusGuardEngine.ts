
export type CampusSystem =
  | "Infrastructure"
  | "Academic"
  | "Faculty"
  | "Students"
  | "Classrooms"
  | "Laboratories"
  | "Examinations"
  | "Transportation"
  | "Hostels"
  | "Placements"
  | "Events"
  | "Administration";

export type Severity = "Low" | "Medium" | "High" | "Critical";

export interface CampusNode {
  id: string;
  name: string;
  system: CampusSystem;
  status: "Operational" | "Disrupted";
  description: string;
}

export interface CampusDependency {
  from: string;
  to: string;
  reason: string;
}

export interface CampusIncident {
  id: string;
  title: string;
  location: string;
  severity: Severity;
  description: string;
  affectedNode: string;
}

export interface Impact {
  nodeId: string;
  name: string;
  system: CampusSystem;
  reason: string;
  level: number;
}

export interface RecoveryAction {
  title: string;
  description: string;
  affectedSystem: CampusSystem;
  priority: number;
}

export interface IntelligenceReport {
  incident: CampusIncident;
  impacts: Impact[];
  recoveryActions: RecoveryAction[];
  affectedSystems: CampusSystem[];
  healthScore: number;
  summary: string;
}

// COLLEGE DIGITAL TWIN

export const campusNodes: CampusNode[] = [
  { id: "power", name: "Power Supply", system: "Infrastructure", status: "Operational", description: "Main electrical supply" },
  { id: "blockA", name: "Academic Block A", system: "Classrooms", status: "Operational", description: "Teaching classrooms" },
  { id: "classes", name: "Class Timetable", system: "Academic", status: "Operational", description: "Scheduled lectures" },
  { id: "faculty", name: "Faculty Timetable", system: "Faculty", status: "Operational", description: "Faculty teaching schedules" },
  { id: "students", name: "Student Lectures", system: "Students", status: "Operational", description: "Student academic sessions" },
  { id: "labs", name: "Computer Laboratories", system: "Laboratories", status: "Operational", description: "Practical lab sessions" },
  { id: "exams", name: "Examination Hall", system: "Examinations", status: "Operational", description: "Examination operations" },
  { id: "transport", name: "Campus Transport", system: "Transportation", status: "Operational", description: "Student and staff buses" },
  { id: "hostel", name: "Hostel Facilities", system: "Hostels", status: "Operational", description: "Hostel services" },
  { id: "placement", name: "Placement Centre", system: "Placements", status: "Operational", description: "Recruitment activities" },
  { id: "events", name: "Campus Events", system: "Events", status: "Operational", description: "Institutional events" },
  { id: "admin", name: "Administration", system: "Administration", status: "Operational", description: "Campus administration" }
];

// CONNECTIONS BETWEEN SYSTEMS

export const campusDependencies: CampusDependency[] = [
  { from: "power", to: "blockA", reason: "Classrooms require electricity" },
  { from: "power", to: "labs", reason: "Laboratory equipment requires electricity" },
  { from: "power", to: "hostel", reason: "Hostel facilities require electricity" },
  { from: "power", to: "exams", reason: "Examination facilities require electricity" },
  { from: "power", to: "placement", reason: "Placement systems require electricity" },
  { from: "power", to: "events", reason: "Event facilities require electricity" },
  { from: "blockA", to: "classes", reason: "Classes require available classrooms" },
  { from: "classes", to: "faculty", reason: "Classes require faculty availability" },
  { from: "classes", to: "students", reason: "Classes determine student lectures" },
  { from: "labs", to: "students", reason: "Students attend practical sessions" },
  { from: "blockA", to: "exams", reason: "Examinations require suitable rooms" },
  { from: "transport", to: "students", reason: "Students depend on campus transport" },
  { from: "hostel", to: "students", reason: "Hostel facilities support resident students" },
  { from: "placement", to: "students", reason: "Students attend placement activities" },
  { from: "events", to: "transport", reason: "Events can increase transport demand" },
  { from: "admin", to: "classes", reason: "Administration coordinates academic schedules" }
];

// CASCADING DISRUPTION ENGINE

export function analyzeCampusIncident(
  incident: CampusIncident
): IntelligenceReport {
  const impacts: Impact[] = [];
  const visited = new Set<string>();

  const root = campusNodes.find(
    node => node.id === incident.affectedNode
  );

  if (!root) {
    throw new Error("Incident target was not found in the campus digital twin.");
  }

  visited.add(root.id);

  function propagate(nodeId: string, level: number) {
    const connections = campusDependencies.filter(
      dependency => dependency.from === nodeId
    );

    for (const connection of connections) {
      if (visited.has(connection.to)) continue;

      visited.add(connection.to);

      const node = campusNodes.find(
        item => item.id === connection.to
      );

      if (!node) continue;

      impacts.push({
        nodeId: node.id,
        name: node.name,
        system: node.system,
        reason: connection.reason,
        level
      });

      propagate(node.id, level + 1);
    }
  }

  propagate(incident.affectedNode, 1);

  const affectedSystems = [
    ...new Set(impacts.map(item => item.system))
  ];

  const recoveryActions = generateRecoveryActions(impacts);

  const severityPenalty: Record<Severity, number> = {
    Low: 10,
    Medium: 20,
    High: 30,
    Critical: 40
  };

  const healthScore = Math.max(
    0,
    100 - severityPenalty[incident.severity] -
      impacts.length * 5
  );

  return {
    incident,
    impacts,
    recoveryActions,
    affectedSystems,
    healthScore,
    summary:
      `${impacts.length} connected operational areas may be affected across ${affectedSystems.length} institutional systems.`
  };
}

// RECOVERY PLANNER

function generateRecoveryActions(
  impacts: Impact[]
): RecoveryAction[] {
  const systems = new Set(impacts.map(item => item.system));

  const actions: RecoveryAction[] = [];

  if (systems.has("Classrooms") || systems.has("Academic")) {
    actions.push({
      title: "Reallocate classrooms",
      description: "Move affected classes to available classrooms and update the timetable.",
      affectedSystem: "Academic",
      priority: 1
    });
  }

  if (systems.has("Faculty")) {
    actions.push({
      title: "Reassign faculty schedules",
      description: "Identify available faculty and resolve teaching timetable conflicts.",
      affectedSystem: "Faculty",
      priority: 2
    });
  }

  if (systems.has("Laboratories")) {
    actions.push({
      title: "Reschedule laboratory sessions",
      description: "Move practical sessions to available laboratories.",
      affectedSystem: "Laboratories",
      priority: 1
    });
  }

  if (systems.has("Examinations")) {
    actions.push({
      title: "Find alternative examination halls",
      description: "Check room availability and relocate affected examinations.",
      affectedSystem: "Examinations",
      priority: 1
    });
  }

  if (systems.has("Students")) {
    actions.push({
      title: "Notify affected students",
      description: "Send updated class and examination information to affected students.",
      affectedSystem: "Students",
      priority: 2
    });
  }

  if (systems.has("Transportation")) {
    actions.push({
      title: "Adjust transportation",
      description: "Review bus routes and communicate revised transport arrangements.",
      affectedSystem: "Transportation",
      priority: 2
    });
  }

  if (systems.has("Hostels")) {
    actions.push({
      title: "Activate hostel contingency",
      description: "Coordinate backup power and essential hostel services.",
      affectedSystem: "Hostels",
      priority: 1
    });
  }

  if (systems.has("Placements")) {
    actions.push({
      title: "Protect placement schedules",
      description: "Coordinate alternative interview rooms and notify recruiters.",
      affectedSystem: "Placements",
      priority: 2
    });
  }

  if (systems.has("Events")) {
    actions.push({
      title: "Relocate campus events",
      description: "Check alternative venues and update event participants.",
      affectedSystem: "Events",
      priority: 2
    });
  }

  actions.push({
    title: "Coordinate incident response",
    description: "Assign an administrator to monitor the incident and approve recovery actions.",
    affectedSystem: "Administration",
    priority: 1
  });

  return actions.sort((a, b) => a.priority - b.priority);
}

// DEMO INCIDENT

export const demoPowerFailure: CampusIncident = {
  id: "INC-001",
  title: "Power Failure - Academic Block A",
  location: "Academic Block A",
  severity: "High",
  description: "Main power supply failure detected.",
  affectedNode: "power"
};
