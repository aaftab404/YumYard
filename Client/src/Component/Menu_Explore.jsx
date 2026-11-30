import React from "react";
import { menu_list } from "../assets/assets";

function Menu_Explore({ category, setCategory }) {
  const handleCategoryClick = (menuName) => {
    setCategory((prev) => (prev === menuName ? "All" : menuName));
  };

  return (
    <section
      id="menu-explore"
      className="mx-auto my-8 w-full max-w-[1400px] px-4 sm:px-6 lg:px-10"
    >
      {/* Heading */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
          Explore Our Menu...
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
          Choose from a diverse menu featuring a delectable array of dishes.
          Our mission is to satisfy your cravings and elevate your dining
          experience, one delicious meal at a time.
        </p>
      </div>

      {/* Categories */}
      <div
        className="flex w-full items-start gap-5 overflow-x-auto pb-4 scrollbar-hide sm:gap-7 md:flex-wrap md:justify-between md:gap-5 md:overflow-visible"
      >
        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;

          return (
            <button
              type="button"
              key={item.menu_name || index}
              onClick={() => handleCategoryClick(item.menu_name)}
              aria-pressed={isActive}
              className="group flex min-w-[90px] flex-shrink-0 flex-col items-center gap-2 text-center transition-transform duration-200 hover:-translate-y-1 sm:min-w-[105px] md:min-w-0 md:flex-1"
            >
              <div
                className={`overflow-hidden rounded-full border-2 transition-all duration-200 ${
                  isActive
                    ? "border-orange-500 p-1"
                    : "border-transparent group-hover:border-orange-300"
                }`}
              >
                <img
                  src={item.menu_image}
                  alt={item.menu_name}
                  className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24 md:h-28 md:w-28 lg:h-32 lg:w-32"
                />
              </div>

              <span
                className={`text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "text-orange-600"
                    : "text-gray-700 group-hover:text-orange-500"
                }`}
              >
                {item.menu_name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Divider */}
      <hr className="mt-5 border-t-2 border-gray-200" />
    </section>
  );
}

export default Menu_Explore;