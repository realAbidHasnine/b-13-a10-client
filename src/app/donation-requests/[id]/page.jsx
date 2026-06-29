"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { FaTint, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaHospital, FaHeart, FaUser, FaEnvelope, FaExclamationCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const RequestDetailsPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  
  const [request, setRequest] = useState(null);
  const [loadingRequest, setLoadingRequest] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [processingDonation, setProcessingDonation] = useState(false);

  // 1. Session and Auth Check
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.warning("Please log in to view request details.");
      router.push(`/login`);
    }
  }, [session, isPending, router]);

  // 2. Fetch Request Details
  useEffect(() => {
    if (session?.user && id) {
      const fetchRequest = async () => {
        try {
          const { data: tokenData } = await authClient.token();
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
          const response = await fetch(`${apiUrl}/donation-requests/${id}`, {
            headers: {
              "Authorization": `Bearer ${tokenData?.token}`
            }
          });
          if (!response.ok) {
            throw new Error("Request not found");
          }
          const data = await response.json();
          setRequest(data);
        } catch (error) {
          console.error(error);
          toast.error("Failed to load donation request details.");
        } finally {
          setLoadingRequest(false);
        }
      };
      fetchRequest();
    }
  }, [session, id]);

  const handleDonateConfirm = async (e) => {
    e.preventDefault();
    setProcessingDonation(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const payload = {
        donorName: session.user.name,
        donorEmail: session.user.email,
        donationStatus: "inprogress"
      };

      const { data: tokenData } = await authClient.token();
      const response = await fetch(`${apiUrl}/donation-requests/${id}/donate`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to process donation request.");
      }

      toast.success("Thank you! You have committed to this donation.");
      setModalOpen(false);
      
      // Refresh request data
      const refreshResponse = await fetch(`${apiUrl}/donation-requests/${id}`);
      const updatedData = await refreshResponse.json();
      setRequest(updatedData);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "An error occurred during donation confirmation.");
    } finally {
      setProcessingDonation(false);
    }
  };

  if (isPending || loadingRequest) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  if (!session?.user) {
    return null; // Redirecting
  }

  if (!request) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="text-5xl text-base-content/25 flex justify-center"><FaExclamationCircle /></div>
        <h3 className="text-xl font-bold text-base-content">Request Not Found</h3>
        <p className="text-sm text-base-content/65">
          The requested blood donation post could not be loaded or does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-base-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Donation Request Details</span>
          <h1 className="text-2xl md:text-4xl font-extrabold text-base-content tracking-tight mt-1">
            Urgent: Blood Needed
          </h1>
        </div>
        <div className="bg-red-50 dark:bg-red-950/20 text-red-600 px-4 py-2 rounded-2xl border border-red-500/20 font-black text-lg flex items-center gap-1">
          <FaTint /> {request.bloodGroup}
        </div>
      </div>

      {/* Details Card Grid */}
      <div className="bg-base-100 p-6 md:p-8 rounded-3xl border border-base-200 shadow-xl grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Recipient details */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-base-content border-b border-base-150 pb-2">Recipient & Medical Info</h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-base-content/40 uppercase">Recipient Name</h4>
              <p className="text-base font-extrabold text-base-content mt-0.5">{request.recipientName}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-base-content/40 uppercase">Hospital Name</h4>
              <p className="text-sm font-semibold text-base-content mt-0.5 flex items-center gap-1.5">
                <FaHospital className="text-red-500" /> {request.hospitalName}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-base-content/40 uppercase">Full Address Line</h4>
              <p className="text-sm text-base-content/75 mt-0.5 flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-red-500" /> {request.fullAddressLine}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-base-content/40 uppercase">District & Upazila</h4>
              <p className="text-sm text-base-content/75 mt-0.5">
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
            </div>
          </div>
        </div>

        {/* Schedule & Requester */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-base-content border-b border-base-150 pb-2">Schedule & Status</h3>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-bold text-base-content/40 uppercase">Donation Date</h4>
                <p className="text-sm font-semibold text-base-content mt-0.5 flex items-center gap-1.5">
                  <FaCalendarAlt className="text-base-content/40" /> {request.donationDate}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/40 uppercase">Donation Time</h4>
                <p className="text-sm font-semibold text-base-content mt-0.5 flex items-center gap-1.5">
                  <FaClock className="text-base-content/40" /> {request.donationTime}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-base-content/40 uppercase">Donation Status</h4>
              <span className={`badge font-bold text-xs uppercase px-2.5 py-1 rounded-lg mt-1 text-white ${
                request.donationStatus === "pending" ? "badge-error bg-red-600" :
                request.donationStatus === "inprogress" ? "badge-warning bg-yellow-500" :
                request.donationStatus === "done" ? "badge-success bg-green-600" : "badge-neutral bg-gray-500"
              }`}>
                {request.donationStatus}
              </span>
            </div>

            <div className="p-4 bg-base-50/50 rounded-2xl border border-base-200">
              <h4 className="text-xs font-bold text-base-content/50 uppercase mb-1">Requester Contact</h4>
              <p className="text-xs text-base-content/80 font-bold">{request.requesterName}</p>
              <p className="text-[10px] text-base-content/50">{request.requesterEmail}</p>
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="md:col-span-2 space-y-3 pt-4 border-t border-base-200">
          <h4 className="text-xs font-bold text-base-content/40 uppercase">Request Message / Reason</h4>
          <p className="text-sm text-base-content/85 leading-relaxed bg-base-50 p-5 rounded-2xl border border-base-150">
            {request.requestMessage || "No additional message provided."}
          </p>
        </div>
      </div>

      {/* Action / Donate Button */}
      <div className="flex justify-end">
        {request.donationStatus === "pending" ? (
          <button 
            onClick={() => setModalOpen(true)}
            className="btn btn-error btn-lg border-none hover:bg-red-700 bg-red-600 text-white rounded-2xl px-10 font-bold shadow-lg flex items-center gap-2"
          >
            <FaHeart className="text-sm animate-pulse" /> Donate Now
          </button>
        ) : (
          <div className="alert alert-info rounded-2xl text-xs py-3.5 flex items-center gap-2 font-semibold">
            <FaExclamationCircle className="text-sm" />
            <span>This request is currently in-progress or completed. You cannot donor at this stage.</span>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {modalOpen && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl border border-base-200 shadow-2xl p-6 md:p-8 max-w-md bg-base-100">
            <h3 className="font-extrabold text-xl text-base-content mb-2">Confirm Blood Donation</h3>
            <p className="text-xs text-base-content/60 mb-6 leading-relaxed">
              By confirming, you agree to donate blood for this recipient and your status will change to In-Progress.
            </p>

            <form onSubmit={handleDonateConfirm} className="space-y-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-bold text-xs">Donor Name</span>
                </label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-200 cursor-not-allowed">
                  <FaUser className="text-base-content/40 text-xs" />
                  <input
                    type="text"
                    value={session.user.name}
                    className="grow text-xs text-base-content/60 bg-transparent border-none outline-none cursor-not-allowed"
                    readOnly
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-bold text-xs">Donor Email</span>
                </label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-200 cursor-not-allowed">
                  <FaEnvelope className="text-base-content/40 text-xs" />
                  <input
                    type="email"
                    value={session.user.email}
                    className="grow text-xs text-base-content/60 bg-transparent border-none outline-none cursor-not-allowed"
                    readOnly
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost rounded-xl text-sm"
                  disabled={processingDonation}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-error text-white border-none hover:bg-red-700 bg-red-600 rounded-xl px-6 font-bold text-sm"
                  disabled={processingDonation}
                >
                  {processingDonation ? "Confirming..." : "Confirm Donation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestDetailsPage;
