import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const isCheckoutRoute = pathname.match(/^\/movies\/seatbooking\/checkout\/[^/]+$/);
    const isManagerDashboard = pathname.startsWith('/managerdashboard');
    const isAdminDashboard = pathname.startsWith('/admindashboard');

    if (isCheckoutRoute || isManagerDashboard || isAdminDashboard) {
        const token = request.cookies.get('auth-token')?.value;

        if (!token) {
            const url = new URL('/signin', request.url);
            url.searchParams.set('redirect', pathname);
            return NextResponse.redirect(url);
        }

        try {
            const base64Payload = token.split('.')[1];
            if (!base64Payload) {
                throw new Error('Invalid token format');
            }

            const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString());

            if (!payload.id || !payload.email || !payload.firstName || !payload.lastName) {
                const url = new URL('/signin', request.url);
                url.searchParams.set('redirect', pathname);
                return NextResponse.redirect(url);
            }

            const currentTime = Math.floor(Date.now() / 1000);
            if (payload.exp && payload.exp < currentTime) {
                const url = new URL('/signin', request.url);
                url.searchParams.set('redirect', pathname);
                url.searchParams.set('error', 'session_expired');
                return NextResponse.redirect(url);
            }

            // Role-based access control
            if (isManagerDashboard && payload.role !== 'cinemamanager' && payload.role !== 'admin') {
                return NextResponse.redirect(new URL('/unauthorized', request.url));
            }

            if (isAdminDashboard && payload.role !== 'admin') {
                return NextResponse.redirect(new URL('/unauthorized', request.url));
            }

            return NextResponse.next();
        } catch (error) {
            console.error('Token validation error:', error);
            const url = new URL('/signin', request.url);
            url.searchParams.set('redirect', pathname);
            return NextResponse.redirect(url);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/movies/seatbooking/checkout/:path*',
        '/managerdashboard/:path*',
        '/admindashboard/:path*',
    ]
};