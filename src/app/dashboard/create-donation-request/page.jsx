"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { FaTint, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaHospital, FaPlusCircle, FaExclamationCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import { districts, upazilas } from "@/lib/geocode";
import { useRouter } from "next/navigation";

const CreateDonationRequestPage = () => {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  
  // Geolocation States
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [filteredUpazilas, setFilteredUpazilas] = useState([]);
  const [selectedUpazila, setSelectedUpazila] = useState("");
  const [loading, setLoading] = useState(false);

  // Update Upazilas when District changes
  useEffect(() => {
    if (selectedDistrict) {
      const districtObj = districts.find(d => d.name === selectedDistrict);
      if (districtObj) {
        setFilteredUpazilas(upazilas.filter(u => u.district_id === districtObj.id));
      } else {
        setFilteredUpazilas([]);
      }
    } else {
      setFilteredUpazilas([]);
    }
    setSelectedUpazila("");
  }, [selectedDistrict]);

  if (!session?.user) {
    return null;
  }

  const isBlocked = session.user.status === "blocked";

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    
    if (isBlocked) {
      toast.error("Blocked users cannot create blood donation requests.");
      return;
    }

    setLoading(true);

    const form = e.target;
    const recipientName = form.recipient_name.value;
    const recipientDistrict = form.recipient_district.value;
    const recipientUpazila = form.recipient_upazila.value;
    const hospitalName = form.hospital_name.value;
    const fullAddressLine = form.full_address_line.value;
    const bloodGroup = form.blood_group.value;
    const donationDate = form.donation_date.value;
    const donationTime = form.donation_time.value;
    const requestMessage = form.request_message.value;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      
      const payload = {
        requesterName: session.user.name,
        requesterEmail: session.user.email,
        recipientName,
        recipientDistrict,
        recipientUpazila,
        hospitalName,
        fullAddressLine,
        bloodGroup,
        donationDate,
        donationTime,
        requestMessage,
        donationStatus: "pending" // Default value
      };

      const { data: tokenData } = await authClient.token();
      const response = await fetch(`${apiUrl}/donation-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to create request.");
      }

      toast.success("Blood donation request created successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      console.error(error);
      toast.error("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div className="border-b border-base-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-red-600">New Request</span>
        <h1 className="text-3xl font-extrabold text-base-content mt-1">Create Donation Request</h1>
        <p className="text-xs text-base-content/60">Fill out recipient requirements to alert potential donors</p>
      </div>

      {isBlocked ? (
        <div className="alert alert-error rounded-3xl p-6 shadow-md flex items-start gap-4">
          <FaExclamationCircle className="text-2xl shrink-0 text-white mt-0.5" />
          <div className="text-white space-y-1">
            <h3 className="font-extrabold text-base">Account Blocked</h3>
            <p className="text-xs text-red-100">
              Your account status is currently set to "blocked" by an administrator. Blocked users are restricted from creating new blood donation requests.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-base-100 p-6 md:p-10 rounded-3xl border border-base-200 shadow-xl">
          <form onSubmit={handleRequestSubmit} className="space-y-6">
            
            {/* Requester details row (readonly) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-base-50 p-5 rounded-2xl border border-base-200">
              <div className="form-control">
                <label className="label py-0.5"><span className="label-text text-[10px] font-bold uppercase text-base-content/40">Requester Name</span></label>
                <input
                  type="text"
                  value={session.user.name}
                  className="input input-bordered w-full rounded-xl bg-base-200 text-xs font-bold text-base-content/60 cursor-not-allowed border-base-300"
                  readOnly
                />
              </div>
              <div className="form-control">
                <label className="label py-0.5"><span className="label-text text-[10px] font-bold uppercase text-base-content/40">Requester Email</span></label>
                <input
                  type="email"
                  value={session.user.email}
                  className="input input-bordered w-full rounded-xl bg-base-200 text-xs font-bold text-base-content/60 cursor-not-allowed border-base-300"
                  readOnly
                />
              </div>
            </div>

            {/* Recipient details */}
            <h3 className="text-lg font-bold text-base-content border-b border-base-150 pb-1.5 pt-2">Recipient Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Recipient Name</span></label>
                <input
                  type="text"
                  name="recipient_name"
                  placeholder="Recipient full name"
                  className="input input-bordered w-full rounded-xl bg-base-50 text-sm focus-within:outline-red-500"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Required Blood Group</span></label>
                <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaTint className="text-red-600 text-sm" />
                  <select
                    name="blood_group"
                    className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full"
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

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Recipient District</span></label>
                <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaMapMarkerAlt className="text-base-content/40 text-sm" />
                  <select
                    name="recipient_district"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full"
                    required
                  >
                    <option value="">Select District</option>
                    {districts.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Recipient Upazila</span></label>
                <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaMapMarkerAlt className="text-base-content/40 text-sm" />
                  <select
                    name="recipient_upazila"
                    value={selectedUpazila}
                    onChange={(e) => setSelectedUpazila(e.target.value)}
                    disabled={!selectedDistrict}
                    className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full disabled:opacity-50"
                    required
                  >
                    <option value="">Select Upazila</option>
                    {filteredUpazilas.map(u => (
                      <option key={u.id} value={u.name}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Medical Facility & Location Details */}
            <h3 className="text-lg font-bold text-base-content border-b border-base-150 pb-1.5 pt-2">Location & Schedule</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Hospital Name</span></label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaHospital className="text-base-content/40 text-sm" />
                  <input
                    type="text"
                    name="hospital_name"
                    placeholder="e.g. Dhaka Medical College Hospital"
                    className="grow text-sm bg-transparent border-none focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Full Address Line</span></label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaMapMarkerAlt className="text-base-content/40 text-sm" />
                  <input
                    type="text"
                    name="full_address_line"
                    placeholder="e.g. Zahir Raihan Rd, Dhaka"
                    className="grow text-sm bg-transparent border-none focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Donation Date</span></label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaCalendarAlt className="text-base-content/40 text-sm" />
                  <input
                    type="date"
                    name="donation_date"
                    className="grow text-sm bg-transparent border-none focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1"><span className="label-text font-bold text-xs">Donation Time</span></label>
                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                  <FaClock className="text-base-content/40 text-sm" />
                  <input
                    type="time"
                    name="donation_time"
                    className="grow text-sm bg-transparent border-none focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Request Message */}
            <div className="form-control">
              <label className="label py-1"><span className="label-text font-bold text-xs">Request Message / Reason</span></label>
              <textarea
                name="request_message"
                rows={4}
                placeholder="Explain in details why blood is required..."
                className="textarea textarea-bordered rounded-xl bg-base-50 text-sm focus-within:outline-red-500 resize-none"
                required
              ></textarea>
            </div>

            {/* Request Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-error w-full font-bold text-white rounded-xl border-none hover:bg-red-700 bg-red-600 flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Submitting request...
                </>
              ) : (
                <>
                  <FaPlusCircle /> Create Request
                </>
              )}
            </button>

          </form>
        </div>
      )}
    </div>
  );
};

export default CreateDonationRequestPage;
