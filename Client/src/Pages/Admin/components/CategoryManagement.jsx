import React from "react";
import CategoryForm from "./CategoryForm";
import CategoryList from "./CategoryList";

const CategoryManagement = ({
  categories,
  categoryName,
  editingCategory,
  saving,
  onNameChange,
  onSubmit,
  onEdit,
  onDelete,
  onCancelEdit,
}) => (
  <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 sm:mt-7 sm:gap-7 lg:grid-cols-3">
    <div className="min-w-0 lg:col-span-1">
      <CategoryForm
        categoryName={categoryName}
        editingCategory={editingCategory}
        saving={saving}
        onNameChange={onNameChange}
        onSubmit={onSubmit}
        onCancelEdit={onCancelEdit}
      />
    </div>

    <div className="min-w-0 lg:col-span-2">
      <CategoryList
        categories={categories}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  </div>
);

export default CategoryManagement;