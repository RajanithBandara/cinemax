'use client';

import { usePathname } from 'next/navigation';
import Footer from "@/components/Footer"; // adjust path

export default function FooterHandler() {
    const pathname = usePathname();

    // Routes where header SHOULD be visible
    const allowedPaths = [
        '/',
        '/movies',
        '/dashboard',
    ];

    // Dynamic route checks
    const isMovieDetails = pathname.startsWith('/movies/') && !pathname.includes('seatbooking');

    const shouldShowFooter =
        allowedPaths.includes(pathname) || isMovieDetails;

    if (!shouldShowFooter) return null;

    return <Footer />;
}
