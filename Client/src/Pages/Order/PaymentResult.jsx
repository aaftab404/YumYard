
import React, { useEffect, useRef, useState, useContext } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { StoreContext } from "../../Context/StoreContext";
import { verifyPhonePePayment } from "../../services/api";
import Footer from "../../Component/Footer";

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setCartItems } = useContext(StoreContext);

  const merchantOrderId = searchParams.get("merchantOrderId");

  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [message, setMessage] = useState("Verifying your payment...");
  const [orderId, setOrderId] = useState(null);

  const verificationStarted = useRef(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (verificationStarted.current) return;

      verificationStarted.current = true;

      if (!merchantOrderId) {
        setPaymentStatus("failed");
        setMessage("Payment reference is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await verifyPhonePePayment(merchantOrderId);

        if (!response.success) {
          throw new Error(response.message || "Payment verification failed.");
        }

        setPaymentStatus(response.paymentStatus);
        setOrderId(response.orderId);
        setMessage(response.message);

        if (response.paymentStatus === "paid") {
          setCartItems({});
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        setPaymentStatus("error");
        setMessage(
          error.message || "Unable to verify your payment. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [merchantOrderId, setCartItems]);

  const isPaid = paymentStatus === "paid";
  const isFailed = paymentStatus === "failed";

  return (
    <div className="min-h-screen bg-gray-50 pt-24 sm:pt-32">
      <div className="mx-auto max-w-lg px-4 py-10 sm:py-16">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:rounded-3xl sm:p-8">

          <div
            className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
              loading
                ? "bg-blue-100 text-blue-600"
                : isPaid
                ? "bg-green-100 text-green-600"
                : isFailed
                ? "bg-red-100 text-red-600"
                : "bg-yellow-100 text-yellow-600"
            }`}
          >
            {loading ? (
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            ) : isPaid ? (
              "✓"
            ) : isFailed ? (
              "✕"
            ) : (
              "!"
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {loading
              ? "Verifying Payment"
              : isPaid
              ? "Payment Successful!"
              : isFailed
              ? "Payment Failed"
              : "Payment Status"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500 sm:text-base">
            {message}
          </p>

          {orderId && (
            <div className="my-6 rounded-xl bg-gray-50 p-4 text-left">
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="mt-1 font-bold text-gray-900">
                #{orderId}
              </p>

              <p className="mt-4 text-sm text-gray-500">
                Payment Status
              </p>
              <p
                className={`mt-1 text-sm font-semibold capitalize ${
                  isPaid ? "text-green-600" : "text-yellow-600"
                }`}
              >
                {paymentStatus}
              </p>
            </div>
          )}

          {!loading && (
            <>
              <button
                type="button"
                onClick={() => navigate("/my-orders")}
                className="w-full rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                View My Orders
              </button>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-3 w-full rounded-xl border border-orange-200 px-5 py-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
              >
                Continue Shopping
              </button>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PaymentResult;
