import Link from "next/link";
import React from "react";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const Footer = () => {
  return (
    <footer className="w-full block bg-neutral text-neutral-content m-0 p-0 clear-both">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Logo & About */}
        <div>
          <h2 className="text-3xl font-black text-red-500">
            LifeStream
          </h2>
          <p className="mt-4 text-sm text-neutral-content/75 leading-relaxed">
            Connecting passionate blood donors with those in critical need. We promote a seamless, efficient, and direct donation experience across Bangladesh.
          </p>
        </div>

        {/* Platform Links */}
        <div>
          <h3 className="text-lg font-bold mb-4">
            Quick Links
          </h3>
          <ul className="space-y-3 text-sm text-neutral-content/75">
            <li>
              <Link href="/" className="hover:text-red-500 duration-300">
                Home
              </Link>
            </li>
            <li>
              <Link href="/donation-requests" className="hover:text-red-500 duration-300">
                Donation Requests
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-red-500 duration-300">
                Register as Donor
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-red-500 duration-300">
                Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-lg font-bold mb-4">
            Contact Us
          </h3>
          <ul className="space-y-3 text-sm text-neutral-content/75">
            <li>Email: support@lifestream.org</li>
            <li>Phone: +880 1234-567890</li>
            <li>Address: Dhaka, Bangladesh</li>
          </ul>
        </div>

        {/* Social Links */}
        <div>
          <h3 className="text-lg font-bold mb-4">
            Follow Our Cause
          </h3>
          <div className="flex items-center gap-4">
            <Link
              href="https://facebook.com"
              target="_blank"
              className="w-10 h-10 rounded-full border border-neutral-content/30 flex items-center justify-center hover:bg-red-500 hover:border-red-500 hover:text-white duration-300"
            >
              <FaFacebookF size={16} />
            </Link>
            <Link
              href="https://x.com"
              target="_blank"
              className="w-10 h-10 rounded-full border border-neutral-content/30 flex items-center justify-center hover:bg-red-500 hover:border-red-500 hover:text-white duration-300"
            >
              <FaXTwitter size={16} />
            </Link>
            <Link
              href="https://linkedin.com"
              target="_blank"
              className="w-10 h-10 rounded-full border border-neutral-content/30 flex items-center justify-center hover:bg-red-500 hover:border-red-500 hover:text-white duration-300"
            >
              <FaLinkedinIn size={16} />
            </Link>
            <Link
              href="https://github.com"
              target="_blank"
              className="w-10 h-10 rounded-full border border-neutral-content/30 flex items-center justify-center hover:bg-red-500 hover:border-red-500 hover:text-white duration-300"
            >
              <FaGithub size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-neutral-content/10 bg-neutral-focus">
        <div className="max-w-7xl mx-auto px-6 py-5 text-center text-xs text-neutral-content/50">
          © {new Date().getFullYear()} LifeStream. Saving Lives Together.
        </div>
      </div>
    </footer>
  );
};

export default Footer;