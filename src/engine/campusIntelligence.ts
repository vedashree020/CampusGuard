
export type CampusDomain =
  | "Academic"
  | "Faculty"
  | "Students"
  | "Laboratories"
  | "Classrooms"
  | "Examinations"
  | "Transportation"
  | "Hostel"
  | "Placement"
  | "Events"
  | "Infrastructure"
  | "Administration";

export interface CampusNode {
  id: string;
  name: string;
  domain: CampusDomain;
  capacity?: number;
}

export interface Impact {
  node: CampusNode;
  level: "Direct" | "Indirect";
  reason: string;
}

export interface Conflict {
  title: string;
  severity: "High" | "Medium" | "Low";
  description: string;
  affectedResource: string;
  rule: string;
}

export interface RecoveryOption {
  title: string;
  description: string;
  score: number;
  constraints: string[];
  feasible: boolean;
}

export interface IntelligenceReport {
  incidentTitle: string;
  source: string;
  impacts: Impact[];
  conflicts: Conflict[];
  recoveryOptions: RecoveryOption[];
  affectedDomains: CampusDomain[];
  riskScore: number;
  summary: string;
}

// --------------------------------------------------
// 1. CAMPUS RESOURCE MODEL
// --------------------------------------------------

export const campusNodes: CampusNode[] = [
  { id: "power-a", name: "Academic Block A Power", domain: "Infrastructure" },
  { id: "network", name: "Campus Network", domain: "Infrastructure" },
  { id: "infrastructure", name: "Campus Infrastructure", domain: "Infrastructure" },

  { id: "room-a101", name: "Room A101", domain: "Classrooms", capacity: 60 },
  { id: "room-a102", name: "Room A102", domain: "Classrooms", capacity: 60 },
  { id: "room-b201", name: "Room B201", domain: "Classrooms", capacity: 45 },
  { id: "room-c301", name: "Room C301", domain: "Classrooms", capacity: 70 },
  { id: "room-c302", name: "Room C302", domain: "Classrooms", capacity: 60 },

  { id: "lab-a", name: "Computer Laboratory A", domain: "Laboratories", capacity: 30 },
  { id: "lab-b", name: "Science Laboratory B", domain: "Laboratories", capacity: 25 },
  { id: "lab-c", name: "Computer Laboratory C", domain: "Laboratories", capacity: 35 },
  { id: "lab-d", name: "Science Laboratory D", domain: "Laboratories", capacity: 30 },

  { id: "faculty-1", name: "Dr. Ananya Rao", domain: "Faculty" },
  { id: "faculty-2", name: "Prof. Kiran Kumar", domain: "Faculty" },

  { id: "students-1", name: "Computer Science Students", domain: "Students" },
  { id: "students-2", name: "Science Students", domain: "Students" },

  { id: "exam", name: "Examination Sessions", domain: "Examinations" },
  { id: "transport", name: "Student Transport", domain: "Transportation" },
  { id: "hostel", name: "Student Hostel", domain: "Hostel" },
  { id: "placement", name: "Placement Portal", domain: "Placement" },
  { id: "events", name: "Campus Events", domain: "Events" },
  { id: "admin", name: "Campus Administration", domain: "Administration" },
];

// --------------------------------------------------
// 2. INSTITUTIONAL DEPENDENCY GRAPH
// --------------------------------------------------

interface Dependency {
  from: string;
  to: string;
  reason: string;
}

