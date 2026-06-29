"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/Components/CheckoutForm";
import { FaHandHoldingUsd, FaHistory, FaHeart, FaExclamationCircle, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";

// Initialize Stripe Client
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

const FundingPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  
  const [funds, setFunds] = useState([]);
  const [loadingFunds, setLoadingFunds] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [donateAmount, setDonateAmount] = useState("10");
  const [showStripe, setShowStripe] = useState(false);

  // 1. Session check to protect private route
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.warning("Please login to view this page.");
      router.push("/login");
    }
  }, [session, isPending, router]);

  // 2. Fetch Funds data
  const fetchFunds = async () => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/funding`, {
        headers: {
          "Authorization": `Bearer ${tokenData?.token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch funds.");
      }
      const data = await response.json();
      setFunds(data);
    } catch (error) {
      console.error(error);
      toast.error("Error loading funds history.");
    } finally {
      setLoadingFunds(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchFunds();
    }
  }, [session]);

  const handleOpenStripe = (e) => {
    e.preventDefault();
    const amt = parseFloat(donateAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Please enter a valid donation amount.");
      return;
    }
    setShowStripe(true);
  };

  const handlePaymentSuccess = () => {
    setShowStripe(false);
    setModalOpen(false);
    setDonateAmount("10");
    // Refresh history
    fetchFunds();
  };

  if (isPending || (session?.user && loadingFunds)) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  if (!session?.user) {
    return null; // Redirecting
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-12">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-base-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Support our cause</span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-base-content leading-none mt-1">
            Donation & Funding
          </h1>
          <p className="text-sm text-base-content/65 mt-2">
            Contribute to purchase medical equipment, fund blood testing drives, and support volunteers.
          </p>
        </div>
        <div>
          <button
            onClick={() => {
              setModalOpen(true);
              setShowStripe(false);
            }}
            className="btn btn-error btn-lg border-none hover:bg-red-700 bg-red-600 text-white rounded-2xl px-8 font-bold shadow-lg flex items-center gap-2"
          >
            <FaHandHoldingUsd className="text-xl" /> Give Fund
          </button>
        </div>
      </div>

      {/* Funds Table */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
          <FaHistory className="text-red-500" /> Donation History
        </h2>

        {funds.length > 0 ? (
          <div className="overflow-x-auto bg-base-100 rounded-3xl border border-base-200 shadow-xl">
            <table className="table w-full">
              {/* head */}
              <thead className="bg-base-200/50">
                <tr>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 pl-6">Donor</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Transaction ID</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Date</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 text-right pr-6">Amount</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((fund) => (
                  <tr key={fund._id} className="hover:bg-base-50/50 transition-colors">
                    <td className="py-4 pl-6">
                      <div>
                        <div className="font-bold text-base-content">{fund.userName}</div>
                        <div className="text-[10px] text-base-content/50 mt-0.5">{fund.userEmail}</div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-base-content/75 py-4">{fund.transactionId}</td>
                    <td className="text-sm text-base-content/70 py-4">{fund.date}</td>
                    <td className="text-right py-4 pr-6">
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                        ${fund.amount.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-3 shadow-inner max-w-lg mx-auto">
            <div className="text-4xl text-base-content/20 flex justify-center"><FaExclamationCircle /></div>
            <h3 className="text-lg font-bold text-base-content">No Contributions Yet</h3>
            <p className="text-sm text-base-content/65">
              Be the first to donate fund and support our blood donation hub campaigns!
            </p>
          </div>
        )}
      </div>

      {/* Give Fund Modal */}
      {modalOpen && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl border border-base-200 shadow-2xl p-6 md:p-8 max-w-md bg-base-100 relative">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-base-content/40 hover:text-base-content transition-colors"
            >
              <FaTimes className="text-sm" />
            </button>

            <h3 className="font-extrabold text-xl text-base-content mb-1">Make a Contribution</h3>
            <p className="text-xs text-base-content/60 mb-6">
              Enter the amount you would like to fund. Stripe sandbox cards are accepted.
            </p>

            {!showStripe ? (
              <form onSubmit={handleOpenStripe} className="space-y-4">
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text font-bold text-xs">Donation Amount (USD)</span>
                  </label>
                  <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
                    <span className="text-base-content/50 font-bold">$</span>
                    <input
                      type="number"
                      min="1"
                      placeholder="10"
                      value={donateAmount}
                      onChange={(e) => setDonateAmount(e.target.value)}
                      className="grow text-sm bg-transparent border-none focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-error w-full text-white font-bold rounded-xl border-none hover:bg-red-700 bg-red-600 mt-2"
                >
                  Proceed to Payment
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-base-50 p-4 rounded-xl border border-base-200 text-sm">
                  <span className="text-base-content/75 font-semibold">Total Amount</span>
                  <span className="font-extrabold text-red-600">${donateAmount}.00</span>
                </div>
                
                {/* Stripe Provider Wrapper */}
                <Elements stripe={stripePromise}>
                  <CheckoutForm 
                    amount={donateAmount} 
                    session={session} 
                    onSuccess={handlePaymentSuccess} 
                  />
                </Elements>
                
                <button
                  onClick={() => setShowStripe(false)}
                  className="btn btn-ghost btn-xs w-full text-base-content/40 hover:text-base-content/80 mt-2"
                >
                  Back to enter amount
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FundingPage;
