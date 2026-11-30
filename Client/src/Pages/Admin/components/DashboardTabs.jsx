import React from "react";
import {
  MdRestaurant,
  MdCategory,
  MdReceiptLong,
} from "react-icons/md";

const tabClass = (isActive) =>
  `flex shrink-0 items-center justify-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors sm:px-5 sm:text-base ${
    isActive
      ? "border-orange-500 text-orange-600"
      : "border-transparent text-gray-500 hover:text-gray-800"
  }`;

const DashboardTabs = ({ activeTab, onChange }) => (
  <div className="flex w-full gap-1 overflow-x-auto border-b border-gray-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <button
      type="button"
      onClick={() => onChange("foods")}
      aria-current={activeTab === "foods" ? "page" : undefined}
      className={tabClass(activeTab === "foods")}
    >
      <MdRestaurant className="shrink-0 text-lg" />
      Food Management
    </button>

    <button
      type="button"
      onClick={() => onChange("categories")}
      aria-current={activeTab === "categories" ? "page" : undefined}
      className={tabClass(activeTab === "categories")}
    >
      <MdCategory className="shrink-0 text-lg" />
      Categories
    </button>

    <button
      type="button"
      onClick={() => onChange("orders")}
      aria-current={activeTab === "orders" ? "page" : undefined}
      className={tabClass(activeTab === "orders")}
    >
      <MdReceiptLong className="shrink-0 text-lg" />
      Orders
    </button>
  </div>
);

export default DashboardTabs;