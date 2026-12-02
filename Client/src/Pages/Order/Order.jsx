import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../../Context/StoreContext";
import {
  placeOrder,
  getSavedAddress,
  createPhonePePayment,
} from "../../services/api";
import Footer from "../../Component/Footer";

const initialFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  zipCode: "",
  country: "India",
};

const Order = () => {
  const {
    cartItems,
    food_list,
    getTotalCartAmount,
    setCartItems,
    login,
  } = useContext(StoreContext);

  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [hasSavedAddress, setHasSavedAddress] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  useEffect(() => {
    const fetchSavedAddress = async () => {
      if (!login) {
        setFormData(initialFormData);
        setHasSavedAddress(false);
        setIsEditingAddress(true);
        return;
      }

      try {
        setAddressLoading(true);

        const response = await getSavedAddress();

        if (response.success && response.address) {
          setFormData({
            ...initialFormData,
            ...response.address,
          });

          setHasSavedAddress(true);
          setIsEditingAddress(false);
        } else {
          setHasSavedAddress(false);
          setIsEditingAddress(true);
        }
      } catch (err) {
        console.error("Saved address error:", err);
      } finally {
        setAddressLoading(false);
      }
    };

    fetchSavedAddress();
  }, [login]);

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal + deliveryFee;

  const cartFoods = Object.entries(cartItems)
    .filter(([, quantity]) => quantity > 0)
    .map(([foodId, quantity]) => {
      const food = food_list.find(
        (item) => String(item._id) === String(foodId)
      );

      return { food, foodId, quantity };
    });

  const hasUnavailableItems = cartFoods.some(
    (item) => !item.food || item.food.is_available === false
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleChangeAddress = () => {
    setIsEditingAddress(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (loading) return;

    if (!login) {
      setError("Please log in before placing your order.");
      return;
    }

    if (cartFoods.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (hasUnavailableItems) {
      setError("Please remove unavailable food items from your cart.");
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        ...formData,
        items: cartFoods.map(({ foodId, quantity }) => ({
          foodId: Number(foodId),
          quantity,
        })),
      };

      // Cash on Delivery
      if (paymentMethod === "cod") {
        const response = await placeOrder(orderData);

        if (!response.success) {
          throw new Error(response.message || "Unable to place order.");
        }

        setOrderResult(response.order);
        setCartItems({});
        return;
      }

      // PhonePe Standard Checkout
      const response = await createPhonePePayment(orderData);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to start PhonePe payment."
        );
      }

      if (!response.redirectUrl || !response.merchantOrderId) {
        throw new Error("PhonePe payment details were not received.");
      }

      window.location.assign(response.redirectUrl);

    } catch (err) {
      console.error("Order submission error:", err);

      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  // COD Order Confirmation
  if (orderResult) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 sm:pt-32">
        <div className="mx-auto max-w-lg px-4 py-10 sm:py-16">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm sm:rounded-3xl sm:p-8">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
              ✓
            </div>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Order Placed Successfully!
            </h1>

            <p className="mt-3 text-sm text-gray-500 sm:text-base">
              Thank you for ordering with YumYard.
            </p>

            <div className="my-6 rounded-xl bg-gray-50 p-4 text-left">
              <p className="text-sm text-gray-500">Order ID</p>

              <p className="break-all font-bold text-gray-900">
                #{orderResult.id}
              </p>

              <div className="mt-4 flex justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Total Amount
                </span>

                <span className="font-bold text-orange-600">
                  ₹{Number(orderResult.total_amount).toFixed(2)}
                </span>
              </div>

              <div className="mt-3 flex justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Payment Status
                </span>

                <span className="text-sm font-medium capitalize text-yellow-600">
                  {orderResult.payment_status}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-full rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 sm:text-base"
            >
              Continue Shopping
            </button>

            <button
              type="button"
              onClick={() => navigate("/my-orders")}
              className="mt-3 w-full rounded-xl border border-orange-200 px-5 py-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50 sm:text-base"
            >
              View My Orders
            </button>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // Empty Cart
  if (cartFoods.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50 pt-24 sm:pt-32">
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-4xl">
            🛒
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Add some delicious food to your cart before checkout.
          </p>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 rounded-xl bg-orange-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Explore Menu
          </button>
        </div>

        <Footer />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 pt-24 sm:pt-28">
        <div className="mx-auto w-full max-w-6xl px-4 py-7 pb-12 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-7 sm:mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-500 sm:text-sm">
              Almost there!
            </p>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
              Complete Your Order
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Enter your delivery details to continue.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-3 lg:gap-8"
          >
            {/* Delivery Information */}
            <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 lg:col-span-2 lg:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xl">
                    📍
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                      Delivery Information
                    </h2>

                    <p className="text-xs text-gray-500 sm:text-sm">
                      Where should we deliver your food?
                    </p>
                  </div>
                </div>

                {hasSavedAddress && !addressLoading && (
                  <button
                    type="button"
                    onClick={handleChangeAddress}
                    className="rounded-lg border border-orange-200 px-4 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50 sm:text-sm"
                  >
                    Change Address
                  </button>
                )}
              </div>

              {addressLoading ? (
                <div className="rounded-xl bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                  Loading your saved address...
                </div>
              ) : (
                <>
                  {hasSavedAddress && (
                    <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-3">
                      <span className="text-green-600">✓</span>

                      <p className="text-sm font-medium text-green-700">
                        {isEditingAddress
                          ? "You can update your delivery address below."
                          : "Using your saved delivery address."}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                    {[
                      ["firstName", "First Name"],
                      ["lastName", "Last Name"],
                      ["email", "Email Address"],
                      ["phone", "Phone Number"],
                      ["street", "Street Address"],
                      ["city", "City"],
                      ["state", "State"],
                      ["zipCode", "PIN Code"],
                      ["country", "Country"],
                    ].map(([name, label]) => (
                      <div
                        key={name}
                        className={
                          ["email", "phone", "street"].includes(name)
                            ? "sm:col-span-2"
                            : ""
                        }
                      >
                        <label
                          htmlFor={name}
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          {label}
                        </label>

                        <input
                          id={name}
                          className={`${inputStyle} ${
                            !isEditingAddress && hasSavedAddress
                              ? "bg-gray-50"
                              : ""
                          }`}
                          type={
                            name === "email"
                              ? "email"
                              : name === "phone"
                              ? "tel"
                              : "text"
                          }
                          name={name}
                          value={formData[name]}
                          onChange={handleChange}
                          placeholder={`Enter ${label.toLowerCase()}`}
                          autoComplete={
                            name === "zipCode" ? "postal-code" : name
                          }
                          readOnly={hasSavedAddress && !isEditingAddress}
                          required
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>

            {/* Order Summary */}
            <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-28">
              <h2 className="text-xl font-bold text-gray-900">
                Order Summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Check your order details.
              </p>

              <div className="mt-5 space-y-3 border-b border-gray-100 pb-5">
                {cartFoods.map(({ food, foodId, quantity }) => (
                  <div
                    key={foodId}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 break-words text-gray-600">
                      {food?.name || "Food item"} × {quantity}
                    </span>

                    <span className="shrink-0 font-medium text-gray-800">
                      ₹{(
                        Number(food?.price || 0) * quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-5 space-y-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>₹{deliveryFee.toFixed(2)}</span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex justify-between gap-3 text-base font-bold text-gray-900">
                    <span>Total</span>

                    <span className="shrink-0 text-orange-600">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Select Payment Method
                </h3>

                <div className="space-y-3">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      paymentMethod === "cod"
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 hover:border-orange-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4 accent-orange-500"
                    />

                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Cash on Delivery
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      paymentMethod === "phonepe"
                        ? "border-purple-400 bg-purple-50"
                        : "border-gray-200 hover:border-purple-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="phonepe"
                      checked={paymentMethod === "phonepe"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-4 w-4 accent-purple-600"
                    />

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800">
                        PhonePe Checkout
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Pay using PhonePe Sandbox.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm leading-relaxed text-red-600"
                >
                  {error}
                </div>
              )}

              {!login && (
                <p className="mt-4 text-sm text-red-500">
                  Please log in before placing an order.
                </p>
              )}

              {hasUnavailableItems && (
                <p className="mt-4 text-sm text-red-500">
                  Your cart contains unavailable items. Please remove them.
                </p>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  addressLoading ||
                  subtotal === 0 ||
                  !login ||
                  hasUnavailableItems
                }
                className="mt-6 w-full rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300 sm:text-base"
              >
                {loading
                  ? paymentMethod === "phonepe"
                    ? "REDIRECTING TO PHONEPE..."
                    : "PLACING ORDER..."
                  : paymentMethod === "phonepe"
                  ? "PAY WITH PHONEPE"
                  : "PLACE ORDER"}
              </button>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-medium text-gray-700">
                  🔒 Secure Checkout
                </p>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {paymentMethod === "phonepe"
                    ? "You will be securely redirected to PhonePe Sandbox to complete your test payment."
                    : "Your order details are securely submitted to YumYard."}
                </p>
              </div>
            </section>
          </form>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default Order;