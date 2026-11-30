import React from "react";
import { MdAdd } from "react-icons/md";

const inputClass =
  "w-full min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 sm:px-4 sm:text-base";

const FoodForm = ({
  categories,
  foodForm,
  editingFood,
  selectedImage,
  previewUrl,
  saving,
  onFoodChange,
  onImageChange,
  onSubmit,
  onCancelEdit,
  onCancelImage,
}) => (
  <div className="h-fit min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
      {editingFood ? "Edit Food Item" : "Add New Food"}
    </h2>

    <form onSubmit={onSubmit} className="mt-4 space-y-4 sm:mt-5">
      <input
        name="name"
        value={foodForm.name}
        onChange={onFoodChange}
        placeholder="Food name"
        required
        className={inputClass}
      />

      <textarea
        name="description"
        value={foodForm.description}
        onChange={onFoodChange}
        placeholder="Food description"
        required
        rows={3}
        className={`${inputClass} resize-y`}
      />

      <input
        name="price"
        type="number"
        min="0"
        step="0.01"
        value={foodForm.price}
        onChange={onFoodChange}
        placeholder="Price"
        required
        className={inputClass}
      />

      <select
        name="category_id"
        value={foodForm.category_id}
        onChange={onFoodChange}
        required
        className={inputClass}
      >
        <option value="">Select category</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <div className="min-w-0">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Food Image
        </label>

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={onImageChange}
          className="block w-full min-w-0 rounded-lg border border-gray-200 p-2 text-xs text-gray-600 file:mr-2 file:rounded-md file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-medium file:text-orange-600 hover:file:bg-orange-100 sm:p-3 sm:text-sm"
        />

        <p className="mt-2 text-xs leading-relaxed text-gray-400">
          JPG, PNG, WEBP or GIF. Maximum size: 5 MB.
        </p>

        {previewUrl && (
          <div className="mt-4">
            <img
              src={previewUrl}
              alt="Food preview"
              className="aspect-video max-h-48 w-full rounded-xl border border-gray-200 object-cover"
            />

            {selectedImage && (
              <button
                type="button"
                onClick={onCancelImage}
                className="mt-2 text-sm font-medium text-red-500 transition hover:text-red-600"
              >
                Cancel selected image
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={saving || categories.length === 0}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
      >
        <MdAdd className="shrink-0 text-xl" />

        {saving
          ? "Saving..."
          : editingFood
          ? "Update Food"
          : "Add Food"}
      </button>

      {editingFood && (
        <button
          type="button"
          onClick={onCancelEdit}
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 sm:text-base"
        >
          Cancel Editing
        </button>
      )}

      {categories.length === 0 && (
        <p className="text-sm leading-relaxed text-red-500">
          Add a category before adding food items.
        </p>
      )}
    </form>
  </div>
);

export default FoodForm;