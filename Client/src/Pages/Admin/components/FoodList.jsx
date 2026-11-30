import React from "react";
import { MdEdit, MdDelete } from "react-icons/md";

const FoodList = ({
  foods,
  onEdit,
  onDelete,
  onToggleAvailability,
  updatingAvailabilityId,
}) => (
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
      All Food Items ({foods.length})
    </h2>

    <div className="mt-4 space-y-3 sm:mt-5">
      {foods.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          No food items found.
        </p>
      ) : (
        foods.map((food) => {
          const isAvailable = food.is_available !== false;
          const isUpdating = updatingAvailabilityId === food.id;

          return (
            <div
              key={food.id}
              className="flex min-w-0 flex-col gap-4 rounded-xl border border-gray-100 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                <img
                  src={
                    food.image_url ||
                    "https://placehold.co/100x100?text=Food"
                  }
                  alt={food.name}
                  className="h-16 w-16 shrink-0 rounded-xl bg-gray-100 object-cover sm:h-20 sm:w-20"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-semibold text-gray-900 sm:text-base">
                    {food.name}
                  </h3>

                  <p className="mt-1 break-words text-xs text-gray-500 sm:text-sm">
                    {food.category_name || "Uncategorized"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-orange-600 sm:text-base">
                    ₹{Number(food.price).toFixed(2)}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      isAvailable
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 sm:pt-0 lg:shrink-0 lg:border-0">
                <button
                  type="button"
                  onClick={() =>
                    onToggleAvailability(food, !isAvailable)
                  }
                  disabled={isUpdating}
                  className={`min-h-10 flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:text-sm ${
                    isAvailable
                      ? "bg-red-50 text-red-600 hover:bg-red-100"
                      : "bg-green-50 text-green-600 hover:bg-green-100"
                  }`}
                >
                  {isUpdating
                    ? "Updating..."
                    : isAvailable
                    ? "Mark Unavailable"
                    : "Mark Available"}
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(food)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                  title="Edit food"
                  aria-label={`Edit ${food.name}`}
                >
                  <MdEdit className="text-xl" />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(food)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                  title="Delete food"
                  aria-label={`Delete ${food.name}`}
                >
                  <MdDelete className="text-xl" />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  </div>
);

export default FoodList;