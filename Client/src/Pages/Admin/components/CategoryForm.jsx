import React from "react";
import { MdAdd } from "react-icons/md";

const CategoryForm = ({
  categoryName,
  editingCategory,
  saving,
  onNameChange,
  onSubmit,
  onCancelEdit,
}) => (
  <div className="h-fit min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
      {editingCategory ? "Edit Category" : "Add Category"}
    </h2>

    <form onSubmit={onSubmit} className="mt-4 space-y-4 sm:mt-5">
      <input
        type="text"
        value={categoryName}
        onChange={(event) => onNameChange(event.target.value)}
        placeholder="Category name"
        required
        className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 sm:px-4 sm:text-base"
      />

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
      >
        <MdAdd className="shrink-0 text-xl" />

        {saving
          ? "Saving..."
          : editingCategory
          ? "Update Category"
          : "Add Category"}
      </button>

      {editingCategory && (
        <button
          type="button"
          onClick={onCancelEdit}
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 sm:text-base"
        >
          Cancel Editing
        </button>
      )}
    </form>
  </div>
);

export default CategoryForm;