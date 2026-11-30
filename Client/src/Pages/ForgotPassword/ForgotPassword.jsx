import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../services/api";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);

            const data = await forgotPassword(email.trim());

            setSuccess(data.message);
            setEmail("");
        } catch (error) {
            setError(error.message || "Unable to send reset link.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 pt-24">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Forgot Password?
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                        Enter your registered email address. We'll send you a
                        link to reset your password.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                        Email Address
                    </label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        autoComplete="email"
                        required
                        className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />

                    {error && (
                        <p
                            role="alert"
                            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        <p
                            role="status"
                            className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700"
                        >
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="favbgcolor mt-6 w-full rounded-lg p-3 font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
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

export default ForgotPassword;
