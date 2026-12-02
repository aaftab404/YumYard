
import React, { useState, useContext, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  IoSearch,
  IoClose,
  IoNotificationsOutline,
} from "react-icons/io5";
import { FaBasketShopping } from "react-icons/fa6";
import { GiHamburgerMenu } from "react-icons/gi";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/api";

import { StoreContext } from "../Context/StoreContext";
import Logout from "./Logout";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("Home");
  const [hame, setHame] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const { login, user, cartItems } = useContext(StoreContext);

  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = Object.values(cartItems).reduce(
    (total, quantity) => total + quantity,
    0
  );

  const isAdmin = login && user?.role === "admin";
  const isCustomer = login && user && user.role !== "admin";
  const canViewNotifications = isAdmin || isCustomer;

  const userInitial =
    user?.name?.trim()?.charAt(0).toUpperCase() || "U";

  const navLinks = [
    { name: "Home", section: null },
    { name: "Menu", section: "menu-explore" },
    { name: "Contact-us", section: "footer" },
  ];

  const closeMobileMenu = () => setHame(false);

  // Fetch notifications for both admin and customer
  useEffect(() => {
    if (!canViewNotifications) {
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
      return;
    }

    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const data = await getMyNotifications();

        if (isMounted && data.success) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error("Notification fetch error:", error.message);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [canViewNotifications]);

  // Close panels when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowSearch(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Mark notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.is_read) {
        await markNotificationAsRead(notification.id);

        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      setShowNotifications(false);

      // Redirect according to user role
      navigate(isAdmin ? "/admin" : "/my-orders");
    } catch (error) {
      console.error("Notification update error:", error.message);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          is_read: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all notifications error:", error.message);
    }
  };

  // Search submission
  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchTerm.trim();

    if (!query) return;

    setShowSearch(false);
    setHame(false);
    setMenu("Menu");

    navigate(`/?search=${encodeURIComponent(query)}`, {
      state: { scrollTo: "menu-explore" },
    });
  };

  const handleNavigation = (item) => {
    setMenu(item.name);
    closeMobileMenu();

    if (!item.section) {
      navigate("/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (location.pathname !== "/") {
      navigate("/", {
        state: { scrollTo: item.section },
      });
    } else {
      document.getElementById(item.section)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Scroll after returning to Home
  useEffect(() => {
    const sectionId = location.state?.scrollTo;

    if (location.pathname === "/" && sectionId) {
      const timer = setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        navigate(`${location.pathname}${location.search}`, {
          replace: true,
          state: null,
        });
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  // Close mobile menu when route changes
  useEffect(() => {
    setHame(false);
  }, [location.pathname]);

  // Close mobile menu on outside click or page scroll
  useEffect(() => {
    if (!hame) return;

    const closeMenu = () => setHame(false);

    const handleOutsideClick = (event) => {
      const menuElement = document.querySelector("header");

      if (menuElement && !menuElement.contains(event.target)) {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    window.addEventListener("scroll", closeMenu, { passive: true });

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      window.removeEventListener("scroll", closeMenu);
    };
  }, [hame]);

  // Scroll to top whenever the page route changes
  useEffect(() => {
    if (location.pathname !== "/") {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:h-[76px] sm:px-6 lg:px-[5%]">
        {/* Logo */}
        <Link
          to="/"
          onClick={() => {
            setMenu("Home");
            closeMobileMenu();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="shrink-0"
        >
          <h1 className="text-2xl font-extrabold tracking-tight text-orange-500 sm:text-3xl">
            YumYard<span className="text-gray-900">.</span>
          </h1>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navLinks.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleNavigation(item)}
              className={`relative py-2 text-[15px] font-medium transition-colors xl:text-base ${
                menu === item.name
                  ? "text-orange-500"
                  : "text-gray-600 hover:text-orange-500"
              }`}
            >
              {item.name}

              {menu === item.name && (
                <span className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-orange-500" />
              )}
            </button>
          ))}

          {isCustomer && (
            <Link
              to="/my-orders"
              onClick={() => setMenu("My Orders")}
              className={`py-2 text-[15px] font-medium transition-colors xl:text-base ${
                location.pathname === "/my-orders"
                  ? "text-orange-500"
                  : "text-gray-600 hover:text-orange-500"
              }`}
            >
              My Orders
            </Link>
          )}
        </nav>

        {/* Right-side Actions */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {/* Search */}
          <button
            type="button"
            onClick={() => {
              setShowSearch((prev) => !prev);
              setShowNotifications(false);
              setHame(false);
            }}
            title="Search food"
            aria-label="Search food"
            aria-expanded={showSearch}
            className="text-[22px] text-gray-700 transition hover:text-orange-500 sm:text-[24px]"
          >
            {showSearch ? <IoClose /> : <IoSearch />}
          </button>

          {/* Notifications for Admin and Customer */}
          {canViewNotifications && (
            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((prev) => !prev);
                  setShowSearch(false);
                  setHame(false);
                }}
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                className="relative text-[23px] text-gray-700 transition hover:text-orange-500"
              >
                <IoNotificationsOutline />

                {unreadCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="fixed right-2 top-[76px] z-[60] flex h-[360px] max-h-[calc(100dvh-5.5rem)] w-[calc(100vw-1rem)] max-w-[360px] flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl sm:absolute sm:right-0 sm:top-12 sm:h-[min(32rem,calc(100vh-7rem))] sm:max-h-[calc(100vh-7rem)] sm:w-96 sm:max-w-[calc(100vw-2rem)]">
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                    <div>
                      <h3 className="font-bold text-gray-800">
                        Notifications
                      </h3>
                      <p className="text-xs text-gray-500">
                        {unreadCount} unread
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="shrink-0 text-xs font-semibold text-orange-500 hover:text-orange-600"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-10 text-center">
                        <IoNotificationsOutline className="mx-auto mb-2 text-3xl text-gray-300" />
                        <p className="text-sm font-medium text-gray-600">
                          No notifications yet
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                          className={`flex w-full gap-3 border-b border-gray-50 px-4 py-3 text-left transition hover:bg-orange-50 ${
                            !notification.is_read
                              ? "bg-orange-50/60"
                              : "bg-white"
                          }`}
                        >
                          <span
                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                              notification.is_read
                                ? "bg-gray-300"
                                : "bg-orange-500"
                            }`}
                          />

                          <span className="min-w-0 flex-1 break-words">
                            <span className="block whitespace-normal break-words text-sm font-semibold text-gray-800">
                              {notification.title}
                            </span>

                            <span className="mt-1 block whitespace-normal break-words text-xs leading-5 text-gray-600">
                              {notification.message}
                            </span>

                            <span className="mt-1 block text-[11px] text-gray-400">
                              {new Date(
                                notification.created_at
                              ).toLocaleString()}
                            </span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>

                  <Link
                    to={isAdmin ? "/admin" : "/my-orders"}
                    onClick={() => setShowNotifications(false)}
                    className="block shrink-0 border-t border-gray-100 px-4 py-3 text-center text-sm font-semibold text-orange-500 transition hover:bg-orange-50"
                  >
                    {isAdmin ? "Open Admin Dashboard" : "View My Orders"}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Cart */}
          <Link
            to="/carts"
            onClick={closeMobileMenu}
            title="Shopping cart"
            aria-label="Shopping cart"
            className="relative text-[21px] text-gray-700 transition hover:text-orange-500 sm:text-[23px]"
          >
            <FaBasketShopping />

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Authentication */}
          {login && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLogout((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={showLogout}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-orange-200 bg-orange-50 text-base font-bold text-orange-600 transition hover:border-orange-500 hover:bg-orange-100 sm:h-10 sm:w-10 sm:text-lg"
              >
                {userInitial}
              </button>

              <Logout
                toggle={() => setShowLogout(false)}
                showLogout={showLogout}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                setShowLogin(true);
              }}
              className="rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 sm:px-6 sm:text-sm"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu */}
          <button
            type="button"
            onClick={() => {
              setHame((prev) => !prev);
              setShowSearch(false);
              setShowNotifications(false);
            }}
            aria-label={hame ? "Close navigation" : "Open navigation"}
            aria-expanded={hame}
            className="text-[23px] text-gray-800 transition hover:text-orange-500 lg:hidden"
          >
            {hame ? <IoClose /> : <GiHamburgerMenu />}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div
          ref={searchRef}
          className="absolute left-0 top-full w-full border-t border-gray-100 bg-white px-4 py-4 shadow-lg"
        >
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <div className="flex h-12 flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 transition focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
              <IoSearch className="shrink-0 text-xl text-gray-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for food..."
                aria-label="Search for food"
                className="h-full w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                autoFocus
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="text-lg text-gray-400 transition hover:text-gray-700"
                >
                  <IoClose />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!searchTerm.trim()}
              className="h-12 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation */}
      {hame && (
        <nav className="border-t border-gray-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleNavigation(item)}
                className={`rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                  menu === item.name
                    ? "bg-orange-50 text-orange-600"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.name}
              </button>
            ))}

            {isCustomer && (
              <Link
                to="/my-orders"
                onClick={() => {
                  setMenu("My Orders");
                  closeMobileMenu();
                }}
                className="rounded-lg px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
              >
                My Orders
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
