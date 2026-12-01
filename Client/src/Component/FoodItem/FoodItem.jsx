
import React, { useContext } from "react";
import { assets } from "../../assets/assets";
import { StoreContext } from "../../Context/StoreContext";

const FoodItem = ({
  id,
  name,
  price,
  description,
  image,
  is_available = true,
  className = "",
}) => {
  const { cartItems, addToCart, removeFromCart } =
    useContext(StoreContext);

  const isAvailable = is_available !== false;
  const quantity = cartItems[id] || 0;

  return (
    <div
      className={`group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:rounded-2xl ${className}`}
    >
      {/* Food Image */}
      <div className="relative h-32 w-full overflow-hidden sm:h-48 md:h-52">
        <img
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={image}
          alt={name}
        />

        {/* Unavailable Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white sm:px-4 sm:text-sm">
              Unavailable
            </span>
          </div>
        )}

        {/* Cart Controls */}
        {isAvailable && (
          <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3">
            {quantity === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(id)}
                aria-label={`Add ${name} to cart`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 sm:h-10 sm:w-10"
              >
                <img
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  src={assets.add_icon_white}
                  alt=""
                />
              </button>
            ) : (
              <div className="flex h-9 items-center gap-1.5 rounded-full bg-white px-2 shadow-md sm:h-10 sm:gap-3">
                <button
                  type="button"
                  onClick={() => removeFromCart(id)}
                  aria-label={`Remove one ${name} from cart`}
                >
                  <img
                    className="h-6 w-6 sm:h-7 sm:w-7"
                    src={assets.remove_icon_red}
                    alt=""
                  />
                </button>

                <span className="min-w-4 text-center text-xs font-semibold sm:text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => addToCart(id)}
                  aria-label={`Add one more ${name} to cart`}
                >
                  <img
                    className="h-6 w-6 sm:h-7 sm:w-7"
                    src={assets.add_icon_green}
                    alt=""
                  />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Food Details */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <h3 className="min-w-0 break-words text-sm font-semibold leading-snug text-gray-800 sm:text-lg">
          {name}
          <img
            className="ml-1 inline-block h-3 w-auto align-middle sm:ml-2 sm:h-3.5"
            src={assets.rating_starts}
            alt="Rating"
          />
        </h3>

        <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-relaxed text-gray-500 sm:min-h-10 sm:text-sm">
          {description}
        </p>

        <div className="mt-auto pt-3">
          <p className="text-base font-bold text-orange-500 sm:text-lg">
            ₹{Number(price).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FoodItem;
