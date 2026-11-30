import React, { useEffect, useState } from "react";
import OrderPackingReceipt from "./OrderPackingReceipt";
import AdminOrderNotifications from "./AdminOrderNotifications";

import {
  getAllOrders,
  updateOrderStatus,
  updateOrderItemReadiness,
} from "../../../services/api";

import {
  MdRefresh,
  MdLocationOn,
  MdShoppingBag,
  MdAccessTime,
  MdPerson,
  MdEmail,
  MdPhone,
  MdSearch,
  MdCheckCircle,
  MdRadioButtonUnchecked,
  MdRestore,
} from "react-icons/md";

const statusStyles = {
  pending: {
    label: "Pending",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    select: "bg-amber-50 text-amber-700 border-amber-300",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    select: "bg-blue-50 text-blue-700 border-blue-300",
  },
  preparing: {
    label: "Preparing",
    badge: "bg-purple-100 text-purple-700 border-purple-200",
    select: "bg-purple-50 text-purple-700 border-purple-300",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badge: "bg-indigo-100 text-indigo-700 border-indigo-200",
    select: "bg-indigo-50 text-indigo-700 border-indigo-300",
  },
  delivered: {
    label: "Delivered",
    badge: "bg-green-100 text-green-700 border-green-200",
    select: "bg-green-50 text-green-700 border-green-300",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-100 text-red-700 border-red-200",
    select: "bg-red-50 text-red-700 border-red-300",
  },
};

const statuses = Object.keys(statusStyles);

