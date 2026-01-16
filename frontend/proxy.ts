import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if the route is the checkout page
    if (pathname.match(/^\/movies\/seatbooking\/checkout\/[^/]+$/)) {
        // Get token from cookies (set by signin page)
        const token = request.cookies.get('auth-token')?.value;

        if (!token) {
            // No token - redirect to signin with return URL
            const url = new URL('/signin', request.url);
            url.searchParams.set('redirect', pathname);
            return NextResponse.redirect(url);
        }

        try {
            // Decode JWT token (without verification - just to check payload)
            const base64Payload = token.split('.')[1];
            if (!base64Payload) {
                throw new Error('Invalid token format');
            }

            const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString());

            // Check if token contains required user details
            if (!payload.id || !payload.email || !payload.firstName || !payload.lastName) {
                // Invalid token structure - redirect to signin
                const url = new URL('/signin', request.url);
                url.searchParams.set('redirect', pathname);
                return NextResponse.redirect(url);
            }

            // Check if token is expired
            const currentTime = Math.floor(Date.now() / 1000);
            if (payload.exp && payload.exp < currentTime) {
                // Token expired - redirect to signin
                const url = new URL('/signin', request.url);
                url.searchParams.set('redirect', pathname);
                url.searchParams.set('error', 'session_expired');
                return NextResponse.redirect(url);
            }

            // Token is valid - allow access
            return NextResponse.next();
        } catch (error) {
            // Invalid token format - redirect to signin
            console.error('Token validation error:', error);
            const url = new URL('/signin', request.url);
            url.searchParams.set('redirect', pathname);
            return NextResponse.redirect(url);
        }
    }

    // Allow all other routes
    return NextResponse.next();
}

// Configure which routes to apply middleware to
export const config = {
    matcher: [
        '/movies/seatbooking/checkout/:path*',
    ]
};
