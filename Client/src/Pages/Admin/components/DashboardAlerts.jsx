import React from "react";
import { MdClose } from "react-icons/md";

const DashboardAlerts = ({
  error,
  success,
  onClearError,
  onClearSuccess,
}) => (
  <>
    {error && (
      <div
        role="alert"
        className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:mt-6 sm:p-4"
      >
        <span className="min-w-0 flex-1 break-words leading-relaxed">
          {error}
        </span>

        <button
          type="button"
          onClick={onClearError}
          aria-label="Dismiss error"
          className="shrink-0 rounded-lg p-1 transition hover:bg-red-100"
        >
          <MdClose className="text-xl" />
        </button>
      </div>
    )}

    {success && (
      <div
        role="status"
        className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 sm:mt-6 sm:p-4"
      >
        <span className="min-w-0 flex-1 break-words leading-relaxed">
          {success}
        </span>

        <button
          type="button"
          onClick={onClearSuccess}
          aria-label="Dismiss success message"
          className="shrink-0 rounded-lg p-1 transition hover:bg-green-100"
        >
          <MdClose className="text-xl" />
        </button>
      </div>
    )}
  </>
);

export default DashboardAlerts;