export const campusDependencies: Dependency[] = [
  {
    from: "power-a",
    to: "room-a101",
    reason: "Electricity required for classroom operations",
  },
  {
    from: "power-a",
    to: "room-a102",
    reason: "Electricity required for classroom operations",
  },
  {
    from: "power-a",
    to: "lab-a",
    reason: "Laboratory equipment requires electricity",
  },
  {
    from: "power-a",
    to: "lab-b",
    reason: "Laboratory equipment requires electricity",
  },

  {
    from: "room-a101",
    to: "faculty-1",
    reason: "Faculty teaching assignment",
  },
  {
    from: "room-a101",
    to: "students-1",
    reason: "Student timetable assignment",
  },
  {
    from: "room-a102",
    to: "faculty-2",
    reason: "Faculty teaching assignment",
  },
  {
    from: "room-a102",
    to: "students-1",
    reason: "Student timetable assignment",
  },

  {
    from: "lab-a",
    to: "students-1",
    reason: "Computer practical sessions",
  },
  {
    from: "lab-b",
    to: "students-2",
    reason: "Science practical sessions",
  },
  {
    from: "lab-a",
    to: "faculty-1",
    reason: "Laboratory supervision",
  },
  {
    from: "lab-b",
    to: "faculty-2",
    reason: "Laboratory supervision",
  },

  {
    from: "room-a101",
    to: "exam",
    reason: "Examination room allocation",
  },

  {
    from: "network",
    to: "admin",
    reason: "Administration requires network connectivity",
  },
  {
    from: "network",
    to: "exam",
    reason: "Online examinations require connectivity",
  },
  {
    from: "network",
    to: "placement",
    reason: "Placement portal requires connectivity",
  },

  {
    from: "transport",
    to: "students-1",
    reason: "Student arrival dependency",
  },
  {
    from: "transport",
    to: "students-2",
    reason: "Student arrival dependency",
  },

  {
    from: "hostel",
    to: "students-1",
    reason: "Student accommodation services",
  },
  {
    from: "hostel",
    to: "students-2",
    reason: "Student accommodation services",
  },

  {
    from: "placement",
    to: "students-1",
    reason: "Placement activities",
  },
  {
    from: "events",
    to: "students-1",
    reason: "Campus event participation",
  },

  {
    from: "admin",
    to: "faculty-1",
    reason: "Institutional coordination",
  },
  {
    from: "admin",
    to: "faculty-2",
    reason: "Institutional coordination",
  },

  {
    from: "infrastructure",
    to: "room-a101",
    reason: "Building infrastructure supports classroom operations",
  },
  {
    from: "infrastructure",
    to: "room-a102",
    reason: "Building infrastructure supports classroom operations",
  },
];

// --------------------------------------------------
// 3. SAMPLE TIMETABLE
// --------------------------------------------------

interface DemoSchedule {
  activity: string;
  room: string;
  faculty: string;
  students: string;
  capacity: number;
  time: string;
  requiresPower: boolean;
  requiresLab: boolean;
}

const schedules: DemoSchedule[] = [
  {
    activity: "Computer Science Lecture",
    room: "A101",
    faculty: "Dr. Ananya Rao",
    students: "Computer Science Students",
    capacity: 60,
    time: "09:00-10:00",
    requiresPower: true,
    requiresLab: false,
  },
  {
    activity: "Programming Lecture",
    room: "A102",
    faculty: "Prof. Kiran Kumar",
    students: "Computer Science Students",
    capacity: 55,
    time: "09:00-10:00",
    requiresPower: true,
    requiresLab: false,
  },
  {
    activity: "Computer Practical",
    room: "LAB-A",
    faculty: "Dr. Ananya Rao",
    students: "Computer Science Students",
    capacity: 30,
    time: "10:00-12:00",
    requiresPower: true,
    requiresLab: true,
  },
  {
    activity: "Science Practical",
    room: "LAB-B",
    faculty: "Prof. Kiran Kumar",
    students: "Science Students",
    capacity: 25,
    time: "10:00-12:00",
    requiresPower: true,
    requiresLab: true,
  },
  {
    activity: "Examination Session",
    room: "A101",
    faculty: "Dr. Ananya Rao",
    students: "Computer Science Students",
    capacity: 60,
    time: "13:00-14:00",
    requiresPower: true,
    requiresLab: false,
  },
];

// --------------------------------------------------
// 4. AVAILABLE REPLACEMENT RESOURCES
// --------------------------------------------------

interface RecoveryRoom {
  name: string;
  capacity: number;
  powered: boolean;
  laboratory: boolean;
}

const recoveryRooms: RecoveryRoom[] = [
  { name: "A102", capacity: 60, powered: true, laboratory: false },
  { name: "B201", capacity: 45, powered: true, laboratory: false },
  { name: "C301", capacity: 70, powered: true, laboratory: false },
  { name: "C302", capacity: 60, powered: true, laboratory: false },
  { name: "LAB-A", capacity: 30, powered: true, laboratory: true },
  { name: "LAB-B", capacity: 25, powered: true, laboratory: true },
  { name: "LAB-C", capacity: 35, powered: true, laboratory: true },
  { name: "LAB-D", capacity: 30, powered: true, laboratory: true },
];

// --------------------------------------------------
// 5. INCIDENT CLASSIFICATION
// --------------------------------------------------

type IncidentType =
  | "power"
  | "network"
  | "transport"
  | "water"
  | "equipment"
  | "infrastructure";

