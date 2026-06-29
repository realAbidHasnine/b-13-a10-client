'use client'
import { authClient } from '@/lib/auth-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaExclamationCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const LoginPage = () => {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [showPassword, setShowPassword] = useState(false);
    const [validationError, setValidationError] = useState("");
    const [loading, setLoading] = useState(false);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const credentials = Object.fromEntries(formData.entries());

        const { data, error } = await authClient.signIn.email({
            email: credentials.email,
            password: credentials.password,
            callbackURL: "/dashboard"
        });

        if (data) {
            toast.success(`Welcome back! You have successfully logged in.`);
            router.push('/dashboard');
        }

        if (error) {
            toast.error("Login failed: " + error.message);
            setValidationError(error.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-[calc(100vh-68px)] flex items-center justify-center bg-base-200/40 py-10 px-4">
            <div className="max-w-md w-full bg-base-100 border border-base-200 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300">
                
                <h2 className="text-red-600 font-extrabold text-3xl tracking-tight text-center mb-1">
                    LifeStream Portal
                </h2>
                <p className="text-center text-xs text-base-content/65 mb-6">
                    Log in to access your donation dashboard
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Email Input */}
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

                    {/* Password Input */}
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

                    {/* Error display */}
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
                                Authenticating...
                            </>
                        ) : "Log In"}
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

                <div className="pt-6 mt-6 border-t border-base-200 text-center">
                    <Link href="/signup" className="group text-sm text-base-content/70 hover:text-red-600 transition-colors duration-200">
                        Don not have a donor account?{" "}
                        <span className="text-red-600 font-semibold underline underline-offset-4 group-hover:text-red-700">
                            Register Now
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;