import React, { useContext } from "react";
import { StoreContext } from "../../Context/StoreContext";
import Footer from "../../Component/Footer";
import { useNavigate } from "react-router-dom";
import { MdDeleteOutline, MdShoppingBag } from "react-icons/md";
import {
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiShoppingCart,
} from "react-icons/fi";

const Cart = () => {
  const {
    cartItems,
    food_list,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
  } = useContext(StoreContext);

  const navigate = useNavigate();

  const cartFoods = food_list.filter(
    (item) => cartItems[item._id] > 0
  );

  const hasUnavailableItems = cartFoods.some(
    (item) => item.is_available === false
  );

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal > 0 ? 2 : 0;
  const total = subtotal + deliveryFee;

  const totalItems = cartFoods.reduce(
    (total, item) => total + cartItems[item._id],
    0
  );

  const canCheckout =
    cartFoods.length > 0 && !hasUnavailableItems;

  // Remove the entire food item from cart
  const handleRemoveItem = (id) => {
    const quantity = cartItems[id] || 0;

    for (let i = 0; i < quantity; i++) {
      removeFromCart(id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 sm:pt-32">
      <div className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">

        {/* Page Header */}
        <div className="mb-7 sm:mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-orange-500 sm:text-sm">
            Your Shopping Cart
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            My Cart
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Review your delicious choices before checkout.
          </p>
        </div>

        {cartFoods.length === 0 ? (
          /* Empty Cart */
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 py-10 text-center shadow-sm sm:min-h-[400px] sm:rounded-3xl">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 sm:h-24 sm:w-24">
              <MdShoppingBag className="text-4xl text-orange-500 sm:text-5xl" />
            </div>

            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Your cart is empty
            </h2>

            <p className="mt-2 max-w-sm text-sm text-gray-500 sm:text-base">
              Looks like you haven't added anything yet. Explore our menu and
              find something delicious!
            </p>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-7 flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 sm:px-7"
            >
              Explore Menu
              <FiArrowRight />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">

            {/* Cart Items */}
            <div className="space-y-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                  Cart Items
                </h2>

                <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-semibold text-orange-600 sm:px-4 sm:text-sm">
                  {totalItems} Items
                </span>
              </div>

              {cartFoods.map((item) => {
                const isAvailable = item.is_available !== false;
                const quantity = cartItems[item._id];

                return (
                  <div
                    key={item._id}
                    className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:p-5 ${
                      !isAvailable
                        ? "border-red-200"
                        : "border-gray-100"
                    }`}
                  >
                    {/* Food Image */}
                    <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-24 sm:w-28">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`h-full w-full object-cover ${
                          !isAvailable ? "opacity-50" : ""
                        }`}
                      />

                      {!isAvailable && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-bold text-white">
                          Unavailable
                        </span>
                      )}
                    </div>

                    {/* Food Details */}
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-base font-bold text-gray-900 sm:text-lg">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.category}
                      </p>

                      <p className="mt-2 font-semibold text-orange-500">
                        ₹{Number(item.price).toFixed(2)}
                      </p>

                      {!isAvailable && (
                        <p className="mt-2 text-xs leading-relaxed text-red-600 sm:text-sm">
                          This item is currently unavailable. Remove it to
                          continue checkout.
                        </p>
                      )}
                    </div>

                    {/* Quantity and Remove Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
                      {isAvailable ? (
                        <>
                          <div className="flex items-center gap-2 rounded-xl border border-gray-200 p-1.5 sm:gap-3">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item._id)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-700 transition hover:bg-orange-100 hover:text-orange-600"
                            >
                              <FiMinus />
                            </button>

                            <span className="min-w-5 text-center text-sm font-semibold">
                              {quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() => addToCart(item._id)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white transition hover:bg-orange-600"
                            >
                              <FiPlus />
                            </button>
                          </div>

                          <p className="font-bold text-gray-900">
                            ₹{(
                              Number(item.price) * quantity
                            ).toFixed(2)}
                          </p>
                        </>
                      ) : (
                        <span className="text-sm font-semibold text-red-500">
                          Not orderable
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item._id)}
                        className="flex items-center gap-1 text-sm font-medium text-red-500 transition hover:text-red-700"
                        title="Remove item"
                      >
                        <MdDeleteOutline className="text-xl" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex items-center gap-2 pt-2 text-sm font-semibold text-orange-500 transition hover:text-orange-600 sm:text-base"
              >
                <FiArrowRight className="rotate-180" />
                Continue Shopping
              </button>
            </div>

            {/* Order Summary */}
            <div className="lg:sticky lg:top-28">
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="text-xl font-bold text-gray-900">
                  Order Summary
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Check your order details.
                </p>

                <div className="my-6 space-y-4">
                  <div className="flex justify-between text-sm text-gray-600 sm:text-base">
                    <span>Items ({totalItems})</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600 sm:text-base">
                    <span>Delivery Fee</span>
                    <span>₹{deliveryFee.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-4">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span className="text-orange-500">
                        ₹{total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {hasUnavailableItems && (
                  <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-700">
                    Your cart contains unavailable food items. Remove them
                    before checkout.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigate("/order")}
                  disabled={!canCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-md shadow-orange-100 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none sm:text-base"
                >
                  <FiShoppingCart />
                  Proceed to Checkout
                  <FiArrowRight />
                </button>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-gray-400">
                  <span>Secure checkout</span>
                  <span>•</span>
                  <span>Freshly prepared food</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Cart;