function classifyIncident(
  category: string,
  description: string
): IncidentType {
  const value = `${category} ${description}`.toLowerCase();

  if (value.includes("network") || value.includes("internet")) {
    return "network";
  }

  if (value.includes("transport") || value.includes("vehicle") || value.includes("bus")) {
    return "transport";
  }

  if (value.includes("water") || value.includes("hostel")) {
    return "water";
  }

  if (
    value.includes("equipment") ||
    value.includes("laboratory") ||
    value.includes("lab failure")
  ) {
    return "equipment";
  }

  if (value.includes("power") || value.includes("electricity")) {
    return "power";
  }

  return "infrastructure";
}

// --------------------------------------------------
// 6. TIMETABLE CONFLICT CHECKING
// --------------------------------------------------

function timesOverlap(first: string, second: string): boolean {
  const [firstStart, firstEnd] = first.split("-").map((time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  });

  const [secondStart, secondEnd] = second.split("-").map((time) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  });

  return firstStart < secondEnd && secondStart < firstEnd;
}

function isRoomOccupied(
  roomName: string,
  schedule: DemoSchedule,
  unavailableRooms: Set<string>
): boolean {
  if (unavailableRooms.has(roomName)) return true;

  return schedules.some(
    (existing) =>
      existing.room === roomName &&
      existing.activity !== schedule.activity &&
      timesOverlap(existing.time, schedule.time)
  );
}

function detectConflicts(
  incidentType: IncidentType,
  unavailableRooms: Set<string>
): Conflict[] {
  const conflicts: Conflict[] = [];

  const affectedSchedules = schedules.filter((schedule) =>
    unavailableRooms.has(schedule.room)
  );

  affectedSchedules.forEach((schedule) => {
    conflicts.push({
      title: "Scheduled activity disruption",
      severity: schedule.activity.includes("Examination") ? "High" : "Medium",
      description: `${schedule.activity} cannot continue in ${schedule.room} during ${schedule.time}.`,
      affectedResource: schedule.room,
      rule: "A scheduled activity cannot use an unavailable resource.",
    });
  });

  // Detect actual overlapping assignments rather than simply
  // counting how many activities belong to one faculty member.

  for (let i = 0; i < affectedSchedules.length; i++) {
    for (let j = i + 1; j < affectedSchedules.length; j++) {
      const first = affectedSchedules[i];
      const second = affectedSchedules[j];

      if (
        first.faculty === second.faculty &&
        timesOverlap(first.time, second.time)
      ) {
        conflicts.push({
          title: "Faculty scheduling conflict",
          severity: "High",
          description: `${first.faculty} has overlapping activities requiring reassignment.`,
          affectedResource: first.faculty,
          rule: "A faculty member cannot conduct overlapping activities.",
        });
      }

      if (
        first.students === second.students &&
        timesOverlap(first.time, second.time)
      ) {
        conflicts.push({
          title: "Student timetable conflict",
          severity: "High",
          description: `${first.students} have two overlapping activities.`,
          affectedResource: first.students,
          rule: "The same student group cannot attend two activities at the same time.",
        });
      }
    }
  }

  if (incidentType === "power") {
    conflicts.push({
      title: "Power infrastructure disruption",
      severity: "High",
      description: "Power-dependent classrooms and laboratory equipment may become unavailable.",
      affectedResource: "Academic Block A",
      rule: "Power-dependent activities require a functioning electricity supply.",
    });
  }

  if (incidentType === "network") {
    conflicts.push({
      title: "Network service disruption",
      severity: "High",
      description: "Online examinations, administration and placement services may be interrupted.",
      affectedResource: "Campus Network",
      rule: "Network-dependent services require connectivity.",
    });
  }

  if (incidentType === "transport") {
    conflicts.push({
      title: "Transport availability disruption",
      severity: "Medium",
      description: "Student and faculty arrival schedules may be affected.",
      affectedResource: "Campus Transport",
      rule: "Campus transport requires an available vehicle and driver.",
    });
  }

  if (incidentType === "water") {
    conflicts.push({
      title: "Hostel water service disruption",
      severity: "High",
      description: "Hostel sanitation and essential water services may be interrupted.",
      affectedResource: "Student Hostel",
      rule: "Hostel facilities require a safe water supply.",
    });
  }

  if (incidentType === "equipment") {
    conflicts.push({
      title: "Laboratory equipment disruption",
      severity: "High",
      description: "Practical activities requiring the affected equipment may need relocation.",
      affectedResource: "Laboratory equipment",
      rule: "Practical sessions require functioning equipment.",
    });
  }

  if (incidentType === "infrastructure") {
    conflicts.push({
      title: "Infrastructure safety risk",
      severity: "High",
      description: "Activities in the affected area may need to stop until a safety inspection is completed.",
      affectedResource: "Campus infrastructure",
      rule: "Unsafe infrastructure must not be used.",
    });
  }

  return conflicts;
}

