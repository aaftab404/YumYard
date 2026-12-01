
import React from "react";
import { FaLinkedinIn, FaGithub } from "react-icons/fa";

const Footer = () => {
  const socialLinks = [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/aaftab-khan-384721322/",
      icon: <FaLinkedinIn />,
    },
    {
      name: "GitHub",
      url: "https://github.com/aaftab404",
      icon: <FaGithub />,
    },
    {
      name: "Naukri",
      url: "https://www.naukri.com/mnjuser/profile?id=&altresid",
      icon: <span className="font-extrabold text-sm">N</span>,
    },
  ];

  return (
    <footer id="footer" className="mt-16 w-full bg-[#252525] text-white">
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
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                title={social.name}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500 text-lg transition duration-300 hover:-translate-y-1 hover:border-orange-500 hover:bg-orange-500"
              >
                {social.icon}
              </a>
            ))}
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
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="mb-5 text-lg font-bold tracking-wide">
            GET IN TOUCH
          </h2>

          <div className="space-y-3 text-sm text-gray-300">
            <p>+91-9579519426</p>

            <a
              href="aaftabkhan9850@gmail.com"
              className="transition hover:text-orange-400"
            >
              contact with email
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-700 px-4 py-5 text-center">
        <p className="text-xs text-gray-400 sm:text-sm">
          © {new Date().getFullYear()} YumYard. All rights reserved.
        </p>

        <p className="mt-2 text-xs text-gray-400 sm:text-sm">
          Created by Aftab Khan
        </p>
      </div>
    </footer>
  );
};

export default Footer;
