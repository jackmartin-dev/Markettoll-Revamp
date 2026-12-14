import React from "react";
import { FiBell } from "react-icons/fi";

const NotificationsDropdown = ({ openNotifications, notifications }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);

    const options = { month: "short", day: "numeric" };
    const formattedDate = new Intl.DateTimeFormat("en-US", options).format(
      date
    );

    return formattedDate;
  };

  return (
    <div
      className={`notification-dropdown absolute left-4 right-4 top-[68px] z-50 max-h-[380px] origin-top-right overflow-y-auto rounded-3xl border border-white/70 bg-white/95 p-2 text-ink shadow-float backdrop-blur-xl transition-all duration-300 sm:left-auto sm:right-0 sm:top-14 sm:w-[360px] ${
        openNotifications ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-95 opacity-0"
      }`}
    >
      <h3 className="px-3 pb-2 pt-2 text-lg font-bold">Notifications</h3>

      {notifications && notifications?.length > 0 ? (
        notifications.map((notification, index) => (
          <div
            key={index}
            className="flex items-start gap-3 rounded-2xl px-3 py-3 transition hover:bg-canvas"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep">
              <FiBell />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                {notification?.title}
              </span>
              <span className="line-clamp-2 text-xs text-muted">
                {notification?.body}
              </span>
            </span>
            <span className="shrink-0 text-[11px] text-muted">
              {formatDate(notification?.createdAt)}
            </span>
          </div>
        ))
      ) : (
        <p className="px-3 py-6 text-center text-sm text-muted">
          No notifications yet.
        </p>
      )}
    </div>
  );
};

export default NotificationsDropdown;
