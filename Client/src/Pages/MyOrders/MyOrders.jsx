import React, { useEffect, useState } from "react";
import {
  getMyOrders,
  cancelMyOrder,
} from "../../services/api";
import Footer from "../../Component/Footer";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch customer orders
  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccessMessage("");

      const response = await getMyOrders();

      if (response.success) {
        setOrders(response.orders || []);
      } else {
        setError(response.message || "Unable to load orders.");
      }
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(
        err.message || "Something went wrong while loading your orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Cancel customer order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setError("");
      setSuccessMessage("");

      const response = await cancelMyOrder(orderId);

      if (!response.success) {
        setError(response.message || "Unable to cancel your order.");
        return;
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: "cancelled", cancelled_by: "customer" }
            : order
        )
      );

      setSuccessMessage(
        `Order #${orderId} has been cancelled successfully.`
      );
    } catch (err) {
      console.error("Cancel order error:", err);

      setError(
        err.message || "Something went wrong while cancelling your order."
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount) => Number(amount || 0).toFixed(2);

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      confirmed: "bg-blue-50 text-blue-700 border-blue-200",
      preparing: "bg-purple-50 text-purple-700 border-purple-200",
      out_for_delivery: "bg-indigo-50 text-indigo-700 border-indigo-200",
      delivered: "bg-green-50 text-green-700 border-green-200",
      cancelled: "bg-red-50 text-red-700 border-red-200",
    };

    return (
      styles[status?.toLowerCase()] ||
      "bg-gray-50 text-gray-600 border-gray-200"
    );
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Pending",
      confirmed: "Confirmed",
      preparing: "Preparing",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
    };

    return labels[status?.toLowerCase()] || status;
  };


  const handlePrintInvoice = (order) => {
  const invoiceWindow = window.open("", "_blank");

  if (!invoiceWindow) {
    alert("Please allow pop-ups to download your invoice.");
    return;
  }

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });

  const itemsHTML = (order.items || [])
    .map(
      (item) => `
        <tr>
          <td>${escapeHTML(item.food_name)}</td>
          <td>${item.quantity}</td>
          <td>₹${formatAmount(item.price)}</td>
          <td>₹${formatAmount(item.total_price)}</td>
        </tr>
      `
    )
    .join("");

  const address = [
    order.street,
    order.city,
    order.state,
    order.zip_code,
    order.country,
  ]
    .filter(Boolean)
    .map(escapeHTML)
    .join(", ");

  invoiceWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>YumYard Invoice - Order #${escapeHTML(order.id)}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            color: #333;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #f97316;
            padding-bottom: 20px;
          }
          h1 { color: #f97316; margin: 0; }
          .details { margin: 30px 0; line-height: 1.8; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
          }
          th, td {
            padding: 13px 10px;
            border-bottom: 1px solid #eee;
            text-align: left;
          }
          th { background: #fff7ed; }
          .summary {
            width: 280px;
            margin: 25px 0 0 auto;
            line-height: 2;
          }
          .total {
            border-top: 2px solid #ddd;
            padding-top: 10px;
            font-size: 20px;
            font-weight: bold;
            color: #ea580c;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            color: #888;
            border-top: 1px solid #eee;
            padding-top: 20px;
          }
          @media print {
            body { margin: 0; padding: 15px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>YumYard</h1>
            <p>Fresh Food, Delivered with Love!</p>
          </div>
          <div>
            <h2>INVOICE</h2>
            <p>Order #${escapeHTML(order.id)}</p>
          </div>
        </div>

        <div class="details">
          <strong>Order Date:</strong> ${escapeHTML(formatDate(order.created_at))}<br>
          <strong>Order Status:</strong> ${escapeHTML(getStatusLabel(order.status))}<br>
          <strong>Payment Status:</strong> ${escapeHTML(order.payment_status || "Pending")}<br>
          <strong>Delivery Address:</strong> ${address}
        </div>

        <h3>Order Items</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <div class="summary">
          <div>Subtotal: ₹${formatAmount(order.subtotal)}</div>
          <div>Delivery Fee: ₹${formatAmount(order.delivery_fee)}</div>
          <div class="total">Total: ₹${formatAmount(order.total_amount)}</div>
        </div>

        <div class="footer">
          <h3>Thank you for ordering with YumYard!</h3>
          <p>We hope to serve you again.</p>
        </div>

        <script>
          window.onload = () => window.print();
        <\/script>
      </body>
    </html>
  `);

  invoiceWindow.document.close();
};


  // Loading screen
  if (loading) {
    return (
      <>
        <main className="flex min-h-[65vh] items-center justify-center px-4 pt-24">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
            <p className="font-medium text-gray-500">
              Loading your orders...
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Error screen
  if (error && orders.length === 0) {
    return (
      <>
        <main className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-4 pt-24 text-center">
          <p className="text-sm text-red-500 sm:text-base">{error}</p>

          <button
            type="button"
            onClick={() => fetchOrders()}
            className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Try Again
          </button>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-gray-50 px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-28">
        <div className="mx-auto max-w-5xl">

          {/* Page Header */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-500 sm:text-sm">
                Your Account
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Track your orders and view your purchase history.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className="w-full rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Orders"}
            </button>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Empty State */}
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl">
                🛍️
              </div>

              <h2 className="text-xl font-bold text-gray-900">
                No orders yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                Your orders will appear here once you place your first order.
              </p>

              <button
                type="button"
                onClick={() => (window.location.href = "/")}
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5 sm:space-y-6">
              {orders.map((order) => {
                const orderItems = order.items || [];
                const status = order.status?.toLowerCase();

                const readyCount = orderItems.filter(
                  (item) => item.is_ready === true
                ).length;

                const totalItems = orderItems.length;

                const progress =
                  totalItems > 0
                    ? (readyCount / totalItems) * 100
                    : 0;

                const canCancel = ["pending", "confirmed"].includes(status);

                return (
                  <article
                    key={order.id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    {/* Order Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-4 py-5 sm:flex-row sm:items-center sm:px-7">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Order ID
                        </p>

                        <h2 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                          #{order.id}
                        </h2>

                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                          {formatDate(order.created_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status)}`}
                        >
                          {getStatusLabel(status)}
                        </span>

                        <span className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium capitalize text-gray-600">
                          Payment: {order.payment_status || "Pending"}
                        </span>

                        <button
                          type="button"
                          onClick={() => handlePrintInvoice(order)}
                          className="rounded-md border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-100">
                          ↓ Download Invoice
                        </button>
                      </div>
                    </div>

                    {/* Preparation Progress */}
                    {status !== "cancelled" && (
                      <div className="border-b border-gray-100 bg-orange-50/40 px-4 py-5 sm:px-7">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold text-gray-800 sm:text-base">
                              Food Preparation
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              Track the preparation of your ordered items.
                            </p>
                          </div>

                          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-orange-600 shadow-sm sm:text-sm">
                            {readyCount}/{totalItems} Ready
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-green-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="mt-2 text-right text-xs font-semibold text-gray-500">
                          {Math.round(progress)}% completed
                        </div>

                        {totalItems > 0 && readyCount === totalItems && (
                          <p className="mt-3 text-sm font-semibold text-green-700">
                            ✓ All your food items are ready!
                          </p>
                        )}
                      </div>
                    )}

                    {/* Ordered Items */}
                    <div className="px-4 py-5 sm:px-7">
                      <h3 className="mb-4 text-sm font-semibold text-gray-800">
                        Order Items
                      </h3>

                      <div className="space-y-4">
                        {orderItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <p className="break-words text-sm font-medium text-gray-800 sm:text-base">
                                {item.food_name}
                              </p>

                              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                                Qty: {item.quantity} × ₹
                                {formatAmount(item.price)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                              <span
                                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                  item.is_ready
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : "border-amber-200 bg-amber-50 text-amber-700"
                                }`}
                              >
                                {item.is_ready ? "✓ Ready" : "Preparing"}
                              </span>

                              <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                                ₹{formatAmount(item.total_price)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="border-t border-gray-100 bg-gray-50/70 px-4 py-5 sm:px-7">
                      <div className="ml-auto max-w-sm space-y-3">
                        <div className="flex justify-between text-sm text-gray-500">
                          <span>Subtotal</span>
                          <span>₹{formatAmount(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-sm text-gray-500">
                          <span>Delivery Fee</span>
                          <span>₹{formatAmount(order.delivery_fee)}</span>
                        </div>

                        <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
                          <span>Total Amount</span>

                          <span className="text-orange-600">
                            ₹{formatAmount(order.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="border-t border-gray-100 px-4 py-4 sm:px-7">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Delivery Address
                      </p>

                      <p className="mt-2 break-words text-sm leading-relaxed text-gray-600">
                        {order.street}, {order.city}, {order.state},{" "}
                        {order.zip_code}, {order.country}
                      </p>
                    </div>

                    {/* Cancel Order */}
                    {canCancel && (
                      <div className="flex justify-end border-t border-gray-100 px-4 py-4 sm:px-7">
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingOrderId === order.id}
                          className="w-full rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                        >
                          {cancellingOrderId === order.id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default MyOrders;