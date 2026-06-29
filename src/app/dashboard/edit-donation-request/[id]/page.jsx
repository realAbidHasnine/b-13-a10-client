"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { FaTint, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaHospital, FaSave, FaExclamationCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import { districts, upazilas } from "@/lib/geocode";

const EditDonationRequestPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  
  const [request, setRequest] = useState(null);
  const [loadingRequest, setLoadingRequest] = useState(true);
  const [saving, setSaving] = useState(false);

  // Geolocation States
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [filteredUpazilas, setFilteredUpazilas] = useState([]);
  const [selectedUpazila, setSelectedUpazila] = useState("");

  // 1. Session check to protect private route
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.warning("Please log in to edit request details.");
      router.push("/login");
    }
  }, [session, isPending, router]);

  // 2. Fetch original request details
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
          
          // Pre-populate geo states
          setSelectedDistrict(data.recipientDistrict || "");
          setSelectedUpazila(data.recipientUpazila || "");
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

  // 3. Update Upazilas when District changes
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
  }, [selectedDistrict]);

  if (isPending || loadingRequest) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  if (!session?.user || !request) {
    return null;
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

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
        recipientName,
        recipientDistrict,
        recipientUpazila,
        hospitalName,
        fullAddressLine,
        bloodGroup,
        donationDate,
        donationTime,
        requestMessage
      };

      const { data: tokenData } = await authClient.token();
      const response = await fetch(`${apiUrl}/donation-requests/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData?.token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to update request.");
      }

      toast.success("Donation request updated successfully!");
      // Redirect back depending on user role
      if (session.user.role === "donor") {
        router.push("/dashboard/my-donation-requests");
      } else {
        router.push("/dashboard/all-blood-donation-request");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to save updates.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div className="border-b border-base-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-red-600">Update Record</span>
        <h1 className="text-3xl font-extrabold text-base-content mt-1">Edit Donation Request</h1>
        <p className="text-xs text-base-content/60">Modify the active blood donation requirement details</p>
      </div>

      <div className="bg-base-100 p-6 md:p-10 rounded-3xl border border-base-200 shadow-xl">
        <form onSubmit={handleUpdateSubmit} className="space-y-6">
          
          {/* Requester details row (readonly) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-base-50 p-5 rounded-2xl border border-base-200">
            <div className="form-control">
              <label className="label py-0.5"><span className="label-text text-[10px] font-bold uppercase text-base-content/40">Requester Name</span></label>
              <input
                type="text"
                value={request.requesterName}
                className="input input-bordered w-full rounded-xl bg-base-200 text-xs font-bold text-base-content/60 cursor-not-allowed border-base-300"
                readOnly
              />
            </div>
            <div className="form-control">
              <label className="label py-0.5"><span className="label-text text-[10px] font-bold uppercase text-base-content/40">Requester Email</span></label>
              <input
                type="email"
                value={request.requesterEmail}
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
                defaultValue={request.recipientName}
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
                  defaultValue={request.bloodGroup}
                  className="grow text-sm bg-transparent border-none focus:outline-none select-clean h-full"
                  required
                >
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

          {/* Location & Schedule */}
          <h3 className="text-lg font-bold text-base-content border-b border-base-150 pb-1.5 pt-2">Location & Schedule</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-control">
              <label className="label py-1"><span className="label-text font-bold text-xs">Hospital Name</span></label>
              <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                <FaHospital className="text-base-content/40 text-sm" />
                <input
                  type="text"
                  name="hospital_name"
                  defaultValue={request.hospitalName}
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
                  defaultValue={request.fullAddressLine}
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
                  defaultValue={request.donationDate}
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
                  defaultValue={request.donationTime}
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
              defaultValue={request.requestMessage}
              className="textarea textarea-bordered rounded-xl bg-base-50 text-sm focus-within:outline-red-500 resize-none"
              required
            ></textarea>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="btn btn-error w-full font-bold text-white rounded-xl border-none hover:bg-red-700 bg-red-600 flex items-center justify-center gap-2 mt-4"
          >
            {saving ? (
              <>
                <span className="loading loading-spinner loading-xs"></span>
                Saving details...
              </>
            ) : (
              <>
                <FaSave /> Update Request
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
};

export default EditDonationRequestPage;
