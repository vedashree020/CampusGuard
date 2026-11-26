import type {
  CampusNotification,
  NotificationRole,
} from "../types/notification";

type Recipient = {
  id: string;
  name: string;
  role: NotificationRole;
  building: string;
  activity: string;
  usesTransport?: boolean;
};

const recipients: Recipient[] = [
  // Academic Block A
  {
    id: "F001",
    name: "Dr. Ananya Rao",
    role: "Faculty",
    building: "Academic Block A",
    activity: "Scheduled classes",
  },
  {
    id: "F002",
    name: "Prof. Kiran Kumar",
    role: "Faculty",
    building: "Academic Block A",
    activity: "Faculty timetable",
  },
  {
    id: "S001",
    name: "Aarav Sharma",
    role: "Student",
    building: "Academic Block A",
    activity: "Student lectures",
    usesTransport: true,
  },
  {
    id: "S002",
    name: "Diya Reddy",
    role: "Student",
    building: "Academic Block A",
    activity: "Student lectures",
    usesTransport: true,
  },
  {
    id: "S003",
    name: "Rohan Kumar",
    role: "Student",
    building: "Academic Block A",
    activity: "Examination sessions",
  },

  // Science & Lab Block
  {
    id: "F003",
    name: "Dr. Meera Nair",
    role: "Faculty",
    building: "Science & Lab Block",
    activity: "Practical sessions",
  },
  {
    id: "F004",
    name: "Prof. Rahul Shetty",
    role: "Faculty",
    building: "Science & Lab Block",
    activity: "Laboratory coordination",
  },
  {
    id: "S004",
    name: "Ishita Rao",
    role: "Student",
    building: "Science & Lab Block",
    activity: "Student lab activities",
  },
  {
    id: "S005",
    name: "Aditya Nair",
    role: "Student",
    building: "Science & Lab Block",
    activity: "Practical sessions",
    usesTransport: true,
  },
  {
    id: "S006",
    name: "Sneha Patil",
    role: "Student",
    building: "Science & Lab Block",
    activity: "Student lab activities",
  },

  // Administration Block
  {
    id: "F005",
    name: "Dr. Priya Menon",
    role: "Faculty",
    building: "Administration Block",
    activity: "Administration systems",
  },
  {
    id: "S007",
    name: "Vikram Rao",
    role: "Student",
    building: "Administration Block",
    activity: "Administration services",
  },

  // Student Residence
  {
    id: "F006",
    name: "Dr. Neha Joshi",
    role: "Faculty",
    building: "Student Residence",
    activity: "Hostel coordination",
  },
  {
    id: "S008",
    name: "Ananya Sharma",
    role: "Student",
    building: "Student Residence",
    activity: "Student accommodation",
  },
  {
    id: "S009",
    name: "Kabir Das",
    role: "Student",
    building: "Student Residence",
    activity: "Hostel facilities",
  },
];

export function generateNotifications(
  incident: {
    id: string;
    title: string;
    building: string;
    category: string;
    severity: string;
    description: string;
  }
): CampusNotification[] {
  const isNetworkFailure = incident.category === "Network outage";
  const isTransportFailure = incident.category === "Transport breakdown";
  const isWaterFailure = incident.category === "Water supply failure";
  const isLabFailure = incident.category === "Lab equipment failure";

  const affectedRecipients = recipients.filter((recipient) => {
    if (isNetworkFailure) {
      // Campus network failure can affect all campus users.
      return true;
    }

    if (isTransportFailure) {
      return recipient.usesTransport === true;
    }

    if (isWaterFailure) {
      return recipient.building === "Student Residence";
    }

    if (isLabFailure) {
      return recipient.building === "Science & Lab Block";
    }

    return recipient.building === incident.building;
  });

  const now = new Date().toLocaleString();

  return affectedRecipients.map((recipient) => ({
    id: `${incident.id}-${recipient.id}`,
    incidentId: incident.id,
    title: `${incident.category} - ${incident.building}`,
    message:
      `${incident.description} ` +
      `This may affect ${recipient.activity}. ` +
      `Please follow the instructions from campus administration.`,
    building: incident.building,
    category: incident.category,
    severity: incident.severity,
    recipientId: recipient.id,
    recipientName: recipient.name,
    role: recipient.role,
    createdAt: now,
    read: false,
    acknowledged: false,
  }));
}