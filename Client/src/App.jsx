import { Route, Routes, Navigate } from "react-router-dom";
import { useState, useContext } from "react";

import Navbar from "./Component/Navbar";
import Home from "./Pages/Home/Home";
import Cart from "./Pages/Cart/Cart";
import Order from "./Pages/Order/Order";
import MyOrders from "./Pages/MyOrders/MyOrders";
import ForgotPassword from "./Pages/ForgotPassword/ForgotPassword";
import Login from "./Component/Login";
import Profile from "./Component/Profile";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import ResetPassword from "./Pages/ResetPassword/ResetPassword";
import PaymentResult from "./Pages/Order/PaymentResult";

import { StoreContext } from "./Context/StoreContext";

function AdminRoute({ children }) {
    const { user } = useContext(StoreContext);

    if (!user) return <Navigate to="/" replace />;

    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    const [showLogin, setShowLogin] = useState(false);

    return (
        <>
            <Navbar setShowLogin={setShowLogin} />

            {showLogin && (
                <Login setShowLogin={setShowLogin} />
            )}

            <div className="overflow-x-hidden">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/carts" element={<Cart />} />
                    <Route path="/order" element={<Order />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/my-orders" element={<MyOrders />} />
                    <Route path="/payment-result" element={<PaymentResult />} />

                    <Route
                        path="/forgot-password"
                        element={<ForgotPassword />}
                    />

                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        }
                    />

                    <Route
                        path="/reset-password"
                        element={<ResetPassword />}
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </div>
        </>
    );
}

export default App;