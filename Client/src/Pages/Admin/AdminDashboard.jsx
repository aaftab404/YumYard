import React from "react";
import useAdminDashboard from "./hooks/useAdminDashboard";
import DashboardHeader from "./components/DashboardHeader";
import DashboardAlerts from "./components/DashboardAlerts";
import DashboardStats from "./components/DashboardStats";
import DashboardTabs from "./components/DashboardTabs";
import FoodManagement from "./components/FoodManagement";
import CategoryManagement from "./components/CategoryManagement";
import OrderManagement from "./components/OrderManagement";

const AdminDashboard = () => {
  const dashboard = useAdminDashboard();

  return (
    <main className="min-h-screen overflow-x-hidden bg-gray-50 px-3 pb-8 pt-24 sm:px-6 sm:pb-12 sm:pt-28 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <DashboardHeader
          loading={dashboard.loading}
          onRefresh={dashboard.loadData}
        />

        <DashboardAlerts
          error={dashboard.error}
          success={dashboard.success}
          onClearError={() => dashboard.setError("")}
          onClearSuccess={() => dashboard.setSuccess("")}
        />

        <div className="mt-5 sm:mt-6">
          <DashboardStats
            foodCount={dashboard.foods.length}
            categoryCount={dashboard.categories.length}
          />
        </div>

        <div className="mt-5 min-w-0 sm:mt-6">
          <DashboardTabs
            activeTab={dashboard.activeTab}
            onChange={dashboard.setActiveTab}
          />
        </div>

        <section className="mt-5 min-w-0 sm:mt-6">
          {dashboard.loading ? (
            <div className="flex min-h-48 items-center justify-center px-4 text-center text-sm text-gray-500 sm:min-h-64 sm:text-base">
              Loading dashboard...
            </div>
          ) : (
            <>
              {dashboard.activeTab === "foods" && (
                <FoodManagement
                  foods={dashboard.foods}
                  categories={dashboard.categories}
                  foodForm={dashboard.foodForm}
                  editingFood={dashboard.editingFood}
                  selectedImage={dashboard.selectedImage}
                  previewUrl={dashboard.previewUrl}
                  saving={dashboard.saving}
                  updatingAvailabilityId={dashboard.updatingAvailabilityId}
                  onFoodChange={dashboard.handleFoodChange}
                  onImageChange={dashboard.handleImageChange}
                  onSubmit={dashboard.handleFoodSubmit}
                  onEdit={dashboard.handleEditFood}
                  onDelete={dashboard.handleDeleteFood}
                  onToggleAvailability={dashboard.handleToggleAvailability}
                  onCancelEdit={dashboard.cancelFoodEdit}
                  onCancelImage={dashboard.cancelSelectedImage}
                />
              )}

              {dashboard.activeTab === "categories" && (
                <CategoryManagement
                  categories={dashboard.categories}
                  categoryName={dashboard.categoryName}
                  editingCategory={dashboard.editingCategory}
                  saving={dashboard.saving}
                  onNameChange={dashboard.setCategoryName}
                  onSubmit={dashboard.handleCategorySubmit}
                  onEdit={dashboard.handleEditCategory}
                  onDelete={dashboard.handleDeleteCategory}
                  onCancelEdit={dashboard.cancelCategoryEdit}
                />
              )}

              {dashboard.activeTab === "orders" && <OrderManagement />}
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default AdminDashboard;