// --------------------------------------------------
// 7. RECOVERY OPTION GENERATION
// --------------------------------------------------

function generateRoomRecoveryOptions(
  unavailableRooms: Set<string>
): RecoveryOption[] {
  const options: RecoveryOption[] = [];

  const affectedSchedules = schedules.filter((schedule) =>
    unavailableRooms.has(schedule.room)
  );

  affectedSchedules.forEach((schedule) => {
    const suitableRooms = recoveryRooms.filter((room) => {
      if (unavailableRooms.has(room.name)) return false;

      if (room.capacity < schedule.capacity) return false;

      if (schedule.requiresPower && !room.powered) return false;

      if (schedule.requiresLab && !room.laboratory) return false;

      if (isRoomOccupied(room.name, schedule, unavailableRooms)) {
        return false;
      }

      return true;
    });

    suitableRooms.forEach((room) => {
      const capacityDifference = room.capacity - schedule.capacity;

      const score = Math.max(
        60,
        100 - capacityDifference - (room.laboratory ? 0 : 20)
      );

      options.push({
        title: `Move ${schedule.activity} to ${room.name}`,

        description:
          `${schedule.activity} can potentially be relocated from ` +
          `${schedule.room} to ${room.name}, during ${schedule.time}.`,

        score,

        constraints: [
          `Required capacity: ${schedule.capacity} students.`,
          `Available room capacity: ${room.capacity} students.`,
          schedule.requiresLab
            ? "A suitable laboratory is required."
            : "A classroom is required.",
          "Faculty availability must be confirmed.",
          "Student timetable must be verified.",
          "Room and equipment availability must be confirmed.",
        ],

        feasible: true,
      });
    });

    if (suitableRooms.length === 0) {
      options.push({
        title: `Reschedule ${schedule.activity}`,

        description:
          `No suitable replacement room was found for ${schedule.activity}. ` +
          "Consider changing the time or arranging another approved resource.",

        score: 65,

        constraints: [
          "Administrator must approve the revised timetable.",
          "Faculty availability must be checked.",
          "Students must be notified.",
          "Room availability must be verified.",
        ],

        feasible: false,
      });
    }
  });

  return options;
}

function generateRecoveryOptions(
  unavailableRooms: Set<string>,
  incidentType: IncidentType
): RecoveryOption[] {
  const options = generateRoomRecoveryOptions(unavailableRooms);

  if (incidentType === "power") {
    options.push({
      title: "Activate backup power supply",

      description:
        "Check the availability of backup generators or UPS systems for essential academic operations.",

      score: 95,

      constraints: [
        "Backup power equipment must be operational.",
        "Electrical safety inspection is required.",
        "Facilities team approval is required.",
      ],

      feasible: true,
    });
  }

  if (incidentType === "network") {
    options.push({
      title: "Activate approved backup network",

      description:
        "Route essential academic and administrative services through a verified alternate network.",

      score: 95,

      constraints: [
        "Backup network must be available.",
        "IT team must verify connectivity.",
        "Security settings must be checked.",
      ],

      feasible: true,
    });

    options.push({
      title: "Switch to offline examination procedures",

      description:
        "If connectivity cannot be restored, consider an institution-approved offline examination procedure.",

      score: 85,

      constraints: [
        "Examination controller approval required.",
        "Examination rules must be followed.",
        "Affected students must be notified.",
      ],

      feasible: true,
    });
  }

  if (incidentType === "transport") {
    options.push({
      title: "Assign a replacement vehicle",

      description:
        "Use an available vehicle to cover the affected transport route.",

      score: 95,

      constraints: [
        "Vehicle capacity must be sufficient.",
        "Driver availability must be confirmed.",
        "Vehicle safety must be verified.",
      ],

      feasible: true,
    });

    options.push({
      title: "Revise pickup schedules",

      description:
        "Adjust pickup timings and notify affected students and faculty.",

      score: 85,

      constraints: [
        "Transport coordinator approval required.",
        "Route timing must be checked.",
        "Affected users must be notified.",
      ],

      feasible: true,
    });
  }

  if (incidentType === "water") {
    options.push({
      title: "Activate temporary water supply",

      description:
        "Coordinate an alternative water supply for essential hostel services.",

      score: 95,

      constraints: [
        "Water quality must be verified.",
        "Supply capacity must meet hostel requirements.",
        "Hostel administration approval required.",
      ],

      feasible: true,
    });

    options.push({
      title: "Arrange temporary hostel support",

      description:
        "Coordinate temporary arrangements for students if essential hostel services cannot be restored.",

      score: 80,

      constraints: [
        "Hostel administration must approve.",
        "Student accommodation requirements must be checked.",
        "Affected students must be informed.",
      ],

      feasible: true,
    });
  }

  if (incidentType === "equipment") {
    options.push({
      title: "Arrange replacement laboratory equipment",

      description:
        "Check whether spare equipment can restore the affected practical session.",

      score: 90,

      constraints: [
        "Replacement equipment must be available.",
        "Laboratory technician must verify safety.",
        "Equipment compatibility must be checked.",
      ],

      feasible: true,
    });

    options.push({
      title: "Schedule equipment maintenance",

      description:
        "Assign the equipment issue to the laboratory maintenance team.",

      score: 80,

      constraints: [
        "Laboratory coordinator approval required.",
        "Repair time must be estimated.",
        "Affected sessions must be reviewed.",
      ],

      feasible: true,
    });
  }

  if (incidentType === "infrastructure") {
    options.push({
      title: "Isolate the affected infrastructure",

      description:
        "Restrict access to the affected area and arrange a professional safety inspection.",

      score: 95,

      constraints: [
        "Safety inspection required.",
        "Administrator approval required.",
        "Access must remain restricted until clearance.",
      ],

      feasible: true,
    });

    options.push({
      title: "Relocate affected campus activities",

      description:
        "Move activities to an alternative building after checking room capacity and availability.",

      score: 85,

      constraints: [
        "Alternative location must be safe.",
        "Room capacity must be sufficient.",
        "Faculty and students must be notified.",
      ],

      feasible: true,
    });
  }

  return options.sort((a, b) => b.score - a.score);
}

