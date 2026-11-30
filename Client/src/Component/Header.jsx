import React from "react";
import header_img from "../assets/header_img.png";

const Header = () => {
  return (
    <div
      id="home"
      className="my-3 w-full overflow-hidden px-3 sm:px-5 lg:px-8"
    >
      <div
        className="headintor relative mx-auto flex min-h-[420px] w-full max-w-[1400px] items-center overflow-hidden rounded-xl bg-cover bg-center bg-no-repeat sm:min-h-[500px] lg:min-h-[600px] lg:w-[90%]"
        style={{ backgroundImage: `url(${header_img})` }}
      >
        {/* Content */}
        <div className="relative z-10 w-full max-w-2xl px-5 py-10 sm:px-10 md:px-12 lg:px-16">
          <h1 className="max-w-xl text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
            Order your favourite food from YumYard.
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white sm:text-base md:text-lg">
            Experience the perfect blend of taste and quality with our freshly
            prepared dishes. Whether you crave something healthy or hearty,
            our menu offers flavors that delight every palate — delivered
            quickly and conveniently.
          </p>

          <button
            type="button"
            className="mt-6 h-11 w-32 rounded-full bg-white text-sm font-semibold text-black opacity-90 transition-all duration-300 hover:scale-105 hover:opacity-100 sm:h-12 sm:w-36"
          >
            View Menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;