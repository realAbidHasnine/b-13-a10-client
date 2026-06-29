"use client";

import Link from "next/link";
import React, { useState } from "react";
import {
  FaTint,
  FaSearch,
  FaHeartbeat,
  FaHandHoldingHeart,
  FaShieldAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPaperPlane,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function Home() {
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    try {
      const response = await fetch(`${apiUrl}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to send message");
      toast.success(
        `Thank you, ${data.name}! We will get back to you shortly.`,
      );
      e.target.reset();
      setContactSubmitted(true);
    } catch (error) {
      toast.error("Failed to send message. Please try again later.");
    }
  };

  return (
    <div className="flex flex-col space-y-20 py-10">
      {/* 1. Banner / Hero Section */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl border border-base-200">
        <div className="absolute inset-0 bg-gradient-to-r from-red-900/90 to-black/80 z-10"></div>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105 transition-transform duration-[10s]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&q=80&w=1200')",
          }}
        ></div>

        <div className="relative z-20 px-6 py-24 md:py-32 lg:px-16 max-w-4xl text-white flex flex-col items-start space-y-6">
          <span className="bg-red-600/30 text-red-200 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-red-500/30 flex items-center gap-1.5 animate-pulse">
            <FaTint className="text-red-500" /> Lifesaving Initiative
          </span>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-white">
            Give the Gift of Life. <br />
            <span className="text-red-500">Donate Blood.</span>
          </h1>

          <p className="text-base md:text-lg text-gray-300 max-w-xl leading-relaxed">
            Connect directly with people in urgent need, join our volunteer
            network, or search our secure database of active donors to find a
            match instantly.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              href="/signup"
              className="btn btn-error border-none hover:bg-red-700 bg-red-600 text-white rounded-xl px-8 py-3.5 font-bold shadow-lg transition-transform hover:-translate-y-0.5"
            >
              Join as a donor
            </Link>
            <Link
              href="/search"
              className="btn btn-outline border-white text-white hover:bg-white hover:text-black rounded-xl px-8 py-3.5 font-bold transition-transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <FaSearch className="text-sm" /> Search Donors
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Featured Section */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            Why It Matters
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-base-content">
            Making a Real Impact
          </h2>
          <div className="w-16 h-1 bg-red-600 rounded-full mx-auto mt-2"></div>
          <p className="text-sm text-base-content/70 leading-relaxed">
            Blood donation is a powerful, simple action that helps save lives,
            supports patients undergoing surgery, and builds a stronger
            community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-base-100 p-8 rounded-3xl border border-base-200 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl w-fit group-hover:scale-110 transition-transform duration-300 mb-6">
              <FaHeartbeat className="text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-base-content mb-3">
              Save Multiple Lives
            </h3>
            <p className="text-sm text-base-content/70 leading-relaxed">
              A single whole blood donation can be separated into components
              (red cells, plasma, platelets) to save up to three lives.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-base-100 p-8 rounded-3xl border border-base-200 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl w-fit group-hover:scale-110 transition-transform duration-300 mb-6">
              <FaHandHoldingHeart className="text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-base-content mb-3">
              Direct Matchmaking
            </h3>
            <p className="text-sm text-base-content/70 leading-relaxed">
              Our smart direct-connection board cuts down time, allowing
              recipients to notify compatible donors directly on their
              dashboard.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-base-100 p-8 rounded-3xl border border-base-200 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl w-fit group-hover:scale-110 transition-transform duration-300 mb-6">
              <FaShieldAlt className="text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-base-content mb-3">
              Secure Configuration
            </h3>
            <p className="text-sm text-base-content/70 leading-relaxed">
              All donor details and contact info are secure. Donors choose to
              accept in-progress requests before revealing direct contacts.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Contact Us Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-base-100 p-8 md:p-12 rounded-3xl border border-base-200 shadow-sm">
        {/* Contact Info Column */}
        <div className="flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-red-600">
              Get In Touch
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-base-content">
              Contact LifeStream
            </h2>
            <div className="w-16 h-1 bg-red-600 rounded-full mt-2"></div>
            <p className="text-sm text-base-content/70 leading-relaxed max-w-md pt-2">
              Have questions about eligibility, hosting a blood drive, or how
              our dashboard operates? Reach out to our customer support or
              medical volunteers.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl">
                <FaPhoneAlt className="text-lg" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/50 uppercase">
                  Phone Support
                </h4>
                <p className="text-base font-bold text-base-content">
                  +880 1234-567890
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl">
                <FaEnvelope className="text-lg" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/50 uppercase">
                  Email Us
                </h4>
                <p className="text-base font-bold text-base-content">
                  support@lifestream.org
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl">
                <FaMapMarkerAlt className="text-lg" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-base-content/50 uppercase">
                  Main Office
                </h4>
                <p className="text-base font-bold text-base-content">
                  Dhaka, Bangladesh
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-base-content/40">
            Emergency hotline open 24/7 for urgent blood requirements.
          </p>
        </div>

        {/* Contact Form Column */}
        <div className="bg-base-200/50 p-6 md:p-8 rounded-2xl border border-base-200">
          <h3 className="text-lg font-bold text-base-content mb-6">
            Send Us a Message
          </h3>

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-xs">Name</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                className="input input-bordered rounded-xl bg-base-50 text-sm focus-within:outline-red-500"
                required
              />
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-xs">Email</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="input input-bordered rounded-xl bg-base-50 text-sm focus-within:outline-red-500"
                required
              />
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-xs">
                  Message
                </span>
              </label>
              <textarea
                name="message"
                rows={4}
                placeholder="Write your query here..."
                className="textarea textarea-bordered rounded-xl bg-base-50 text-sm focus-within:outline-red-500 resize-none"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-error w-full font-bold text-white rounded-xl border-none hover:bg-red-700 bg-red-600 flex items-center gap-2 mt-2"
            >
              <FaPaperPlane className="text-xs" /> Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