// --------------------------------------------------
// 8. CASCADING IMPACT ANALYSIS
// --------------------------------------------------

export function analyzeIncident(incident: {
  id: string;
  title: string;
  category: string;
  description: string;
}): IntelligenceReport {
  const type = classifyIncident(
    incident.category,
    incident.description
  );

  const description = `${incident.title} ${incident.description}`.toLowerCase();

  const roomMatch = description.match(/\b(a101|a102|b201|c301|c302|lab-a|lab-b|lab-c|lab-d)\b/i);

  let source =
    type === "power" ? "power-a" :
    type === "network" ? "network" :
    type === "transport" ? "transport" :
    type === "water" ? "hostel" :
    type === "equipment" ? "lab-a" :
    "infrastructure";

  const unavailableRooms = new Set<string>();

  if (type === "power") {
    if (roomMatch) {
      const room = roomMatch[0].toUpperCase();

      unavailableRooms.add(room);

      const roomNode = campusNodes.find(
        (node) => node.name.toUpperCase().endsWith(room)
      );

      if (roomNode) {
        source = roomNode.id;
      }
    } else {
      ["A101", "A102", "LAB-A", "LAB-B"].forEach((room) =>
        unavailableRooms.add(room)
      );
    }
  }

  if (type === "equipment") {
    unavailableRooms.add("LAB-A");
  }

  if (type === "infrastructure") {
    unavailableRooms.add("A101");
  }

  // Breadth-first traversal of institutional dependencies.

  const visited = new Set<string>();
  const queue = [source];
  const impacts: Impact[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (visited.has(current)) continue;

    visited.add(current);

    const node = campusNodes.find(
      (item) => item.id === current
    );

    if (node) {
      const incomingDependency = campusDependencies.find(
        (edge) => edge.to === current
      );

      impacts.push({
        node,
        level: current === source ? "Direct" : "Indirect",
        reason:
          current === source
            ? "Initial incident source"
            : incomingDependency?.reason ??
              "Connected institutional dependency",
      });
    }

    campusDependencies
      .filter((edge) => edge.from === current)
      .forEach((edge) => {
        if (!visited.has(edge.to)) {
          queue.push(edge.to);
        }
      });
  }

  // Calculate conflicts and recovery plans.

  const conflicts = detectConflicts(
    type,
    unavailableRooms
  );

  const recoveryOptions = generateRecoveryOptions(
    unavailableRooms,
    type
  );

  const affectedDomains = Array.from(
    new Set(impacts.map((impact) => impact.node.domain))
  );

  const riskScore = Math.min(
    100,
    20 + impacts.length * 4 + conflicts.length * 7
  );

  return {
    incidentTitle: incident.title,
    source,
    impacts,
    conflicts,
    recoveryOptions,
    affectedDomains,
    riskScore,

    summary:
      `${impacts.length} connected resources, ` +
      `${conflicts.length} potential conflicts and ` +
      `${recoveryOptions.length} recovery options identified.`,
  };
}
