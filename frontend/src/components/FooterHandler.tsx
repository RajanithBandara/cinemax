'use client';

import { usePathname } from 'next/navigation';
import Footer from "@/components/Footer"; // adjust path

export default function FooterHandler() {
    const pathname = usePathname();

    const allowedPaths = [
        '/',
        '/movies',
        '/dashboard',
        '/cinemahall'
    ];

    // Dynamic route checks
    const isMovieDetails = pathname.startsWith('/movies/') && !pathname.includes('seatbooking');

    const shouldShowFooter =
        allowedPaths.includes(pathname) || isMovieDetails;

    if (!shouldShowFooter) return null;

    return <Footer />;
}
