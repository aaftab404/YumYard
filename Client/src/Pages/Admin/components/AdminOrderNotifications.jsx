
import React, { useEffect, useState } from "react";
import { IoNotificationsOutline, IoCheckmarkDone } from "react-icons/io5";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../../services/api";

const AdminOrderNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      const response = await getMyNotifications();

      if (response.success) {
        const adminNotifications = (response.notifications || []).filter(
          (notification) => notification.type === "new_order"
        );

        setNotifications(adminNotifications);

        setUnreadCount(
          adminNotifications.filter(
            (notification) => !notification.is_read
          ).length
        );
      }
    } catch (error) {
      console.error("Admin notifications error:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      setLoading(true);

      const response = await markNotificationAsRead(notificationId);

      if (response.success) {
        await fetchNotifications();
      }
    } catch (error) {
      console.error("Mark notification as read error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setLoading(true);

      const response = await markAllNotificationsAsRead();

      if (response.success) {
        await fetchNotifications();
      }
    } catch (error) {
      console.error("Mark all notifications as read error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-50"
        aria-label="Admin notifications"
        aria-expanded={isOpen}
      >
        <IoNotificationsOutline size={22} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute left-0 right-auto z-50 mt-3 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl sm:left-auto sm:right-0 sm:w-[380px] sm:max-w-[calc(100vw-32px)]">
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Order Notifications
                </h3>

                <p className="text-xs text-gray-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={loading}
                  className="flex shrink-0 items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 disabled:opacity-50"
                >
                  <IoCheckmarkDone size={16} />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[min(350px,calc(100dvh-200px))] overflow-y-auto overscroll-contain">
              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <IoNotificationsOutline
                    size={32}
                    className="mx-auto mb-2 text-gray-300"
                  />

                  <p className="text-sm font-medium text-gray-600">
                    No order notifications
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    New customer orders will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-b border-gray-100 px-4 py-3 transition ${
                      notification.is_read
                        ? "bg-white"
                        : "bg-orange-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="break-words text-sm font-semibold text-gray-800">
                            {notification.title}
                          </span>

                          {!notification.is_read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                          )}
                        </div>

                        <p className="mt-1 break-words text-sm text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                          {new Date(
                            notification.created_at
                          ).toLocaleString()}
                        </p>
                      </div>

                      {!notification.is_read && (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkAsRead(notification.id)
                          }
                          disabled={loading}
                          className="shrink-0 text-xs font-semibold text-orange-600 hover:text-orange-700 disabled:opacity-50"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminOrderNotifications;
