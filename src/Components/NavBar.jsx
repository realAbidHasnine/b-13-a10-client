'use client'
import Image from "next/image";
import Link from "next/link";
import React from "react";
import ToggleTheme from "./ToggleTheme";
import MyNavLink from "./MyNavLink";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { FaTint, FaUserCircle, FaSignOutAlt, FaThLarge } from "react-icons/fa";

const Navbar = () => {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const handleLogout = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/login");
                },
            },
        });
    };

    const navLinks = (
        <>
            <MyNavLink href="/">Home</MyNavLink>
            <MyNavLink href="/donation-requests">Donation Requests</MyNavLink>
            {session?.user && (
                <MyNavLink href="/funding">Funding</MyNavLink>
            )}
        </>
    );

    return (
        <div className="sticky top-0 z-50 bg-base-100/80 backdrop-blur-md border-b border-base-200 shadow-sm">
            <div className="navbar max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Navbar Start */}
                <div className="navbar-start">
                    <div className="dropdown">
                        <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden p-1 mr-2 hover:bg-red-50 dark:hover:bg-red-950/20">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
                            </svg>
                        </div>
                        <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-3 shadow-xl bg-base-100 rounded-2xl w-64 gap-1.5 border border-base-200">
                            {navLinks}
                        </ul>
                    </div>

                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="p-2 bg-red-500 rounded-xl group-hover:scale-105 transition-transform duration-200">
                            <FaTint className="text-xl text-white" />
                        </div>
                        <span className="font-black text-xl tracking-tight text-base-content group-hover:text-red-600 transition-colors duration-200">
                            LifeStream
                        </span>
                    </Link>
                </div>

                {/* Navbar Center */}
                <div className="navbar-center hidden lg:flex">
                    <ul className="menu menu-horizontal px-1 font-medium gap-1">
                        {navLinks}
                    </ul>
                </div>

                {/* Navbar End */}
                <div className="navbar-end gap-3">
                    <ToggleTheme />

                    {isPending ? (
                        <div className="w-10 h-10 flex items-center justify-center">
                            <span className="loading loading-spinner loading-sm text-red-600"></span>
                        </div>
                    ) : session?.user ? (
                        /* LOGGED IN VIEW */
                        <div className="flex items-center gap-3">
                            <div className="dropdown dropdown-end">
                                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar border border-red-200 hover:border-red-500 transition-colors">
                                    <div className="w-10 rounded-full relative bg-base-200">
                                        <img
                                            alt={session.user.name || "User Avatar"}
                                            src={session.user.image || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"} 
                                        />
                                    </div>
                                </div>
                                <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[50] p-2.5 shadow-2xl bg-base-100 rounded-2xl w-60 border border-base-200 animate-fadeIn">
                                    <li className="px-4 py-3 border-b border-base-200 mb-2">
                                        <p className="font-extrabold text-sm text-base-content truncate p-0">{session.user.name}</p>
                                        <p className="text-[10px] text-base-content/50 truncate p-0 mt-0.5">{session.user.email}</p>
                                        <span className="badge badge-error text-white font-semibold text-[9px] mt-1.5 uppercase px-2 py-0.5">
                                            {session.user.role || 'Donor'}
                                        </span>
                                    </li>
                                    <li>
                                        <Link href="/dashboard" className="py-2.5 flex items-center gap-2 hover:text-red-600">
                                            <FaThLarge className="text-xs shrink-0" />
                                            Dashboard
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/dashboard/profile" className="py-2.5 flex items-center gap-2 hover:text-red-600">
                                            <FaUserCircle className="text-xs shrink-0" />
                                            My Profile
                                        </Link>
                                    </li>
                                    <li>
                                        <button onClick={handleLogout} className="text-red-600 font-semibold hover:bg-red-50 dark:hover:bg-red-950/20 py-2.5 mt-1.5 flex items-center gap-2">
                                            <FaSignOutAlt className="text-xs shrink-0" />
                                            Logout
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    ) : (
                        /* LOGGED OUT VIEW */
                        <div className="flex items-center gap-2">
                            <Link href="/login" className="btn btn-ghost text-base-content hover:text-red-600 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200">
                                Login
                            </Link>
                            <Link href="/signup" className="btn btn-error border-none hover:bg-red-700 bg-red-600 text-white rounded-xl px-4 py-2 text-sm font-bold shadow-md transition-colors duration-200">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Navbar;