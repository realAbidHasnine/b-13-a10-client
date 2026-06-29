"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { 
  FaTint, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaEdit, FaTrash, 
  FaEye, FaExclamationCircle, FaFilter, FaChevronLeft, FaChevronRight 
} from "react-icons/fa";
import { toast } from "react-toastify";

const MyDonationRequests = () => {
  const { data: session } = authClient.useSession();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination States
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const limit = 5; // Number of items per page

  const fetchRequests = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const email = session.user.email;
      const queryParams = new URLSearchParams({
        email,
        status: statusFilter,
        page: currentPage,
        limit
      });

      const { data: tokenData } = await authClient.token();
      const response = await fetch(`${apiUrl}/donation-requests/my-requests?${queryParams.toString()}`, {
        headers: {
          "Authorization": `Bearer ${tokenData?.token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch requests.");
      }
      const data = await response.json();
      setRequests(data.requests);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchRequests();
    }
  }, [session, statusFilter, currentPage]);

  const handleStatusChange = async (requestId, newStatus) => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/donation-requests/${requestId}/status`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error("Failed to update status.");
      }

      toast.success(`Request marked as ${newStatus}!`);
      fetchRequests(); // Reload
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status.");
    }
  };

  const handleDeleteRequest = async () => {
    if (!deleteId) return;

    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/donation-requests/${deleteId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${tokenData?.token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to delete request.");
      }

      toast.success("Request deleted successfully!");
      setDeleteId(null);
      fetchRequests();
    } catch (error) {
      console.error(error);
      toast.error("Error deleting request.");
    }
  };

  if (!session?.user) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-base-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Personal Board</span>
          <h1 className="text-3xl font-extrabold text-base-content mt-1">My Donation Requests</h1>
          <p className="text-xs text-base-content/60">View, update, and manage all your blood donation requests</p>
        </div>

        {/* Filter Select */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-base-content/50 uppercase flex items-center gap-1">
            <FaFilter /> Status Filter:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1); // Reset page
            }}
            className="select select-bordered select-sm rounded-xl focus:outline-red-500 bg-base-100 text-sm border-base-300"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Done</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner loading-lg text-red-600"></span>
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-6">
          <div className="overflow-x-auto bg-base-100 rounded-3xl border border-base-200 shadow-xl">
            <table className="table w-full">
              <thead className="bg-base-200/50">
                <tr>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 pl-6">Recipient</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Location</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Date & Time</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Blood Group</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Status</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Donor Details</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 text-center pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-base-50/50 transition-colors">
                    <td className="py-4 pl-6">
                      <div className="font-bold text-base-content">{req.recipientName}</div>
                    </td>
                    <td className="py-4 text-sm text-base-content/75">
                      <div>{req.recipientUpazila}</div>
                      <div className="text-[10px] text-base-content/50 mt-0.5">{req.recipientDistrict}</div>
                    </td>
                    <td className="py-4 text-sm text-base-content/75">
                      <div className="flex items-center gap-1.5"><FaCalendarAlt className="text-base-content/30" /> {req.donationDate}</div>
                      <div className="flex items-center gap-1.5 text-[10px] text-base-content/50 mt-0.5"><FaClock className="text-base-content/30" /> {req.donationTime}</div>
                    </td>
                    <td className="py-4">
                      <span className="badge badge-error text-white font-extrabold text-xs">
                        {req.bloodGroup}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className={`badge font-bold text-[9px] uppercase px-2 py-0.5 rounded-md text-white ${
                        req.donationStatus === "pending" ? "bg-red-600 border-none" :
                        req.donationStatus === "inprogress" ? "bg-yellow-500 border-none" :
                        req.donationStatus === "done" ? "bg-green-600 border-none" : "bg-gray-500 border-none"
                      }`}>
                        {req.donationStatus}
                      </span>
                    </td>
                    <td className="py-4 text-xs">
                      {req.donationStatus === "inprogress" && req.donorName ? (
                        <div>
                          <div className="font-semibold text-base-content">{req.donorName}</div>
                          <div className="text-[10px] text-base-content/40 mt-0.5">{req.donorEmail}</div>
                        </div>
                      ) : (
                        <span className="text-base-content/30">N/A</span>
                      )}
                    </td>
                    <td className="py-4 text-center pr-6">
                      <div className="flex items-center justify-center gap-2">
                        {/* Done / Cancel buttons if In-Progress */}
                        {req.donationStatus === "inprogress" && (
                          <>
                            <button
                              onClick={() => handleStatusChange(req._id, "done")}
                              className="btn btn-success btn-xs text-white rounded-md px-2"
                            >
                              Done
                            </button>
                            <button
                              onClick={() => handleStatusChange(req._id, "canceled")}
                              className="btn btn-error btn-xs text-white rounded-md px-2"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {/* View link */}
                        <a
                          href={`/donation-requests/${req._id}`}
                          className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-md transition-colors"
                          title="View Details"
                        >
                          <FaEye />
                        </a>

                        {/* Edit link */}
                        <a
                          href={`/dashboard/edit-donation-request/${req._id}`}
                          className="p-1.5 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md transition-colors"
                          title="Edit Request"
                        >
                          <FaEdit />
                        </a>

                        {/* Delete button */}
                        <button
                          onClick={() => setDeleteId(req._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-colors"
                          title="Delete Request"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn btn-sm btn-outline rounded-xl flex items-center gap-1 disabled:opacity-40"
              >
                <FaChevronLeft className="text-xs" /> Prev
              </button>
              <span className="text-sm font-bold text-base-content/75">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn btn-sm btn-outline rounded-xl flex items-center gap-1 disabled:opacity-40"
              >
                Next <FaChevronRight className="text-xs" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-3 shadow-inner max-w-lg mx-auto">
          <div className="text-4xl text-base-content/20 flex justify-center"><FaExclamationCircle /></div>
          <h3 className="text-lg font-bold text-base-content">No Requests Found</h3>
          <p className="text-sm text-base-content/65">
            You don't have any requests matching status "{statusFilter}".
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl border border-base-200 shadow-2xl p-6 bg-base-100 max-w-sm">
            <h3 className="font-extrabold text-lg text-base-content">Delete Request</h3>
            <p className="text-xs text-base-content/60 mt-2 leading-relaxed">
              Are you sure you want to permanently delete this blood donation request? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-6">
              <button 
                onClick={() => setDeleteId(null)}
                className="btn btn-ghost rounded-xl text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteRequest}
                className="btn btn-error text-white border-none hover:bg-red-700 bg-red-600 rounded-xl px-5 font-bold text-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyDonationRequests;
