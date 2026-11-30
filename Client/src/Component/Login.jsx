import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { StoreContext } from "../Context/StoreContext";
import { loginUser, registerUser } from "../services/api";

const Login = ({ setShowLogin }) => {
    const { saveAuthData } = useContext(StoreContext);
    const navigate = useNavigate();

    const [correct, setCorrect] = useState("Login");
    const [username, setUserName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !email.trim() ||
            !password ||
            (correct === "Sign Up" && !username.trim())
        ) {
            setError("Please fill all required fields.");
            return;
        }

        if (correct === "Sign Up" && password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setLoading(true);

            let data;

            if (correct === "Sign Up") {
                data = await registerUser({
                    name: username.trim(),
                    email: email.trim(),
                    password,
                });
            } else {
                data = await loginUser({
                    email: email.trim(),
                    password,
                });
            }

            if (!saveAuthData(data)) {
                setError("Unable to save login information. Please try again.");
                return;
            }

            setUserName("");
            setEmail("");
            setPassword("");
            setShowLogin(false);

            // Redirect according to the authenticated user's role
            if (correct === "Login") {
                if (data.user?.role === "admin") {
                    navigate("/admin");
                } else {
                    navigate("/");
                }
            }
        } catch (error) {
            setError(error.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-6">
            <form
                onSubmit={handleSubmit}
                className="relative my-auto w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-8"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                        {correct}
                    </h1>

                    <button
                        type="button"
                        onClick={() => setShowLogin(false)}
                        aria-label="Close login"
                        className="rounded-full p-2 transition hover:bg-gray-100"
                    >
                        <img
                            src={assets.cross_icon}
                            alt=""
                            className="h-4 w-4"
                        />
                    </button>
                </div>

                <div className="mt-2 flex flex-col">
                    {correct === "Sign Up" && (
                        <input
                            value={username}
                            onChange={(e) => setUserName(e.target.value)}
                            className="mt-5 h-12 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            type="text"
                            placeholder="Your name"
                            autoComplete="name"
                            required
                        />
                    )}

                    <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-5 h-12 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        type="email"
                        placeholder="Your email"
                        autoComplete="email"
                        required
                    />

                    <input
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-4 h-12 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        type="password"
                        placeholder="Password"
                        autoComplete={
                            correct === "Sign Up"
                                ? "new-password"
                                : "current-password"
                        }
                        required
                    />
                </div>

                {correct === "Login" && (
                    <div className="mt-3 text-right">
                        <Link
                            to="/forgot-password"
                            onClick={() => setShowLogin(false)}
                            className="text-sm font-semibold text-orange-600 hover:underline"
                        >
                            Forgot Password?
                        </Link>
                    </div>
                )}

                {error && (
                    <p
                        role="alert"
                        className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                    >
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="favbgcolor mt-6 w-full rounded-lg p-3 text-base font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading
                        ? "Please wait..."
                        : correct === "Sign Up"
                        ? "Create account"
                        : "Login"}
                </button>

                <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm leading-6 text-gray-600">
                    <input
                        className="mt-1 h-4 w-4 shrink-0 accent-orange-500"
                        type="checkbox"
                        required
                    />
                    <span>
                        By continuing, I agree to the terms of use & privacy
                        policy.
                    </span>
                </label>

                {correct === "Login" ? (
                    <p className="mt-7 text-sm text-gray-600">
                        Create a new account?{" "}
                        <button
                            type="button"
                            className="font-semibold text-orange-600 hover:underline"
                            onClick={() => {
                                setCorrect("Sign Up");
                                setError("");
                            }}
                        >
                            Click here
                        </button>
                    </p>
                ) : (
                    <p className="mt-7 text-sm text-gray-600">
                        Already have an account?{" "}
                        <button
                            type="button"
                            className="font-semibold text-orange-600 hover:underline"
                            onClick={() => {
                                setCorrect("Login");
                                setError("");
                            }}
                        >
                            Login here
                        </button>
                    </p>
                )}
            </form>
        </div>
    );
};

export default Login;