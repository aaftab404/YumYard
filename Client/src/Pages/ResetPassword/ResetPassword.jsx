import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../../services/api";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!token) {
            setError("Invalid or missing reset link.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const data = await resetPassword(token, password);

            setSuccess(data.message || "Password reset successfully.");
            setPassword("");
            setConfirmPassword("");
        } catch (error) {
            setError(error.message || "Unable to reset password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 pt-24">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Reset Password
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                        Enter your new password below.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-medium text-gray-700"
                    >
                        New Password
                    </label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        className="h-12 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />

                    <label
                        htmlFor="confirmPassword"
                        className="mb-2 mt-5 block text-sm font-medium text-gray-700"
                    >
                        Confirm New Password
                    </label>

                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        className="h-12 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />

                    {error && (
                        <p
                            role="alert"
                            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        <p
                            role="status"
                            className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700"
                        >
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !token || !!success}
                        className="favbgcolor mt-6 w-full rounded-lg p-3 text-base font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Please wait..." : "Reset Password"}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link
                        to="/"
                        className="text-sm font-semibold text-orange-600 hover:underline"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;