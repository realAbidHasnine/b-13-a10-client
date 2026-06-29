"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { 
  FaTint, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaEdit, FaTrash, 
  FaEye, FaExclamationCircle, FaFilter, FaChevronLeft, FaChevronRight 
} from "react-icons/fa";
import { toast } from "react-toastify";

const AllBloodDonationRequests = () => {
  const { data: session } = authClient.useSession();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination States
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const limit = 5; // Items per page
  const role = session?.user?.role || "donor";
  const isVolunteer = role === "volunteer";

  const fetchRequests = async () => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const queryParams = new URLSearchParams({
        status: statusFilter,
        page: currentPage,
        limit
      });

      const response = await fetch(`${apiUrl}/donation-requests/all-requests?${queryParams.toString()}`, {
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
      toast.error("Failed to load requests database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user && (role === "admin" || role === "volunteer")) {
      fetchRequests();
    }
  }, [session, role, statusFilter, currentPage]);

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
      toast.error("Failed to update request status.");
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

  if (!session?.user || (role !== "admin" && role !== "volunteer")) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="text-5xl text-red-500 flex justify-center"><FaExclamationCircle /></div>
        <h3 className="text-xl font-bold text-base-content">Access Denied</h3>
        <p className="text-sm text-base-content/65">
          You are not authorized to view the master donation requests board.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-base-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">{role} Console</span>
          <h1 className="text-3xl font-extrabold text-base-content mt-1">All Donation Requests</h1>
          <p className="text-xs text-base-content/60">View and update the status of all requests in the system</p>
        </div>

        {/* Filter select */}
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

      {/* Main Table */}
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
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 pl-6">Requester</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Recipient</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Location</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Date & Time</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Blood Group</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Status</th>
                  <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 text-center pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-base-50/50 transition-colors">
                    <td className="py-4 pl-6">
                      <div>
                        <div className="font-bold text-base-content">{req.requesterName}</div>
                        <div className="text-[10px] text-base-content/50 mt-0.5">{req.requesterEmail}</div>
                      </div>
                    </td>
                    <td className="py-4 font-bold text-sm text-base-content">{req.recipientName}</td>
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
                    <td className="py-4 text-center pr-6">
                      <div className="flex items-center justify-center gap-2">
                        {/* Done / Cancel status updates (Allowed for both Admin & Volunteer) */}
                        {req.donationStatus === "inprogress" && (
                          <>
                            <button
                              onClick={() => handleStatusChange(req._id, "done")}
                              className="btn btn-success btn-xs text-white rounded-md px-2"
                              title="Mark as Done"
                            >
                              Done
                            </button>
                            <button
                              onClick={() => handleStatusChange(req._id, "canceled")}
                              className="btn btn-error btn-xs text-white rounded-md px-2"
                              title="Cancel Request"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {/* View link (Allowed for both) */}
                        <a
                          href={`/donation-requests/${req._id}`}
                          className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-md transition-colors"
                          title="View Details"
                        >
                          <FaEye />
                        </a>

                        {/* Edit link (Admin ONLY - restricted for volunteer) */}
                        {!isVolunteer && (
                          <a
                            href={`/dashboard/edit-donation-request/${req._id}`}
                            className="p-1.5 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md transition-colors"
                            title="Edit Request"
                          >
                            <FaEdit />
                          </a>
                        )}

                        {/* Delete button (Admin ONLY - restricted for volunteer) */}
                        {!isVolunteer && (
                          <button
                            onClick={() => setDeleteId(req._id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-colors"
                            title="Delete Request"
                          >
                            <FaTrash />
                          </button>
                        )}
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
            No donation requests match status "{statusFilter}".
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin Only) */}
      {!isVolunteer && deleteId && (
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

export default AllBloodDonationRequests;
