"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { FaEllipsisV, FaUserCheck, FaUserSlash, FaUserShield, FaUserEdit, FaFilter, FaExclamationCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const AllUsersPage = () => {
  const { data: session } = authClient.useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchUsers = async () => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/users?status=${statusFilter}`, {
        headers: {
          "Authorization": `Bearer ${tokenData?.token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch users.");
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load users database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user && session.user.role === "admin") {
      fetchUsers();
    }
  }, [session, statusFilter]);

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/users/${userId}/status`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error("Failed to update user status.");
      }

      toast.success(`User successfully ${newStatus === "blocked" ? "blocked" : "unblocked"}!`);
      fetchUsers();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to update status.");
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/users/${userId}/role`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      if (!response.ok) {
        throw new Error("Failed to update user role.");
      }

      toast.success(`User role successfully changed to ${newRole}!`);
      fetchUsers();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to update role.");
    }
  };

  if (!session?.user || session.user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="text-5xl text-red-500 flex justify-center"><FaExclamationCircle /></div>
        <h3 className="text-xl font-bold text-base-content">Access Denied</h3>
        <p className="text-sm text-base-content/65">
          Only administrators are authorized to access the user management database.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-base-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Admin Console</span>
          <h1 className="text-3xl font-extrabold text-base-content mt-1">User Management</h1>
          <p className="text-xs text-base-content/60">Manage user roles, statuses, and login permissions</p>
        </div>

        {/* Filter select */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-base-content/50 uppercase flex items-center gap-1">
            <FaFilter /> Filter Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select select-bordered select-sm rounded-xl focus:outline-red-500 bg-base-100 text-sm border-base-300"
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {/* Users table */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner loading-lg text-red-600"></span>
        </div>
      ) : users.length > 0 ? (
        <div className="overflow-x-auto bg-base-100 rounded-3xl border border-base-200 shadow-xl">
          <table className="table w-full">
            <thead className="bg-base-200/50">
              <tr>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 pl-6">Avatar</th>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">User Name</th>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Email</th>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Role</th>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4">Status</th>
                <th className="font-extrabold text-xs uppercase text-base-content/60 py-4 text-center pr-6">Manage</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id || user.id} className="hover:bg-base-50/50 transition-colors">
                  <td className="py-4 pl-6">
                    <div className="avatar">
                      <div className="w-10 h-10 rounded-full bg-base-200">
                        <img 
                          src={user.image || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"} 
                          alt="Avatar" 
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 font-bold text-sm text-base-content">{user.name}</td>
                  <td className="py-4 text-xs text-base-content/75">{user.email}</td>
                  <td className="py-4">
                    <span className={`badge font-bold text-[9px] uppercase px-2 py-0.5 rounded-md text-white ${
                      user.role === "admin" ? "bg-red-600 border-none" :
                      user.role === "volunteer" ? "bg-blue-600 border-none" : "bg-gray-500 border-none"
                    }`}>
                      {user.role || 'Donor'}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className={`badge font-bold text-[9px] uppercase px-2 py-0.5 rounded-md text-white ${
                      user.status === "blocked" ? "bg-red-600 border-none" : "bg-emerald-600 border-none"
                    }`}>
                      {user.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-4 text-center pr-6">
                    <div className="dropdown dropdown-left">
                      <div tabIndex={0} role="button" className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-red-600">
                        <FaEllipsisV />
                      </div>
                      <ul tabIndex={0} className="dropdown-content menu menu-sm z-[1] p-2 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-250">
                        {user.status === "active" ? (
                          <li>
                            <button onClick={() => handleUpdateStatus(user._id || user.id, "blocked")} className="text-red-600 font-semibold hover:bg-red-50 flex items-center gap-2">
                              <FaUserSlash className="text-xs" /> Block User
                            </button>
                          </li>
                        ) : (
                          <li>
                            <button onClick={() => handleUpdateStatus(user._id || user.id, "active")} className="text-emerald-600 font-semibold hover:bg-emerald-50 flex items-center gap-2">
                              <FaUserCheck className="text-xs" /> Unblock User
                            </button>
                          </li>
                        )}
                        
                        {user.role !== "volunteer" && (
                          <li>
                            <button onClick={() => handleUpdateRole(user._id || user.id, "volunteer")} className="text-blue-600 font-semibold hover:bg-blue-50 flex items-center gap-2">
                              <FaUserEdit className="text-xs" /> Make Volunteer
                            </button>
                          </li>
                        )}

                        {user.role !== "admin" && (
                          <li>
                            <button onClick={() => handleUpdateRole(user._id || user.id, "admin")} className="text-purple-600 font-semibold hover:bg-purple-50 flex items-center gap-2">
                              <FaUserShield className="text-xs" /> Make Admin
                            </button>
                          </li>
                        )}
                      </ul>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-3 shadow-inner max-w-lg mx-auto">
          <div className="text-4xl text-base-content/20 flex justify-center"><FaExclamationCircle /></div>
          <h3 className="text-lg font-bold text-base-content">No Users Found</h3>
          <p className="text-sm text-base-content/65">
            No users match the selected status filter.
          </p>
        </div>
      )}
    </div>
  );
};

export default AllUsersPage;
