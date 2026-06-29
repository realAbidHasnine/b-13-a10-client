"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { 
  FaUser, FaThLarge, FaPlusCircle, FaList, FaUsers, FaTasks, 
  FaSignOutAlt, FaBars, FaTimes, FaTint, FaChevronRight 
} from "react-icons/fa";
import { toast } from "react-toastify";

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 1. Session check to protect dashboard
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.warning("Please log in to access the dashboard.");
      router.push("/login");
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-200/30">
        <span className="loading loading-spinner loading-lg text-red-600"></span>
      </div>
    );
  }

  if (!session?.user) {
    return null; // Redirecting
  }

  const role = session.user.role || "donor";

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
        },
      },
    });
  };

  // Helper to determine active link
  const isLinkActive = (href) => pathname === href;

  const SidebarLink = ({ href, icon: Icon, children }) => (
    <Link
      href={href}
      onClick={() => setSidebarOpen(false)}
      className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
        isLinkActive(href)
          ? "bg-red-600 text-white shadow-md shadow-red-500/20"
          : "text-base-content/85 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className="text-base shrink-0" />
        <span>{children}</span>
      </div>
      <FaChevronRight className={`text-[10px] opacity-0 transition-opacity ${isLinkActive(href) ? "opacity-40" : ""}`} />
    </Link>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-base-200/30 w-full relative">
      
      {/* Mobile Header Bar */}
      <header className="lg:hidden bg-base-100 border-b border-base-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="p-1.5 bg-red-500 rounded-lg">
            <FaTint className="text-sm text-white" />
          </div>
          <span className="font-extrabold text-base-content tracking-tight">LifeStream</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="btn btn-ghost btn-circle btn-sm text-red-600"
        >
          {sidebarOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
        </button>
      </header>

      {/* Sidebar - Desktop and Mobile Drawer */}
      <aside
        className={`w-72 bg-base-100 border-r border-base-200 flex flex-col justify-between p-6 fixed inset-y-0 left-0 z-40 transform lg:translate-x-0 transition-transform duration-300 lg:sticky ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-8">
          {/* Logo */}
          <Link href="/" className="hidden lg:flex items-center gap-2.5">
            <div className="p-2 bg-red-500 rounded-xl">
              <FaTint className="text-lg text-white" />
            </div>
            <span className="font-black text-lg tracking-tight text-base-content">LifeStream</span>
          </Link>

          {/* User Badge */}
          <div className="p-4 bg-base-200/50 rounded-2xl border border-base-200 flex items-center gap-3">
            <img
              src={session.user.image || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"}
              className="w-10 h-10 rounded-full bg-base-300 object-cover border border-red-200"
              alt="Avatar"
            />
            <div className="truncate">
              <h4 className="font-extrabold text-xs text-base-content truncate">{session.user.name}</h4>
              <span className="badge badge-error text-[8px] font-black text-white uppercase mt-1 px-1.5 py-0.5">
                {role}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            <SidebarLink href="/dashboard" icon={FaThLarge}>
              Dashboard Home
            </SidebarLink>

            <SidebarLink href="/dashboard/profile" icon={FaUser}>
              My Profile
            </SidebarLink>

            {/* DONOR LINKS */}
            {role === "donor" && (
              <>
                <SidebarLink href="/dashboard/create-donation-request" icon={FaPlusCircle}>
                  Create Request
                </SidebarLink>
                <SidebarLink href="/dashboard/my-donation-requests" icon={FaList}>
                  My Requests
                </SidebarLink>
              </>
            )}

            {/* ADMIN / VOLUNTEER LINKS */}
            {(role === "admin" || role === "volunteer") && (
              <SidebarLink href="/dashboard/all-blood-donation-request" icon={FaTasks}>
                All Donation Requests
              </SidebarLink>
            )}

            {/* ADMIN ONLY LINKS */}
            {role === "admin" && (
              <SidebarLink href="/dashboard/all-users" icon={FaUsers}>
                All Users
              </SidebarLink>
            )}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-base-200">
          <button
            onClick={handleLogout}
            className="btn btn-ghost w-full justify-start text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl font-bold gap-3"
          >
            <FaSignOutAlt className="text-base" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 lg:p-12 overflow-x-hidden min-h-screen">
        {children}
      </main>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        ></div>
      )}
    </div>
  );
};

export default DashboardLayout;
