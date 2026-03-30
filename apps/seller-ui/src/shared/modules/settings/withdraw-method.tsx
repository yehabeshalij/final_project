"use client";

import React, { useState } from "react";
import { Banknote, CheckCircle, Save } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "apps/seller-ui/src/utils/axiosInstance";

// Fetch seller payment info
const fetchPaymentInfo = async () => {
  const res = await axiosInstance.get("/product/api/get-seller-payment-info");
  return res?.data?.paymentInfo || null;
};

const WithdrawMethod = () => {
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState("telebirr");
  const [paymentAccount, setPaymentAccount] = useState("");
  const [saved, setSaved] = useState(false);

  const { data: seller, isLoading } = useQuery({
    queryKey: ["seller-payment-info"],
    queryFn: fetchPaymentInfo,
    staleTime: 1000 * 60 * 5,
  });

  React.useEffect(() => {
    if (seller) {
      if (seller.paymentMethod) setPaymentMethod(seller.paymentMethod);
      if (seller.paymentAccount) setPaymentAccount(seller.paymentAccount);
    }
  }, [seller]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post("/auth/api/save-payment-info", {
        sellerId: seller?.id,
        paymentMethod,
        paymentAccount,
      });
      return res.data;
    },
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ["seller-payment-info"] });
      setTimeout(() => setSaved(false), 3000);
    },
  });

  return (
    <div className="max-w-2xl space-y-6">
      {/* Withdraw Method Header */}
      <div className="px-4 rounded-lg">
        <div className="flex items-center gap-3">
          <Banknote size={22} className="text-blue-400" />
          <div>
            <h3 className="text-white font-semibold">Payment Method</h3>
            <p className="text-gray-400 text-sm">
              Manage your payment and withdrawal settings.
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 rounded-lg">
        {isLoading ? (
          <p className="text-gray-400">Loading...</p>
        ) : (
          <div className="p-4 border border-gray-700 rounded-md space-y-4">
            {seller?.paymentMethod && (
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle size={22} className="text-green-400" />
                <div>
                  <p className="text-white font-semibold">
                    Current: {seller.paymentMethod === "telebirr" ? "TeleBirr" : seller.paymentMethod === "cbe" ? "CBE" : "Bank Transfer"}
                  </p>
                  <p className="text-gray-400 text-sm">{seller.paymentAccount}</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <label className="block text-gray-400 text-sm">Payment Method</label>
              <select
                className="w-full p-2 bg-gray-800 border border-gray-600 rounded text-white"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="telebirr">TeleBirr</option>
                <option value="cbe">Commercial Bank of Ethiopia (CBE)</option>
                <option value="bank_transfer">Other Bank Transfer</option>
              </select>

              <label className="block text-gray-400 text-sm">
                {paymentMethod === "telebirr" ? "TeleBirr Phone Number" : "Bank Account Number"}
              </label>
              <input
                type="text"
                placeholder={paymentMethod === "telebirr" ? "+251912345678" : "Account number"}
                className="w-full p-2 bg-gray-800 border border-gray-600 rounded text-white"
                value={paymentAccount}
                onChange={(e) => setPaymentAccount(e.target.value)}
              />

              <button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending || !paymentAccount}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {saveMutation.isPending ? "Saving..." : "Save Payment Info"}
              </button>

              {saved && (
                <p className="text-green-400 text-sm flex items-center gap-1">
                  <CheckCircle size={14} /> Payment info saved successfully!
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WithdrawMethod;
