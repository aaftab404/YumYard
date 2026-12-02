const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000/api`;

// Reusable API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Get all foods
export const getFoods = async () => {
  const data = await apiRequest("/foods");
  return data.foods;
};

// Get all categories
export const getCategories = async () => {
  const data = await apiRequest("/categories");
  return data.categories;
};

// Add food
export const addFood = async (foodData) => {
  const token = localStorage.getItem("token");
  const formData = new FormData();

  Object.entries(foodData).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  const response = await fetch(`${API_BASE_URL}/foods`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add food");
  }

  return data;
};

// Update food
export const updateFood = async (id, foodData) => {
  const token = localStorage.getItem("token");
  const formData = new FormData();

  Object.entries(foodData).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  const response = await fetch(`${API_BASE_URL}/foods/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update food");
  }

  return data;
};

// Update food availability
export const updateFoodAvailability = async (id, is_available) => {
  return apiRequest(`/foods/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify({ is_available }),
  });
};

// Delete food
export const deleteFood = async (id) => {
  return apiRequest(`/foods/${id}`, {
    method: "DELETE",
  });
};

// Add category
export const addCategory = async (categoryData) => {
  return apiRequest("/categories", {
    method: "POST",
    body: JSON.stringify(categoryData),
  });
};

// Update category
export const updateCategory = async (id, categoryData) => {
  return apiRequest(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(categoryData),
  });
};

// Delete category
export const deleteCategory = async (id) => {
  return apiRequest(`/categories/${id}`, {
    method: "DELETE",
  });
};

// Register a new user
export const registerUser = async (userData) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Login user
export const loginUser = async (credentials) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// Forgot password
export const forgotPassword = async (email) => {
  return apiRequest("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

// Reset password
export const resetPassword = async (token, password) => {
  return apiRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
};

// Place a COD customer order
export const placeOrder = async (orderData) => {
  return apiRequest("/orders", {
    method: "POST",
    body: JSON.stringify(orderData),
  });
};

// Create PhonePe payment
export const createPhonePePayment = async (orderData) => {
  return apiRequest("/payments/create", {
    method: "POST",
    body: JSON.stringify(orderData),
  });
};

// Create Demo UPI payment
export const createDemoPayment = async (orderData, paymentMethod) => {
  return apiRequest("/payments/demo", {
    method: "POST",
    body: JSON.stringify({
      ...orderData,
      paymentMethod,
    }),
  });
};

// Verify PhonePe payment
export const verifyPhonePePayment = async (merchantOrderId) => {
  return apiRequest(
    `/payments/verify/${encodeURIComponent(merchantOrderId)}`
  );
};

// Get logged-in customer's orders
export const getMyOrders = async () => {
  return apiRequest("/orders/my-orders");
};

// Get all customer orders (Admin)
export const getAllOrders = async () => {
  return apiRequest("/orders/admin/all");
};

// Update order status (Admin)
export const updateOrderStatus = async (orderId, status) => {
  return apiRequest(`/orders/admin/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

// Update individual order item readiness (Admin)
export const updateOrderItemReadiness = async (
  orderId,
  itemId,
  is_ready
) => {
  return apiRequest(
    `/orders/admin/${orderId}/items/${itemId}/readiness`,
    {
      method: "PATCH",
      body: JSON.stringify({ is_ready }),
    }
  );
};

// Cancel customer's order
export const cancelMyOrder = async (orderId) => {
  return apiRequest(`/orders/my-orders/${orderId}/cancel`, {
    method: "PATCH",
  });
};

// Get customer notifications
export const getMyNotifications = async () => {
  return apiRequest("/notifications");
};

// Mark one notification as read
export const markNotificationAsRead = async (notificationId) => {
  return apiRequest(`/notifications/${notificationId}/read`, {
    method: "PATCH",
  });
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  return apiRequest("/notifications/read-all", {
    method: "PATCH",
  });
};

// Get logged-in customer's saved delivery address
export const getSavedAddress = async () => {
  return apiRequest("/addresses/saved");
};