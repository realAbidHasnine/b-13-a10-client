"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaTint, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaHeart, FaExclamationCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const DonationRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const response = await fetch(`${apiUrl}/public-donation-requests`);
        if (!response.ok) {
          throw new Error("Failed to fetch donation requests.");
        }
        const data = await response.json();
        setRequests(data);
      } catch (error) {
        console.error(error);
        toast.error("Error fetching donation requests.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 space-y-12">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-red-600">Emergency Board</span>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-base-content leading-none">
          Active Donation Requests
        </h1>
        <div className="w-16 h-1 bg-red-600 rounded-full mx-auto mt-2"></div>
        <p className="text-sm text-base-content/75 leading-relaxed">
          Below are the active, pending blood donation requests. If you match a blood group, click View Details to coordinate a donation.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner loading-lg text-red-600"></span>
        </div>
      ) : requests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {requests.map(req => (
            <div key={req._id} className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative group min-h-[300px]">
              
              {/* Blood Group Tag */}
              <div className="absolute top-6 right-6 bg-red-50 dark:bg-red-950/20 text-red-600 w-12 h-12 rounded-full border border-red-500/20 flex flex-col items-center justify-center font-black group-hover:scale-105 transition-transform duration-200">
                <span className="text-xs leading-none">Group</span>
                <span className="text-sm leading-none mt-0.5">{req.bloodGroup}</span>
              </div>

              {/* Main Content */}
              <div className="space-y-4">
                <div>
                  <span className="badge badge-error badge-xs font-bold text-[9px] uppercase px-1.5 py-0.5 text-white mb-2">
                    Pending
                  </span>
                  <h3 className="text-xl font-extrabold text-base-content truncate pr-14">
                    {req.recipientName}
                  </h3>
                </div>

                <div className="space-y-2 text-sm text-base-content/70">
                  <div className="flex items-center gap-2.5">
                    <FaMapMarkerAlt className="text-red-500 shrink-0 text-xs" />
                    <span className="truncate">{req.recipientUpazila}, {req.recipientDistrict}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <FaCalendarAlt className="text-base-content/40 shrink-0 text-xs" />
                    <span>{req.donationDate}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <FaClock className="text-base-content/40 shrink-0 text-xs" />
                    <span>{req.donationTime}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 mt-6 border-t border-base-200 flex justify-between items-center">
                <div className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
                  <FaHeart className="animate-pulse" /> Urgent Need
                </div>
                <Link 
                  href={`/donation-requests/${req._id}`} 
                  className="btn btn-sm btn-error text-white border-none rounded-xl hover:bg-red-700 bg-red-600 px-4 font-bold"
                >
                  View Details
                </Link>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-4 max-w-lg mx-auto shadow-inner">
          <div className="text-5xl text-base-content/25 flex justify-center"><FaExclamationCircle /></div>
          <h3 className="text-xl font-bold text-base-content">No Pending Requests</h3>
          <p className="text-sm text-base-content/65">
            There are currently no active blood donation requests. All previous requests have been matched or cancelled.
          </p>
        </div>
      )}
    </div>
  );
};

export default DonationRequestsPage;
