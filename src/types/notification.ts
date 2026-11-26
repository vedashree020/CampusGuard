
export type NotificationRole =
  | "Faculty"
  | "Student"
  | "Administration";

export type CampusNotification = {
  id: string;
  title: string;
  severity: string;
  recipientName: string;
  role: NotificationRole;
  message: string;
  createdAt: string;
  building: string;
  incidentId: string;
  read: boolean;
  acknowledged: boolean;
};
