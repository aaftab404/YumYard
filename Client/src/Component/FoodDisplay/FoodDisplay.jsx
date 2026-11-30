import React, { useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { StoreContext } from "../../Context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category }) => {
  const { food_list } = useContext(StoreContext);
  const [searchParams] = useSearchParams();

  const searchTerm = searchParams.get("search")?.trim().toLowerCase() || "";

  const filteredFoods = food_list.filter((item) => {
    const matchesCategory =
      category === "All" || category === item.category;

    const matchesSearch =
      !searchTerm ||
      item.name?.toLowerCase().includes(searchTerm) ||
      item.description?.toLowerCase().includes(searchTerm) ||
      item.category?.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  return (
    <section
      id="food-display"
      className="mx-auto mt-6 w-full max-w-[1400px] px-4 pb-8 sm:px-6 lg:px-10"
    >
      <h2 className="mb-5 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
        {searchTerm
          ? `Search Results for "${searchParams.get("search")}"`
          : "Top Dishes Near You..."}
      </h2>

      {filteredFoods.length > 0 ? (
        <div className="grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {filteredFoods.map((item) => (
            <FoodItem
              key={item._id}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
              is_available={item.is_available}
              className="m-0 w-full max-w-[320px]"
            />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-base font-medium text-gray-500 sm:text-lg">
            {searchTerm
              ? `No food items found for "${searchParams.get("search")}".`
              : "No food items found in this category."}
          </p>
        </div>
      )}
    </section>
  );
};

export default FoodDisplay;