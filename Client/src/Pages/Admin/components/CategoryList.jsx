import React from "react";
import { MdEdit, MdDelete } from "react-icons/md";

const CategoryList = ({ categories, onEdit, onDelete }) => (
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
      All Categories ({categories.length})
    </h2>

    <div className="mt-4 space-y-3 sm:mt-5">
      {categories.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          No categories found.
        </p>
      ) : (
        categories.map((category) => (
          <div
            key={category.id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 sm:gap-4 sm:p-4"
          >
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm font-semibold text-gray-900 sm:text-base">
                {category.name}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Category ID: {category.id}
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => onEdit(category)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                title="Edit category"
                aria-label={`Edit ${category.name}`}
              >
                <MdEdit className="text-xl" />
              </button>

              <button
                type="button"
                onClick={() => onDelete(category)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                title="Delete category"
                aria-label={`Delete ${category.name}`}
              >
                <MdDelete className="text-xl" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

export default CategoryList;