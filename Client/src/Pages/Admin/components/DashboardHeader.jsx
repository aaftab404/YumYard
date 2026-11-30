import React from "react";
import { MdRefresh } from "react-icons/md";

const DashboardHeader = ({ loading, onRefresh }) => (
  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 sm:text-sm">
        YumYard Management
      </p>

      <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
        Admin Dashboard
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-gray-500 sm:text-base">
        Manage your restaurant menu and categories.
      </p>
    </div>

    <button
      type="button"
      onClick={onRefresh}
      disabled={loading}
      className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base"
    >
      <MdRefresh className={`text-xl ${loading ? "animate-spin" : ""}`} />
      {loading ? "Refreshing..." : "Refresh Data"}
    </button>
  </div>
);

export default DashboardHeader;