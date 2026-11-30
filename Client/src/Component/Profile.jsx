import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { StoreContext } from "../Context/StoreContext";
import {
  MdAccountCircle,
  MdEmail,
  MdVerifiedUser,
  MdShoppingBag,
  MdArrowForward,
} from "react-icons/md";

const Profile = () => {
  const { user } = useContext(StoreContext);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 pt-24">
        <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-md sm:p-10">
          <MdAccountCircle className="mx-auto mb-4 text-6xl text-orange-500" />

          <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">
            Login Required
          </h2>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Please login to view your profile.
          </p>

          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-orange-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 sm:text-base"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const firstLetter = user.name?.charAt(0).toUpperCase() || "U";
  const isAdmin = user.role === "admin";

  return (
    <main className="min-h-screen bg-gray-50 px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-28 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-7 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-500 sm:text-sm">
            My Account
          </p>

          <h1 className="mt-2 break-words text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
            Welcome, {user.name}!
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Manage your account and track your food orders.
          </p>
        </div>

        {/* Profile Header */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="h-24 bg-gradient-to-r from-orange-400 to-orange-600 sm:h-32" />

          <div className="px-4 pb-6 sm:px-8 sm:pb-7 lg:px-10">
            <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-orange-100 text-3xl font-bold text-orange-600 shadow-md sm:h-24 sm:w-24 sm:text-4xl">
                  {firstLetter}
                </div>

                <div className="min-w-0 pb-1">
                  <h2 className="break-words text-xl font-bold text-gray-900 sm:text-2xl">
                    {user.name}
                  </h2>

                  <p className="mt-1 break-all text-sm text-gray-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold capitalize text-orange-600 sm:text-sm">
                {isAdmin ? "Administrator" : "Customer"}
              </span>
            </div>
          </div>
        </section>

        {/* Dashboard Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-8 sm:gap-6 md:grid-cols-2">

          {/* Account Information */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="shrink-0 rounded-xl bg-orange-100 p-3">
                <MdAccountCircle className="text-2xl text-orange-500" />
              </div>

              <div className="min-w-0">
                <h3 className="text-base font-bold text-gray-900 sm:text-lg">
                  Account Information
                </h3>

                <p className="text-xs text-gray-500 sm:text-sm">
                  Your personal details
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div className="flex items-start gap-3">
                <MdAccountCircle className="mt-1 shrink-0 text-xl text-gray-400" />

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Full Name</p>
                  <p className="break-words text-sm font-medium text-gray-800 sm:text-base">
                    {user.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MdEmail className="mt-1 shrink-0 text-xl text-gray-400" />

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Email Address</p>
                  <p className="break-all text-sm font-medium text-gray-800 sm:text-base">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MdVerifiedUser className="mt-1 shrink-0 text-xl text-gray-400" />

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Account Type</p>
                  <p className="text-sm font-medium capitalize text-gray-800 sm:text-base">
                    {user.role}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Order History */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="shrink-0 rounded-xl bg-orange-100 p-3">
                <MdShoppingBag className="text-2xl text-orange-500" />
              </div>

              <div className="min-w-0">
                <h3 className="text-base font-bold text-gray-900 sm:text-lg">
                  My Orders
                </h3>

                <p className="text-xs text-gray-500 sm:text-sm">
                  Your food order history
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center rounded-xl bg-gray-50 px-4 py-8 text-center sm:mt-8 sm:py-10">
              <MdShoppingBag className="text-4xl text-gray-300" />

              <h4 className="mt-3 font-semibold text-gray-700">
                Track Your Orders
              </h4>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-gray-500">
                View your order history, check preparation progress, and track
                your food orders.
              </p>

              <Link
                to="/my-orders"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                View My Orders
                <MdArrowForward className="text-lg" />
              </Link>
            </div>
          </section>
        </div>

        {/* Quick Navigation */}
        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:mt-8 sm:p-6">
          <h3 className="text-base font-bold text-gray-900 sm:text-lg">
            Quick Access
          </h3>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              to="/carts"
              className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-4 transition hover:bg-orange-50"
            >
              <span className="text-sm font-medium text-gray-700 sm:text-base">
                My Shopping Cart
              </span>

              <MdArrowForward className="shrink-0 text-xl text-orange-500" />
            </Link>

            <Link
              to="/"
              className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-4 transition hover:bg-orange-50"
            >
              <span className="text-sm font-medium text-gray-700 sm:text-base">
                Explore Menu
              </span>

              <MdArrowForward className="shrink-0 text-xl text-orange-500" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Profile;