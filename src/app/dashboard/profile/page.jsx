"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { FaUser, FaEnvelope, FaTint, FaMapMarkerAlt, FaEdit, FaSave, FaTimes, FaSpinner, FaLink } from "react-icons/fa";
import { toast } from "react-toastify";
import { districts, upazilas } from "@/lib/geocode";

const ProfilePage = () => {
  const { data: session, isPending } = authClient.useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [image, setImage] = useState("");

  // Geolocation States
  const [filteredUpazilas, setFilteredUpazilas] = useState([]);

  // Initialize form with session data
  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setBloodGroup(session.user.bloodGroup || "");
      setDistrict(session.user.district || "");
      setUpazila(session.user.upazila || "");
      setImage(session.user.image || "");
    }
  }, [session]);

  // Update Upazilas when District changes
  useEffect(() => {
    if (district) {
      const districtObj = districts.find(d => d.name === district);
      if (districtObj) {
        setFilteredUpazilas(upazilas.filter(u => u.district_id === districtObj.id));
      } else {
        setFilteredUpazilas([]);
      }
    } else {
      setFilteredUpazilas([]);
    }
  }, [district]);

  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: tokenData } = await authClient.token();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/users/update-profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify({
          userId: session.user.id,
          name,
          bloodGroup,
          district,
          upazila,
          image,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile.");
      }

      toast.success("Profile updated successfully! Reloading session...");
      
      setIsEditing(false);
      window.location.reload();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update profile details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-base-200 pb-6">
        <div className="text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Personal Info</span>
          <h1 className="text-3xl font-extrabold text-base-content mt-1">My Profile</h1>
          <p className="text-xs text-base-content/60">View and update your donor credentials</p>
        </div>
        <div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-outline border-red-200 hover:border-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 rounded-xl px-5 font-bold flex items-center gap-2"
            >
              <FaEdit /> Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setName(session.user.name || "");
                  setBloodGroup(session.user.bloodGroup || "");
                  setDistrict(session.user.district || "");
                  setUpazila(session.user.upazila || "");
                }}
                className="btn btn-ghost rounded-xl px-4 text-xs font-bold flex items-center gap-1.5"
                disabled={loading}
              >
                <FaTimes /> Cancel
              </button>
              <button
                onClick={handleSave}
                className="btn btn-error text-white border-none hover:bg-red-700 bg-red-600 rounded-xl px-5 font-bold flex items-center gap-2"
                disabled={loading}
              >
                {loading ? <FaSpinner className="animate-spin" /> : <FaSave />}
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Profile Form Card */}
      <div className="bg-base-100 p-6 md:p-10 rounded-3xl border border-base-200 shadow-xl space-y-8">
        
        {/* Avatar Display */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="avatar">
            <div className="w-28 h-28 rounded-full ring-4 ring-red-100 ring-offset-2 relative bg-base-200 overflow-hidden shadow-inner">
              <img
                src={image || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"}
                alt="Avatar"
                className="object-cover"
              />
            </div>
          </div>
          <div>
            <span className="badge badge-error text-white font-extrabold text-[9px] uppercase px-2 py-0.5">
              {session.user.role || "Donor"}
            </span>
            <p className="text-xs text-base-content/50 mt-1">Status: <span className="font-extrabold text-emerald-600 uppercase">{session.user.status || 'Active'}</span></p>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Name */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Full Name</span>
            </label>
            <div className={`input input-bordered flex items-center gap-3 rounded-xl focus-within:outline-red-500 ${!isEditing ? "bg-base-200 cursor-not-allowed text-base-content/50" : "bg-base-50"}`}>
              <FaUser className="text-base-content/40 text-sm" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing}
                className="grow text-sm bg-transparent border-none focus:outline-none"
                required
              />
            </div>
          </div>

          {/* 2. Email (ALWAYS READ ONLY) */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Email Address (Non-editable)</span>
            </label>
            <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-200 cursor-not-allowed text-base-content/50">
              <FaEnvelope className="text-base-content/40 text-sm" />
              <input
                type="email"
                value={session.user.email}
                disabled
                className="grow text-sm bg-transparent border-none focus:outline-none cursor-not-allowed"
              />
            </div>
          </div>

          {/* 3. Avatar URL (if editing) */}
          {isEditing && (
            <div className="form-control md:col-span-2">
              <label className="label py-1">
                <span className="label-text font-bold text-xs">Avatar (ImgBB URL)</span>
              </label>
              <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                <FaLink className="text-base-content/40 text-sm" />
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="grow text-sm bg-transparent border-none focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* 4. Blood Group */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Blood Group</span>
            </label>
            <div className={`input input-bordered flex items-center gap-3 rounded-xl focus-within:outline-red-500 ${!isEditing ? "bg-base-200 cursor-not-allowed text-base-content/50" : "bg-base-50"}`}>
              <FaTint className="text-red-600 text-sm" />
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                disabled={!isEditing}
                className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full disabled:text-base-content/50"
                required
              >
                <option value="">Select Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          {/* 5. District */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">District</span>
            </label>
            <div className={`input input-bordered flex items-center gap-3 rounded-xl focus-within:outline-red-500 ${!isEditing ? "bg-base-200 cursor-not-allowed text-base-content/50" : "bg-base-50"}`}>
              <FaMapMarkerAlt className="text-base-content/40 text-sm" />
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                disabled={!isEditing}
                className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full disabled:text-base-content/50"
                required
              >
                <option value="">Select District</option>
                {districts.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 6. Upazila */}
          <div className="form-control md:col-span-2">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Upazila</span>
            </label>
            <div className={`input input-bordered flex items-center gap-3 rounded-xl focus-within:outline-red-500 ${!isEditing || !district ? "bg-base-200 cursor-not-allowed text-base-content/50" : "bg-base-50"}`}>
              <FaMapMarkerAlt className="text-base-content/40 text-sm" />
              <select
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                disabled={!isEditing || !district}
                className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full disabled:text-base-content/50"
                required
              >
                <option value="">Select Upazila</option>
                {filteredUpazilas.map(u => (
                  <option key={u.id} value={u.name}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ProfilePage;
