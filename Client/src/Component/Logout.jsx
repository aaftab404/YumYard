import { Link, useNavigate } from "react-router-dom";
import { useContext, useEffect, useRef } from "react";
import { StoreContext } from "../Context/StoreContext";

const Logout = ({ showLogout, toggle }) => {
    const { handleLogout, user } = useContext(StoreContext);
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!showLogout) return;

        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                toggle();
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") toggle();
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [showLogout, toggle]);

    const handleLogoutClick = () => {
        handleLogout();
        toggle();
        navigate("/");
    };

    if (!showLogout) return null;

    const isAdmin = user?.role?.toLowerCase() === "admin";

    return (
        <div
            ref={dropdownRef}
            className="absolute right-0 top-14 z-[100] w-[min(16rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
        >
            <div className="border-b border-gray-100 bg-gray-50 px-4 py-4 sm:px-5">
                <p className="truncate text-base font-bold text-gray-900">
                    {user?.name || "My Account"}
                </p>

                <p className="mt-1 break-all text-sm text-gray-500">
                    {user?.email}
                </p>

                <span
                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        isAdmin
                            ? "bg-orange-100 text-orange-700"
                            : "bg-blue-100 text-blue-700"
                    }`}
                >
                    {isAdmin ? "Administrator" : "Customer"}
                </span>
            </div>

            <Link
                onClick={toggle}
                to="/profile"
                className="block px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-orange-50 hover:text-orange-600 sm:px-5"
            >
                My Profile
            </Link>

            {isAdmin && (
                <Link
                    onClick={toggle}
                    to="/admin"
                    className="block border-t border-gray-100 px-4 py-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50 sm:px-5"
                >
                    Admin Dashboard →
                </Link>
            )}

            <button
                onClick={handleLogoutClick}
                className="w-full border-t border-gray-100 px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50 sm:px-5"
            >
                Log Out
            </button>
        </div>
    );
};

export default Logout;