const filters = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Load orders
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllOrders();
      setOrders(response.orders || []);
    } catch (err) {
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Update order status
  const handleStatusChange = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await updateOrderStatus(orderId, status);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Restore accidentally cancelled order
  const handleRestoreOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to restore Order #${orderId}? Its status will return to Pending.`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);
      setError("");

      await updateOrderStatus(orderId, "pending");

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: "pending",
                items: (order.items || []).map((item) => ({
                  ...item,
                  is_ready: false,
                })),
              }
            : order
        )
      );
    } catch (err) {
      setError(err.message || "Failed to restore order.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Update individual food item readiness
  const handleReadinessChange = async (orderId, itemId, is_ready) => {
    const currentUpdatingId = `${orderId}-${itemId}`;

    try {
      setUpdatingItemId(currentUpdatingId);
      setError("");

      await updateOrderItemReadiness(orderId, itemId, is_ready);

      setOrders((previousOrders) =>
        previousOrders.map((order) => {
          if (order.id !== orderId) return order;

          return {
            ...order,
            items: order.items.map((item) =>
              item.id === itemId ? { ...item, is_ready } : item
            ),
          };
        })
      );
    } catch (err) {
      setError(err.message || "Failed to update item readiness.");
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Search and filter orders
  const filteredOrders = orders.filter((order) => {
    const customerName =
      order.customer_name ||
      `${order.first_name || ""} ${order.last_name || ""}`;

    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      String(order.id).includes(search) ||
      customerName.toLowerCase().includes(search) ||
      (order.customer_email || order.email || "")
        .toLowerCase()
        .includes(search);

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center px-4 text-center text-sm text-gray-500 sm:min-h-64 sm:text-base">
        Loading customer orders...
      </div>
    );
  }

  return (
    <div className="mt-5 min-w-0 sm:mt-8">
      {/* Header */}
      <div className="mb-5 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Customer Orders
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-gray-500">
            Track orders, view customer details and manage deliveries.
          </p>
        </div>

        {/* Notifications and Refresh */}
        <div className="flex w-full shrink-0 items-center gap-3 sm:w-auto">
          <AdminOrderNotifications />

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:text-base"
          >
            <MdRefresh size={20} />
            Refresh Orders
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 break-words rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-700 sm:p-4"
        >
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-5 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:mb-6 sm:p-5">
        <div className="relative mb-4 sm:mb-5">
          <MdSearch
            size={22}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 sm:left-4"
          />

          <input
            type="text"
            placeholder="Search by order ID, customer name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 sm:pl-12 sm:pr-4"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded-full border px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                statusFilter === filter.value
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:text-orange-600"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 sm:mt-5">
          <p className="text-xs text-gray-500 sm:text-sm">
            Showing{" "}
            <span className="font-bold text-gray-800">
              {filteredOrders.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-800">
              {orders.length}
            </span>{" "}
            orders
          </p>

          {(searchTerm || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700 sm:text-sm"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Empty States */}
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-4 py-12 text-center shadow-sm sm:px-5 sm:py-16">
          <MdShoppingBag className="mx-auto text-5xl text-gray-300" />

          <h3 className="mt-4 text-lg font-bold text-gray-800 sm:text-xl">
            No Orders Yet
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Customer orders will appear here when someone places an order.
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-4 py-12 text-center shadow-sm sm:px-5 sm:py-16">
          <MdSearch className="mx-auto text-5xl text-gray-300" />

          <h3 className="mt-4 text-lg font-bold text-gray-800 sm:text-xl">
            No Matching Orders
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Try changing your search or status filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className="mt-5 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {filteredOrders.map((order) => {
            const currentStatus =
              statusStyles[order.status] || statusStyles.pending;

            const isCancelled = order.status === "cancelled";

            const isCustomerCancelled =
              isCancelled && order.cancelled_by === "customer";

            const canRestoreOrder =
              isCancelled && order.cancelled_by === "admin";

            const orderItems = order.items || [];

            const readyCount = orderItems.filter(
              (item) => item.is_ready === true
            ).length;

            const totalItems = orderItems.length;

            const progress =
              totalItems > 0 ? (readyCount / totalItems) * 100 : 0;

            return (
              <div
                key={order.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-col gap-4 border-b border-gray-100 bg-gray-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-7 sm:py-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <h3 className="text-base font-bold text-gray-900 sm:text-lg">
                        Order #{order.id}
                      </h3>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${currentStatus.badge}`}
                      >
                        {currentStatus.label}
                      </span>
                    </div>

                    <p className="mt-2 flex items-start gap-2 break-words text-xs text-gray-500 sm:text-sm">
                      <MdAccessTime
                        size={17}
                        className="mt-0.5 shrink-0"
                      />

                      {order.created_at
                        ? new Date(order.created_at).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  {/* Status Selector / Restore Button */}
                  <div className="w-full min-w-0 sm:w-auto sm:min-w-52">
                    {canRestoreOrder ? (
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                          Admin Cancelled Order
                        </p>

                        <button
                          type="button"
                          onClick={() => handleRestoreOrder(order.id)}
                          disabled={updatingId === order.id}
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-wait disabled:opacity-60 sm:w-52"
                        >
                          <MdRestore size={20} />

                          {updatingId === order.id
                            ? "Restoring..."
                            : "Restore Order"}
                        </button>
                      </div>
                    ) : isCustomerCancelled ? (
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-red-500">
                          Customer Cancelled
                        </p>

                        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700 sm:w-52">
                          Cannot be restored
                        </p>
                      </div>
                    ) : (
                      <>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
                          Update Order Status
                        </label>

                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          className={`min-h-11 w-full cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-bold outline-none transition focus:ring-2 focus:ring-orange-200 disabled:cursor-wait disabled:opacity-60 sm:w-52 sm:px-4 ${currentStatus.select}`}
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {statusStyles[status].label}
                            </option>
                          ))}
                        </select>
                      </>
                    )}

                    {updatingId === order.id && (
                      <p className="mt-1 text-xs text-orange-600">
                        Updating order...
                      </p>
                    )}
                  </div>
                </div>

                {/* Customer Information */}
                <div className="grid grid-cols-1 gap-5 border-b border-gray-100 px-4 py-5 sm:grid-cols-2 sm:gap-6 sm:px-7 lg:grid-cols-3">
                  {/* Customer Details */}
                  <div className="min-w-0">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
                      Customer Details
                    </p>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p className="flex min-w-0 items-start gap-2 font-semibold text-gray-800">
                        <MdPerson
                          className="mt-0.5 shrink-0 text-orange-500"
                          size={18}
                        />

                        <span className="break-words">
                          {order.customer_name ||
                            `${order.first_name || ""} ${order.last_name || ""}`}
                        </span>
                      </p>

                      <p className="flex min-w-0 items-start gap-2">
                        <MdEmail
                          className="mt-0.5 shrink-0 text-gray-400"
                          size={17}
                        />

                        <span className="break-all">
                          {order.customer_email || order.email}
                        </span>
                      </p>

                      <p className="flex min-w-0 items-start gap-2">
                        <MdPhone
                          className="mt-0.5 shrink-0 text-gray-400"
                          size={17}
                        />

                        <span className="break-words">{order.phone}</span>
                      </p>
                    </div>
                  </div>

                  {/* Delivery Address */}
                  <div className="min-w-0">
                    <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                      <MdLocationOn size={17} />
                      Delivery Address
                    </p>

                    <p className="break-words text-sm leading-6 text-gray-600">
                      {order.street}, {order.city}, {order.state},{" "}
                      {order.zip_code}, {order.country}
                    </p>
                  </div>

                  {/* Payment Information */}
                  <div className="min-w-0">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
                      Payment Information
                    </p>

                    <p className="text-sm text-gray-600">
                      Payment Status
                    </p>

                    <span className="mt-2 inline-block rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                      {order.payment_status || "Pending"}
                    </span>
                  </div>
                </div>

                {/* Ordered Items and Preparation Checklist */}
                <div className="min-w-0 px-4 py-5 sm:px-7">
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h4 className="flex flex-wrap items-center gap-2 font-bold text-gray-800">
                      <MdShoppingBag
                        className="shrink-0 text-orange-500"
                        size={20}
                      />

                      Ordered Items

                      <span className="text-sm font-medium text-gray-400">
                        ({totalItems} items)
                      </span>
                    </h4>

                    <div className="w-fit rounded-full bg-orange-50 px-4 py-2 text-sm font-bold text-orange-600">
                      {readyCount}/{totalItems} Ready
                    </div>
                  </div>

                  {/* Preparation Progress */}
                  <div className="mb-5">
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-gray-500">
                      <span>Preparation Progress</span>
                      <span>{Math.round(progress)}%</span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-green-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Responsive Items Table */}
                  <div className="w-full overflow-x-auto rounded-lg border border-gray-100">
                    <table className="w-full min-w-[560px] text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-400">
                          <th className="px-3 py-3 font-semibold sm:px-4">
                            Item
                          </th>

                          <th className="px-3 py-3 text-center font-semibold sm:px-4">
                            Quantity
                          </th>

                          <th className="px-3 py-3 text-right font-semibold sm:px-4">
                            Price
                          </th>

                          <th className="px-3 py-3 text-right font-semibold sm:px-4">
                            Preparation
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {orderItems.map((item) => {
                          const itemUpdating =
                            updatingItemId === `${order.id}-${item.id}`;

                          return (
                            <tr
                              key={item.id}
                              className="border-b border-gray-50 last:border-0"
                            >
                              <td className="max-w-52 break-words px-3 py-4 font-medium text-gray-700 sm:px-4">
                                {item.food_name}
                              </td>

                              <td className="px-3 py-4 text-center text-gray-500 sm:px-4">
                                × {item.quantity}
                              </td>

                              <td className="px-3 py-4 text-right font-semibold text-gray-800 sm:px-4">
                                ₹{Number(item.total_price).toFixed(2)}
                              </td>

                              <td className="px-3 py-4 text-right sm:px-4">
                                <label
                                  className={`inline-flex items-center justify-end gap-2 rounded-lg px-2 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                                    item.is_ready
                                      ? "bg-green-50 text-green-700"
                                      : "bg-gray-100 text-gray-600"
                                  } ${
                                    isCancelled
                                      ? "cursor-not-allowed opacity-60"
                                      : itemUpdating
                                      ? "cursor-wait opacity-60"
                                      : "cursor-pointer hover:opacity-80"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={Boolean(item.is_ready)}
                                    disabled={isCancelled || itemUpdating}
                                    onChange={(e) =>
                                      handleReadinessChange(
                                        order.id,
                                        item.id,
                                        e.target.checked
                                      )
                                    }
                                    className="h-4 w-4 cursor-pointer accent-green-600"
                                  />

                                  {itemUpdating
                                    ? "Saving..."
                                    : item.is_ready
                                    ? "Ready"
                                    : "Pending"}
                                </label>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalItems > 0 && readyCount === totalItems && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-700">
                      <MdCheckCircle className="mt-0.5 shrink-0" size={20} />
                      <span>All items are ready!</span>
                    </div>
                  )}

                  {totalItems > 0 && readyCount === 0 && (
                    <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                      <MdRadioButtonUnchecked
                        className="mt-0.5 shrink-0"
                        size={17}
                      />
                      <span>No items marked as ready yet.</span>
                    </div>
                  )}

                  {isCancelled && (
                    <p className="mt-4 break-words rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-700 sm:text-sm">
                      This order is cancelled. Restore it to Pending before
                      managing its preparation.
                    </p>
                  )}
                </div>

                {/* Order Total and Packing Receipt */}
                <div className="flex flex-col gap-4 border-t border-gray-100 bg-gray-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
                  <div>
                    <p className="text-xs font-medium text-gray-500 sm:text-sm">
                      Order #{order.id} Summary
                    </p>

                    <p className="mt-1 text-xl font-extrabold text-orange-600 sm:text-2xl">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </p>
                  </div>

                  <OrderPackingReceipt order={order} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderManagement;