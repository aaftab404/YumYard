import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";

import Header from "../../Component/Header";
import Menu_Explore from "../../Component/Menu_Explore";
import FoodDisplay from "../../Component/FoodDisplay/FoodDisplay";
import Footer from "../../Component/Footer";

const Home = () => {
  const [category, setCategory] = useState("All");
  const [searchParams, setSearchParams] = useSearchParams();

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);

    // Clear previous search when selecting a category
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.delete("search");
    setSearchParams(updatedParams);
  };

  return (
    <div className="pt-20">
      <Header />

      <Menu_Explore
        category={category}
        setCategory={handleCategoryChange}
      />

      <FoodDisplay category={category} />

      <Footer />
    </div>
  );
};

export default Home;