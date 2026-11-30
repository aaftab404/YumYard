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
      className={`group flex h-full w-full max-w-[320px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${className}`}
    >
      {/* Food Image */}
      <div className="relative h-48 w-full overflow-hidden sm:h-52">
        <img
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={image}
          alt={name}
        />

        {/* Unavailable Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">
              Unavailable
            </span>
          </div>
        )}

        {/* Cart Controls */}
        {isAvailable && (
          <div className="absolute bottom-3 right-3">
            {quantity === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(id)}
                aria-label={`Add ${name} to cart`}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
              >
                <img
                  className="h-8 w-8"
                  src={assets.add_icon_white}
                  alt=""
                />
              </button>
            ) : (
              <div className="flex h-10 items-center gap-3 rounded-full bg-white px-2 shadow-md">
                <button
                  type="button"
                  onClick={() => removeFromCart(id)}
                  aria-label={`Remove one ${name} from cart`}
                >
                  <img
                    className="h-7 w-7"
                    src={assets.remove_icon_red}
                    alt=""
                  />
                </button>

                <span className="min-w-4 text-center text-sm font-semibold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => addToCart(id)}
                  aria-label={`Add one more ${name} to cart`}
                >
                  <img
                    className="h-7 w-7"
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
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-gray-800 sm:text-lg">
            {name}
          </h3>

          <img
            className="mt-1 h-3.5 w-auto shrink-0"
            src={assets.rating_starts}
            alt="Rating"
          />
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-gray-500">
          {description}
        </p>

        <div className="mt-auto pt-3">
          <p className="text-lg font-bold text-orange-500">
            ₹{Number(price).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FoodItem;