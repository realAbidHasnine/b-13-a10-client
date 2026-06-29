"use client";

import { usePathname } from "next/navigation";
import "./globals.css";
import Navbar from "@/Components/NavBar";
import Footer from "@/Components/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-screen flex flex-col">
        {!isDashboard && <Navbar />}

        <main className={isDashboard ? "flex-1 w-full" : "flex-1 w-10/12 mx-auto"}>
          <ToastContainer />

          {children}
        </main>

        {!isDashboard && <Footer />}
      </body>
    </html>
  );
}
