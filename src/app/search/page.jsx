"use client";

import React, { useState, useEffect } from "react";
import { FaTint, FaSearch, FaMapMarkerAlt, FaEnvelope, FaAddressCard, FaSpinner } from "react-icons/fa";
import { districts, upazilas } from "@/lib/geocode";
import { toast } from "react-toastify";

const SearchPage = () => {
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [filteredUpazilas, setFilteredUpazilas] = useState([]);
  const [selectedUpazila, setSelectedUpazila] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Update Upazilas when District changes
  useEffect(() => {
    if (selectedDistrict) {
      const districtObj = districts.find(d => d.name === selectedDistrict);
      if (districtObj) {
        const matched = upazilas.filter(u => u.district_id === districtObj.id);
        setFilteredUpazilas(matched);
      } else {
        setFilteredUpazilas([]);
      }
    } else {
      setFilteredUpazilas([]);
    }
    setSelectedUpazila("");
  }, [selectedDistrict]);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setSearched(true);
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const queryParams = new URLSearchParams({
        bloodGroup,
        district: selectedDistrict,
        upazila: selectedUpazila
      });

      const response = await fetch(`${apiUrl}/donors?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch donor data.");
      }
      const data = await response.json();
      setDonors(data);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "An error occurred while searching for donors.");
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = async () => {
    const element = document.getElementById("pdf-content");
    if (!element) return;
    
    const toastId = toast.loading("Generating PDF...");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;
      
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("Blood_Donors.pdf");
      
      toast.update(toastId, { render: "PDF downloaded successfully!", type: "success", isLoading: false, autoClose: 3000 });
    } catch (error) {
      console.error("PDF generation failed", error);
      toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 3000 });
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 space-y-12">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-red-600">Search System</span>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-base-content leading-none">
          Find Compatible Donors
        </h1>
        <div className="w-16 h-1 bg-red-600 rounded-full mx-auto mt-2"></div>
        <p className="text-sm text-base-content/75 leading-relaxed">
          Select blood group and location parameters to find active, compatible donors in our network.
        </p>
      </div>

      {/* Search Form Card */}
      <div className="bg-base-100 p-6 md:p-8 rounded-3xl border border-base-200 shadow-xl max-w-4xl mx-auto">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          {/* Blood Group */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Blood Group</span>
            </label>
            <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
              <FaTint className="text-red-600 text-sm" />
              <select
                name="blood_group"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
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

          {/* District */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">District</span>
            </label>
            <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
              <FaMapMarkerAlt className="text-base-content/40 text-sm" />
              <select
                name="district"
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

          {/* Upazila */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-bold text-xs">Upazila</span>
            </label>
            <div className="input input-bordered flex items-center gap-2 rounded-xl bg-base-50 focus-within:outline-red-500">
              <FaMapMarkerAlt className="text-base-content/40 text-sm" />
              <select
                name="upazila"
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

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-error w-full font-bold text-white rounded-xl border-none hover:bg-red-700 bg-red-600 flex items-center justify-center gap-2 shadow-md h-[46px]"
            >
              {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
              Search Donors
            </button>
          </div>
        </form>
      </div>

      {/* Results Display */}
      <div className="max-w-6xl mx-auto pt-6">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <span className="loading loading-spinner loading-lg text-red-600"></span>
          </div>
        ) : searched ? (
          donors.length > 0 ? (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                <h2 className="text-xl font-bold text-base-content">
                  Search Results ({donors.length} matching donors found)
                </h2>
                <button 
                  onClick={exportToPDF}
                  className="btn btn-outline border-red-200 hover:border-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 rounded-xl font-bold btn-sm"
                >
                  Download PDF
                </button>
              </div>
              
              <div id="pdf-content" className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 -m-4">
                {donors.map(donor => (
                  <div key={donor._id} className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm flex flex-col items-center text-center relative overflow-hidden group hover:shadow-md transition-shadow">
                    <div className="absolute top-4 right-4 bg-red-50 dark:bg-red-950/20 text-red-600 px-3 py-1 rounded-full text-xs font-black border border-red-500/20 flex items-center gap-1">
                      <FaTint /> {donor.bloodGroup}
                    </div>

                    <div className="avatar mb-4">
                      <div className="w-16 h-16 rounded-full ring-2 ring-red-100 ring-offset-2">
                        <img src={donor.image || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"} alt={donor.name} />
                      </div>
                    </div>

                    <h3 className="font-extrabold text-lg text-base-content mb-1">{donor.name}</h3>
                    <p className="text-xs text-base-content/50 flex items-center gap-1 mb-4">
                      <FaMapMarkerAlt /> {donor.upazila}, {donor.district}
                    </p>

                    <div className="w-full pt-4 border-t border-base-200 flex flex-col space-y-2">
                      <div className="flex items-center justify-between text-xs px-2">
                        <span className="text-base-content/55 flex items-center gap-1"><FaEnvelope /> Email</span>
                        <span className="font-bold text-base-content/85 truncate max-w-[150px]">{donor.email}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs px-2">
                        <span className="text-base-content/55 flex items-center gap-1"><FaAddressCard /> Status</span>
                        <span className="badge badge-success badge-xs font-bold text-[9px] uppercase px-1.5 py-0.5 text-white">{donor.status || 'Active'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-base-100 p-12 rounded-3xl border border-base-200 text-center space-y-3 shadow-inner max-w-lg mx-auto">
              <div className="text-4xl text-base-content/20 flex justify-center"><FaSearch /></div>
              <h3 className="text-lg font-bold text-base-content">No Donors Found</h3>
              <p className="text-sm text-base-content/65">
                We couldn&apos;t find any donors matching your criteria. Try adjusting your location or checking other blood groups.
              </p>
            </div>
          )
        ) : (
          <div className="bg-base-100/50 p-12 rounded-3xl border border-dashed border-base-300 text-center space-y-2 max-w-lg mx-auto">
            <div className="text-4xl text-red-400/40 flex justify-center"><FaSearch /></div>
            <h3 className="text-md font-bold text-base-content/60">Ready to search</h3>
            <p className="text-xs text-base-content/45 leading-relaxed">
              Fill out the form above and click Search Donors to start looking up matches.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
