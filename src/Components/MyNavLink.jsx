"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

const MyNavLink = ({ href, children }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <li>
            <Link 
                href={href} 
                className={`transition-colors duration-200 font-semibold px-4 py-2 rounded-lg text-sm ${
                    isActive 
                        ? 'text-red-600 bg-red-50 dark:bg-red-950/20 font-bold' 
                        : 'text-base-content/80 hover:text-red-600 hover:bg-base-200/50' 
                }`}
            >
                {children}
            </Link>
        </li>
    );
};

export default MyNavLink;