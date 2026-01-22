'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/Header'; // adjust path

export default function HeaderHandler() {
    const pathname = usePathname();

    // Routes where header SHOULD be visible
    const allowedPaths = [
        '/',
        '/movies',
        '/dashboard',
        '/cinemahall'
    ];

    // Dynamic route checks
    const isMovieDetails = pathname.startsWith('/movies/') && !pathname.includes('seatbooking');

    const shouldShowHeader =
        allowedPaths.includes(pathname) || isMovieDetails;

    if (!shouldShowHeader) return null;

    return <Header />;
}
