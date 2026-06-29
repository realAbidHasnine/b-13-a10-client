"use client";

import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { FaCreditCard, FaHeart, FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

const CheckoutForm = ({ amount, session, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const card = elements.getElement(CardElement);
    if (card === null) {
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      // 1. Create PaymentIntent on the backend
      const res = await fetch(`${apiUrl}/create-payment-intent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify({ amount }),
      });

      if (!res.ok) {
        throw new Error("Failed to initialize payment intent.");
      }

      const { clientSecret } = await res.json();

      // 2. Confirm card payment
      const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: card,
            billing_details: {
              name: session?.user?.name || "Anonymous Donor",
              email: session?.user?.email || "anonymous@example.com",
            },
          },
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        toast.error(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        // 3. Save funding record to database
        const fundRes = await fetch(`${apiUrl}/funding`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${tokenData?.token}`
          },
          body: JSON.stringify({
            userName: session.user.name,
            userEmail: session.user.email,
            amount: parseFloat(amount),
            transactionId: paymentIntent.id,
            date: new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            }),
          }),
        });

        if (fundRes.ok) {
          toast.success(`Thank you! Successfully donated $${amount}.`);
          onSuccess(paymentIntent.id);
        } else {
          toast.error("Payment succeeded, but logging failed. Contact support.");
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Payment processing failed.");
      toast.error(err.message || "Payment processing failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-4 bg-base-50 rounded-2xl border border-base-200">
        <label className="label-text block font-bold text-xs text-base-content/75 mb-3 flex items-center gap-1.5">
          <FaCreditCard className="text-red-500" /> Card Details
        </label>
        
        <div className="p-3 bg-white dark:bg-neutral rounded-xl border border-base-300">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "15px",
                  color: "#1f2937",
                  fontFamily: "Outfit, Inter, sans-serif",
                  "::placeholder": {
                    color: "#9ca3af",
                  },
                },
                invalid: {
                  color: "#ef4444",
                },
              },
            }}
          />
        </div>
      </div>

      {error && (
        <div className="text-xs text-red-500 font-semibold px-1">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn btn-error w-full text-white font-bold rounded-2xl border-none hover:bg-red-700 bg-red-600 flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <FaSpinner className="animate-spin text-sm" />
            Processing Payment...
          </>
        ) : (
          <>
            <FaHeart className="text-xs animate-pulse" />
            Confirm Payment (${amount})
          </>
        )}
      </button>
    </form>
  );
};

export default CheckoutForm;
