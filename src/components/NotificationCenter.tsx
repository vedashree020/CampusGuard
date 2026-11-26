import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Check,
} from "lucide-react";

import type {
  CampusNotification,
  NotificationRole,
} from "../types/notification";

type Props = {
  notifications: CampusNotification[];
  audience: "All" | NotificationRole;
  onMarkRead: (id: string) => void;
  onAcknowledge: (id: string) => void;
};

function NotificationCenter({
  notifications,
  audience,
  onMarkRead,
  onAcknowledge,
}: Props) {
  const visibleNotifications =
    audience === "All"
      ? notifications
      : notifications.filter((item) => item.role === audience);

  const unreadCount = visibleNotifications.filter(
    (item) => !item.read
  ).length;

  const acknowledgedCount = visibleNotifications.filter(
    (item) => item.acknowledged
  ).length;

  return (
    <section className="page-section">
      <div className="page-intro">
        <h2>
          {audience === "All"
            ? "Campus Notification Center"
            : `${audience} Notifications`}
        </h2>

        <p>
          {audience === "All"
            ? "Monitor notifications sent to affected campus users."
            : "Review campus alerts relevant to your activities and acknowledge them."}
        </p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span>Total notifications</span>
          <div className="metric-value">
            {visibleNotifications.length}
          </div>
          <div className="metric-foot">Generated alerts</div>
        </div>

        <div className="metric-card">
          <span>Unread</span>
          <div className="metric-value">{unreadCount}</div>
          <div className="metric-foot">Awaiting review</div>
        </div>

        <div className="metric-card">
          <span>Acknowledged</span>
          <div className="metric-value">{acknowledgedCount}</div>
          <div className="metric-foot">Confirmed by recipients</div>
        </div>
      </div>

      <div className="notification-list">
        {visibleNotifications.length === 0 ? (
          <div className="empty-incidents">
            <Bell size={30} />
            <strong>No notifications yet</strong>
            <p>
              Notifications will appear here when an incident affects
              your building or activities.
            </p>
          </div>
        ) : (
          visibleNotifications.map((notification) => (
            <article
              className={`notification-card ${
                !notification.read ? "notification-unread" : ""
              }`}
              key={notification.id}
            >
              <div className="notification-icon">
                <AlertTriangle size={21} />
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <strong>{notification.title}</strong>

                  <span
                    className={`severity-${notification.severity.toLowerCase()}`}
                  >
                    {notification.severity}
                  </span>
                </div>

                {audience === "All" && (
                  <p className="notification-recipient">
                    Recipient: {notification.recipientName} ·{" "}
                    {notification.role}
                  </p>
                )}

                <p>{notification.message}</p>

                <div className="notification-meta">
                  <span>
                    <Clock size={14} />
                    {notification.createdAt}
                  </span>
                  <span>{notification.building}</span>
                  <span>Incident: {notification.incidentId}</span>
                </div>

                <div className="notification-actions">
                  {!notification.read && (
                    <button
                      className="small-action"
                      onClick={() => onMarkRead(notification.id)}
                    >
                      Mark as read
                    </button>
                  )}

                  {notification.acknowledged ? (
                    <span className="acknowledged-label">
                      <CheckCircle2 size={16} />
                      Acknowledged
                    </span>
                  ) : (
                    <button
                      className="acknowledge-button"
                      onClick={() => onAcknowledge(notification.id)}
                    >
                      <Check size={15} />
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default NotificationCenter;