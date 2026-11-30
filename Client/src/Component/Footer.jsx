import React from "react";
import { FaInstagram, FaTwitter } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";

const Footer = () => {
  return (
    <footer
      id="footer"
      className="mt-16 w-full bg-[#252525] text-white"
    >
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-3 lg:gap-16 lg:px-16">

        {/* Brand */}
        <div>
          <h1 className="favcolor text-3xl font-bold sm:text-4xl">
            YumYard.
          </h1>

          <p className="mt-4 max-w-sm text-sm leading-7 text-gray-300">
            Freshly prepared food, delicious flavours, and convenient ordering.
            We bring your favourite meals straight to your doorstep.
          </p>

          {/* Social Links */}
          <div className="mt-6 flex gap-3">
            <a
              href="#"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500 text-lg transition hover:border-orange-500 hover:bg-orange-500"
            >
              <FaInstagram />
            </a>

            <a
              href="#"
              aria-label="Twitter"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500 text-lg transition hover:border-orange-500 hover:bg-orange-500"
            >
              <FaTwitter />
            </a>

            <a
              href="#"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500 text-lg transition hover:border-orange-500 hover:bg-orange-500"
            >
              <FaLinkedinIn />
            </a>
          </div>
        </div>

        {/* Company Links */}
        <div>
          <h2 className="mb-5 text-lg font-bold tracking-wide">
            COMPANY
          </h2>

          <ul className="space-y-3 text-sm text-gray-300">
            <li>
              <a href="#home" className="transition hover:text-orange-400">
                Home
              </a>
            </li>

            <li>
              <a href="#menu-explore" className="transition hover:text-orange-400">
                Explore Menu
              </a>
            </li>

            <li>
              <a href="#food-display" className="transition hover:text-orange-400">
                Our Foods
              </a>
            </li>

            <li>
              <a href="#" className="transition hover:text-orange-400">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="mb-5 text-lg font-bold tracking-wide">
            GET IN TOUCH
          </h2>

          <div className="space-y-3 text-sm text-gray-300">
            <p>+91-957-951-9426</p>
            <a
              href="mailto:contact@YumYard.com"
              className="transition hover:text-orange-400"
            >
              contact@YumYard.com
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-700 px-4 py-5 text-center">
        <p className="text-xs text-gray-400 sm:text-sm">
          Copyright © {new Date().getFullYear()} YumYard.com. All Rights Reserved.
        </p>

        <p className="mt-2 text-xs text-gray-400 sm:text-sm">
          Created by Aftab Khan
        </p>
      </div>
    </footer>
  );
};

export default Footer;