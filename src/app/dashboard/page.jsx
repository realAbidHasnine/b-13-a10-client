"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { 
  FaTint, FaPlusCircle, FaList, FaUsers, FaHeart, FaMoneyBillWave, 
  FaCalendarAlt, FaClock, FaMapMarkerAlt, FaEdit, FaTrash, FaEye, 
  FaCheckCircle, FaTimesCircle, FaExclamationCircle 
} from "react-icons/fa";
import { toast } from "react-toastify";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const DashboardHome = () => {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState({ users: 0, funds: 0, requests: 0 });
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  const role = session?.user?.role || "donor";

  const fetchData = async () => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      if (role === "admin" || role === "volunteer") {
        // Fetch Admin Stats
        const statsRes = await fetch(`${apiUrl}/admin-stats`, {
          headers: {
            "Authorization": `Bearer ${tokenData?.token}`
          }
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
          
          // Format chart data from API
          setChartData(statsData.chartData || [
            { name: "Mon", requests: 3 },
            { name: "Tue", requests: 7 },
            { name: "Wed", requests: 5 },
            { name: "Thu", requests: 10 },
            { name: "Fri", requests: 8 },
            { name: "Sat", requests: 12 },
            { name: "Sun", requests: 15 }
          ]);
        }
      } else {
        // Fetch Donor's 3 Recent Requests
        const email = session.user.email;
        const res = await fetch(`${apiUrl}/donation-requests/recent?email=${email}`, {
          headers: {
            "Authorization": `Bearer ${tokenData?.token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRecentRequests(data);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchData();
    }
  }, [session, role]);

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
      fetchData(); // Reload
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
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error("Error deleting request.");
    }
  };

  if (!session?.user) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 p-8 md:p-10 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-12 -translate-y-12 blur-xl"></div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Welcome back, {session.user.name}!
        </h1>
        <p className="text-sm text-red-100/90 mt-2 max-w-lg leading-relaxed">
          You are currently logged in as a <span className="font-extrabold uppercase">{role}</span>. Thank you for supporting the LifeStream network.
        </p>
      </div>

      {/* ADMIN & VOLUNTEER VIEW */}
      {(role === "admin" || role === "volunteer") && (
        <div className="space-y-10 animate-fadeIn">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
              <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl">
                <FaUsers className="text-2xl" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/40 uppercase">Total Donors</h4>
                <p className="text-2xl font-black text-base-content mt-1">{stats.users}</p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-2xl">
                <FaMoneyBillWave className="text-2xl" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/40 uppercase">Total Funding</h4>
                <p className="text-2xl font-black text-base-content mt-1">${stats.funds.toFixed(2)}</p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 text-blue-600 rounded-2xl">
                <FaTint className="text-2xl" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/40 uppercase">Donation Requests</h4>
                <p className="text-2xl font-black text-base-content mt-1">{stats.requests}</p>
              </div>
            </div>
          </div>

          {/* Chart Section */}
          <div className="bg-base-100 p-6 md:p-8 rounded-3xl border border-base-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-extrabold text-lg text-base-content">Donation Request Distribution</h3>
              <p className="text-xs text-base-content/50 mt-0.5">Visualizing the frequency of blood requests over time</p>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                  <Bar dataKey="requests" fill="#ef4444" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* DONOR VIEW */}
      {role === "donor" && (
        <div className="space-y-6 animate-fadeIn">
          {recentRequests.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-base-content">Recent Donation Requests</h2>
                  <p className="text-xs text-base-content/50">Your 3 most recent blood requests</p>
                </div>
                <Link 
                  href="/dashboard/my-donation-requests" 
                  className="btn btn-sm btn-outline border-red-200 hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 rounded-xl font-bold"
                >
                  View All Requests
                </Link>
              </div>

              {/* Table */}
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
                    {recentRequests.map((req) => (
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
                                  title="Mark as Done"
                                  className="btn btn-success btn-xs text-white rounded-md px-2"
                                >
                                  Done
                                </button>
                                <button
                                  onClick={() => handleStatusChange(req._id, "canceled")}
                                  title="Cancel Donation"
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
            </div>
          ) : (
            <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-4 max-w-lg mx-auto shadow-inner">
              <div className="text-5xl text-base-content/25 flex justify-center"><FaExclamationCircle /></div>
              <h3 className="text-xl font-bold text-base-content">No Donation Requests</h3>
              <p className="text-sm text-base-content/65 leading-relaxed">
                You have not made any blood requests yet. Click Create Request in the sidebar to post your first request.
              </p>
              <Link
                href="/dashboard/create-donation-request"
                className="btn btn-error border-none hover:bg-red-700 bg-red-600 text-white rounded-xl font-bold px-6 inline-flex items-center gap-1.5 mt-2"
              >
                <FaPlusCircle /> Create Request
              </Link>
            </div>
          )}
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

export default DashboardHome;
