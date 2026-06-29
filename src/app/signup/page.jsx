"use client";

import { authClient } from '@/lib/auth-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaExclamationCircle, FaMapMarkerAlt, FaTint, FaLink } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { districts, upazilas } from '@/lib/geocode';

const SignUpPage = () => {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [validationError, setValidationError] = useState("");
    const [loading, setLoading] = useState(false);

    // Geolocation States
    const [selectedDistrict, setSelectedDistrict] = useState("");
    const [filteredUpazilas, setFilteredUpazilas] = useState([]);
    const [selectedUpazila, setSelectedUpazila] = useState("");

    useEffect(() => {
        if (!isPending && session?.user) {
            router.push('/dashboard');
        }
    }, [session, isPending, router]);

    if (isPending) {
        return (
            <div className="min-h-[calc(100vh-68px)] flex items-center justify-center bg-base-200/40 py-10 px-4">
                <span className="loading loading-spinner loading-lg text-red-600"></span>
            </div>
        );
    }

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

    const handleSignUpSubmit = async (e) => {
        e.preventDefault();
        setValidationError(""); 

        const form = e.target;
        const name = form.name.value;
        const email = form.email.value;
        const password = form.password.value;
        const confirmPassword = form.confirm_password.value;
        const bloodGroup = form.blood_group.value;
        const district = form.district.value;
        const upazila = form.upazila.value;
        const avatarUrl = form.avatar.value;

        if (!avatarUrl) {
            setValidationError("Please enter a profile avatar URL.");
            return;
        }

        if (password.length < 6) {
            setValidationError("Password must be at least 6 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setValidationError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const { data, error } = await authClient.signUp.email({
                email,
                password,
                name,
                image: avatarUrl,
                role: "donor",
                status: "active",
                bloodGroup,
                district,
                upazila,
                callbackURL: "/dashboard"
            });

            if (data) {
                toast.success("Welcome, " + data.user.name + "! Account created successfully.");
                router.push('/dashboard');
            }

            if (error) {
                toast.error("Registration error: " + error.message);
                setValidationError(error.message);
            }
        } catch (err) {
            console.error(err);
            toast.error(err.message || "An unexpected error occurred during signup.");
            setValidationError(err.message || "Signup failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-68px)] flex items-center justify-center bg-base-200/40 py-10 px-4">
            <div className="bg-base-100 rounded-3xl shadow-2xl overflow-hidden max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 border border-base-200">

                {/* Left Column: Branding Panel */}
                <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-red-600 to-red-800 p-12 text-white relative overflow-hidden">
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>

                    <div className="flex items-center gap-3 text-2xl font-bold tracking-tight z-10">
                        <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-md">
                            <FaTint className="text-2xl text-red-100 animate-pulse" />
                        </div>
                        <span>LifeStream</span>
                    </div>

                    <div className="space-y-6 my-auto z-10">
                        <h2 className="text-4xl font-extrabold leading-tight">
                            Every Drop Counts. <br />Save a Life Today.
                        </h2>
                        <p className="text-red-100/90 text-sm leading-relaxed max-w-sm">
                            Join our community of lifesaving donors. Register now to connect with patients in urgent need of blood donation, track your requests, and coordinate donor campaigns.
                        </p>
                        <div className="flex items-center gap-4 pt-4 border-t border-white/20">
                            <div>
                                <h4 className="text-2xl font-bold">100%</h4>
                                <p className="text-xs text-red-200">Secure Database</p>
                            </div>
                            <div className="w-px h-10 bg-white/20"></div>
                            <div>
                                <h4 className="text-2xl font-bold">Fast</h4>
                                <p className="text-xs text-red-200">Request Response</p>
                            </div>
                        </div>
                    </div>

                    <div className="text-xs text-red-200/70 z-10">
                        © 2026 LifeStream Donation Hub. All rights reserved.
                    </div>
                </div>

                {/* Right Column: Register Form */}
                <div className="p-8 md:p-12 flex flex-col justify-center bg-base-100">
                    <div className="mb-6">
                        <h3 className="text-3xl font-extrabold text-base-content tracking-tight">
                            Become a Donor
                        </h3>
                        <p className="text-xs text-base-content/60 mt-1">
                            Fill out the registration details to set up your account.
                        </p>
                    </div>

                    <form onSubmit={handleSignUpSubmit} className="space-y-4">
                        {/* Name & Email in Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">Full Name</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                                    <FaUser className="text-base-content/40 text-sm" />
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="John Doe"
                                        className="grow text-sm bg-transparent border-none focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">Email Address</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                                    <FaEnvelope className="text-base-content/40 text-sm" />
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="john@example.com"
                                        className="grow text-sm bg-transparent border-none focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Avatar Image URL Input */}
                        <div className="form-control">
                            <label className="label py-1">
                                <span className="label-text font-semibold text-xs text-base-content/85">Profile Avatar Link (imgBB/direct image link)</span>
                            </label>
                            <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
                                <FaLink className="text-base-content/40 text-sm" />
                                <input
                                    type="url"
                                    name="avatar"
                                    placeholder="https://i.ibb.co/..."
                                    className="grow text-sm bg-transparent border-none focus:outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* Blood Group & District in Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">Blood Group</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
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
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">District</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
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
                        </div>

                        {/* Upazila Selection */}
                        <div className="form-control">
                            <label className="label py-1">
                                <span className="label-text font-semibold text-xs text-base-content/85">Upazila</span>
                            </label>
                            <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500">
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

                        {/* Password & Confirm Password in Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">Password</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500 relative">
                                    <FaLock className="text-base-content/40 text-sm" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="••••••••"
                                        className="grow text-sm bg-transparent border-none focus:outline-none pr-8"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 text-base-content/40 hover:text-base-content"
                                    >
                                        {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label py-1">
                                    <span className="label-text font-semibold text-xs text-base-content/85">Confirm Password</span>
                                </label>
                                <div className="input input-bordered flex items-center gap-3 rounded-xl bg-base-50 focus-within:outline-red-500 relative">
                                    <FaLock className="text-base-content/40 text-sm" />
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirm_password"
                                        placeholder="••••••••"
                                        className="grow text-sm bg-transparent border-none focus:outline-none pr-8"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 text-base-content/40 hover:text-base-content"
                                    >
                                        {showConfirmPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Error block */}
                        {validationError && (
                            <div className="alert alert-error py-2.5 px-3 rounded-xl text-xs flex items-center gap-2 font-medium shadow-sm">
                                <FaExclamationCircle className="text-sm shrink-0" />
                                <span>{validationError}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn btn-error w-full font-bold text-white mt-4 border-none hover:bg-red-700 bg-red-600 disabled:bg-red-400"
                        >
                            {loading ? (
                                <>
                                    <span className="loading loading-spinner loading-xs"></span>
                                    Processing...
                                </>
                            ) : "Register as Donor"}
                        </button>
                    </form>

                    <div className="divider text-xs text-base-content/50 my-6">OR</div>

                    <button 
                        type="button" 
                        onClick={async () => {
                            const { data, error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
                            if (error) {
                                toast.error("Google Sign-In failed: " + error.message);
                            }
                        }}
                        className="btn btn-outline w-full rounded-xl gap-2 hover:bg-base-200 hover:text-base-content"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Sign in with Google
                    </button>

                    {/* Navigation Footer */}
                    <p className="text-center text-xs text-base-content/70 mt-6">
                        Already have an donor account?{" "}
                        <Link href="/login" className="text-red-600 font-bold hover:underline">
                            Log In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage;