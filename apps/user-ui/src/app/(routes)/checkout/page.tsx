"use client";
import axiosInstance from "apps/user-ui/src/utils/axiosInstance";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const Page = () => {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [coupon, setCoupon] = useState<any>();
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<"success" | "failed" | null>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [selectedMethod, setSelectedMethod] = useState("telebirr");
  const searchParams = useSearchParams();
  const router = useRouter();

  const sessionId = searchParams.get("sessionId");

  useEffect(() => {
    const fetchSession = async () => {
      if (!sessionId) {
        setError("Invalid session. Please try again.");
        setLoading(false);
        return;
      }

      try {
        const verifyRes = await axiosInstance.get(
          `/order/api/verifying-payment-session?sessionId=${sessionId}`
        );

        const { totalAmount, cart, coupon } = verifyRes.data.session;

        if (totalAmount === undefined || totalAmount === null) {
          throw new Error("Invalid payment session data.");
        }

        setCartItems(cart);
        setCoupon(coupon);
      } catch (err: any) {
        console.error(err);
        setError("Something went wrong while preparing your payment.");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId]);

  const total = cartItems.reduce(
    (sum, item) => sum + item.sale_price * item.quantity,
    0
  );

  const finalAmount = total - (coupon?.discountAmount || 0);

  const handlePayment = async () => {
    setPaymentLoading(true);
    try {
      const res = await axiosInstance.post("/order/api/initiate-payment", {
        amount: finalAmount,
        sessionId,
      });

      setPaymentData(res.data);

      // Create the order
      await axiosInstance.post("/order/api/create-order", {
        sessionId,
        txnRef: res.data.txnRef,
        paymentMethod: selectedMethod,
      });

      setPaymentStatus("success");
    } catch (err: any) {
      console.error(err);
      setPaymentStatus("failed");
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] px-4">
        <div className="w-full text-center">
          <div className="flex justify-center mb-4">
            <XCircle className="text-red-500 w-10 h-10" />
          </div>
          <h2 className="text-xl font-semibold text-red-600 mb-2">
            Payment Failed
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            {error} <br className="hidden sm:block" /> Please go back and try
            checking out again.
          </p>
          <button
            onClick={() => router.push("/cart")}
            className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 transition text-sm font-medium"
          >
            Back to Cart
          </button>
        </div>
      </div>
    );
  }

  if (paymentStatus === "success") {
    return (
      <div className="flex justify-center items-center min-h-[70vh] px-4">
        <div className="bg-white w-full max-w-lg p-8 rounded-md shadow text-center space-y-4">
          <CheckCircle className="text-green-500 w-16 h-16 mx-auto" />
          <h2 className="text-2xl font-bold">Order Placed Successfully!</h2>
          <p className="text-gray-600">
            Your order has been confirmed. You will receive an email confirmation shortly.
          </p>
          {paymentData?.txnRef && (
            <p className="text-sm text-gray-500">
              Transaction Ref: {paymentData.txnRef}
            </p>
          )}
          <button
            onClick={() => router.push("/profile")}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[80vh] px-4 my-10">
      <div className="bg-white w-full max-w-lg p-8 rounded-md shadow space-y-6">
        <h2 className="text-3xl font-bold text-center mb-2">
          Secure Payment Checkout
        </h2>

        {/* Order Summary */}
        <div className="bg-gray-100 p-4 rounded-md text-sm text-gray-700 space-y-2 max-h-52 overflow-y-auto">
          {cartItems.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between text-sm pb-1">
              <span>
                {item.quantity} x {item.title}
              </span>
              <span>ETB {(item.quantity * item.sale_price).toFixed(2)}</span>
            </div>
          ))}

          {!!coupon?.discountAmount && (
            <div className="flex justify-between font-semibold pt-2 border-t border-t-gray-300 mt-2">
              <span>Discount</span>
              <span className="text-green-600">
                ETB {coupon?.discountAmount?.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between font-semibold mt-2">
            <span>Total</span>
            <span>ETB {finalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">Select Payment Method</h3>
          {[
            { id: "telebirr", label: "TeleBirr", color: "bg-green-50 border-green-500" },
            { id: "cbe", label: "CBE (Commercial Bank of Ethiopia)", color: "bg-blue-50 border-blue-500" },
            { id: "bank_transfer", label: "Bank Transfer", color: "bg-yellow-50 border-yellow-500" },
          ].map((method) => (
            <label
              key={method.id}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                selectedMethod === method.id
                  ? method.color
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={selectedMethod === method.id}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className="accent-blue-600"
              />
              <span className="font-medium">{method.label}</span>
            </label>
          ))}
        </div>

        <button
          onClick={handlePayment}
          disabled={paymentLoading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {paymentLoading && <Loader2 className="animate-spin w-5 h-5" />}
          {paymentLoading ? "Processing..." : `Pay ETB ${finalAmount.toFixed(2)}`}
        </button>

        {paymentStatus === "failed" && (
          <div className="flex items-center gap-2 text-red-600 text-sm justify-center">
            <XCircle className="w-5 h-5" />
            Payment failed. Please try again.
          </div>
        )}
      </div>
    </div>
  );
};

export default Page;
