
import { useCallback, useEffect, useState } from "react";
import {
  getFoods,
  getCategories,
  addFood,
  updateFood,
  deleteFood,
  updateFoodAvailability,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../../../services/api";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  category_id: "",
  image_url: "",
};

const revokeBlobUrl = (url) => {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
};

const useAdminDashboard = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("foods");

  const [foodForm, setFoodForm] = useState(emptyFood);
  const [categoryName, setCategoryName] = useState("");
  const [editingFood, setEditingFood] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingAvailabilityId, setUpdatingAvailabilityId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [foodData, categoryData] = await Promise.all([
        getFoods(),
        getCategories(),
      ]);

      setFoods(foodData || []);
      setCategories(categoryData || []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    return () => revokeBlobUrl(previewUrl);
  }, [previewUrl]);

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  const handleFoodChange = (event) => {
    const { name, value } = event.target;

    setFoodForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    revokeBlobUrl(previewUrl);

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError("");
    setSuccess("");
  };

  const cancelSelectedImage = () => {
    revokeBlobUrl(previewUrl);
    setSelectedImage(null);
    setPreviewUrl(editingFood?.image_url || "");
  };

  const resetFoodForm = () => {
    revokeBlobUrl(previewUrl);
    setFoodForm(emptyFood);
    setEditingFood(null);
    setSelectedImage(null);
    setPreviewUrl("");
  };

  const handleFoodSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...foodForm,
        price: Number(foodForm.price),
        category_id: Number(foodForm.category_id),
        image: selectedImage,
      };

      if (editingFood) {
        await updateFood(editingFood.id, payload);
        showSuccess("Food item updated successfully!");
      } else {
        await addFood(payload);
        showSuccess("Food item added successfully!");
      }

      resetFoodForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save food item.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditFood = (food) => {
    revokeBlobUrl(previewUrl);

    setEditingFood(food);

    setFoodForm({
      name: food.name || "",
      description: food.description || "",
      price: food.price ?? "",
      category_id: food.category_id ?? "",
      image_url: food.image_url || "",
    });

    setSelectedImage(null);
    setPreviewUrl(food.image_url || "");
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteFood = async (food) => {
    if (!window.confirm(`Delete "${food.name}"?`)) return;

    try {
      setError("");
      await deleteFood(food.id);

      if (editingFood?.id === food.id) {
        resetFoodForm();
      }

      showSuccess("Food item deleted successfully!");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete food item.");
    }
  };

  // Toggle food availability
  const handleToggleAvailability = async (food, newAvailability) => {
    try {
      setUpdatingAvailabilityId(food.id);
      setError("");
      setSuccess("");

      await updateFoodAvailability(food.id, newAvailability);

      setFoods((currentFoods) =>
        currentFoods.map((item) =>
          item.id === food.id
            ? { ...item, is_available: newAvailability }
            : item
        )
      );

      showSuccess(
        `${food.name} is now ${
          newAvailability ? "available" : "unavailable"
        }.`
      );
    } catch (err) {
      setError(err.message || "Unable to update food availability.");
    } finally {
      setUpdatingAvailabilityId(null);
    }
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();

    if (!categoryName.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = { name: categoryName.trim() };

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
        showSuccess("Category updated successfully!");
      } else {
        await addCategory(payload);
        showSuccess("Category added successfully!");
      }

      setCategoryName("");
      setEditingCategory(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name || "");
    setError("");
    setSuccess("");
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;

    try {
      setError("");
      await deleteCategory(category.id);

      if (editingCategory?.id === category.id) {
        setEditingCategory(null);
        setCategoryName("");
      }

      showSuccess("Category deleted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete category. It may contain food items."
      );
    }
  };

  const cancelFoodEdit = () => resetFoodForm();

  const cancelCategoryEdit = () => {
    setEditingCategory(null);
    setCategoryName("");
  };

  return {
    foods,
    categories,
    activeTab,
    setActiveTab,
    foodForm,
    categoryName,
    setCategoryName,
    editingFood,
    editingCategory,
    selectedImage,
    previewUrl,
    loading,
    saving,
    updatingAvailabilityId,
    error,
    setError,
    success,
    setSuccess,
    loadData,
    handleFoodChange,
    handleImageChange,
    handleFoodSubmit,
    handleEditFood,
    handleDeleteFood,
    handleToggleAvailability,
    handleCategorySubmit,
    handleEditCategory,
    handleDeleteCategory,
    cancelFoodEdit,
    cancelCategoryEdit,
    cancelSelectedImage,
  };
};

export default useAdminDashboard;
