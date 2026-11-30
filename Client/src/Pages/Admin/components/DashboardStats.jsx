import React from "react";
import { MdRestaurant, MdCategory } from "react-icons/md";

const DashboardStats = ({ foodCount, categoryCount }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600 sm:h-12 sm:w-12">
        <MdRestaurant className="text-2xl" />
      </div>

      <p className="mt-4 text-sm text-gray-500 sm:mt-5">
        Total Food Items
      </p>

      <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
        {foodCount}
      </h2>
    </div>

    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600 sm:h-12 sm:w-12">
        <MdCategory className="text-2xl" />
      </div>

      <p className="mt-4 text-sm text-gray-500 sm:mt-5">
        Total Categories
      </p>

      <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
        {categoryCount}
      </h2>
    </div>
  </div>
);

export default DashboardStats;