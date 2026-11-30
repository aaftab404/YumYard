import React from "react";
import FoodForm from "./FoodForm";
import FoodList from "./FoodList";

const FoodManagement = ({
  foods,
  categories,
  foodForm,
  editingFood,
  selectedImage,
  previewUrl,
  saving,
  updatingAvailabilityId,
  onFoodChange,
  onImageChange,
  onSubmit,
  onEdit,
  onDelete,
  onToggleAvailability,
  onCancelEdit,
  onCancelImage,
}) => (
  <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 sm:mt-7 sm:gap-7 lg:grid-cols-3">
    <div className="min-w-0 lg:col-span-1">
      <FoodForm
        categories={categories}
        foodForm={foodForm}
        editingFood={editingFood}
        selectedImage={selectedImage}
        previewUrl={previewUrl}
        saving={saving}
        onFoodChange={onFoodChange}
        onImageChange={onImageChange}
        onSubmit={onSubmit}
        onCancelEdit={onCancelEdit}
        onCancelImage={onCancelImage}
      />
    </div>

    <div className="min-w-0 lg:col-span-2">
      <FoodList
        foods={foods}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggleAvailability={onToggleAvailability}
        updatingAvailabilityId={updatingAvailabilityId}
      />
    </div>
  </div>
);

export default FoodManagement;