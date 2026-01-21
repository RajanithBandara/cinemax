import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function decodeJwtPayload(token: string) {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid JWT format");

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");

    const json = atob(padded);
    return JSON.parse(json) as {
        id?: string;
        email?: string;
        firstName?: string;
        lastName?: string;
        role?: string;
        exp?: number;
    };
}

function redirectToSignin(req: NextRequest, extra?: Record<string, string>) {
    const url = req.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("redirect", req.nextUrl.pathname + req.nextUrl.search);

    if (extra) {
        for (const [k, v] of Object.entries(extra)) {
            url.searchParams.set(k, v);
        }
    }

    return NextResponse.redirect(url);
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // ✅ Protect these areas
    const isCheckoutRoute = pathname.startsWith("/movies/seatbooking/checkout/");
    const isManagerDashboard = pathname.startsWith("/managerdashboard");
    const isAdminDashboard = pathname.startsWith("/admindashboard");

    // Only run auth check for protected routes
    if (!isCheckoutRoute && !isManagerDashboard && !isAdminDashboard) {
        return NextResponse.next();
    }

    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
        return redirectToSignin(request);
    }

    try {
        const payload = decodeJwtPayload(token);

        // Basic payload validation
        if (!payload?.id || !payload?.email) {
            return redirectToSignin(request);
        }

        // Exp check (JWT exp is seconds)
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < now) {
            const res = redirectToSignin(request, { error: "session_expired" });
            res.cookies.set("auth-token", "", { path: "/", maxAge: 0 });
            return res;
        }

        // Role-based access
        const role = payload.role;

        if (isManagerDashboard && role !== "cinemamanager" && role !== "admin") {
            return redirectToSignin(request, { error: "unauthorized" });
        }

        if (isAdminDashboard && role !== "admin") {
            return redirectToSignin(request, { error: "unauthorized" });
        }

        return NextResponse.next();
    } catch (err) {
        console.error("Middleware token validation error:", err);
        const res = redirectToSignin(request, { error: "invalid_token" });
        res.cookies.set("auth-token", "", { path: "/", maxAge: 0 });
        return res;
    }
}

export const config = {
    matcher: [
        "/movies/seatbooking/checkout/:path*",
        "/managerdashboard/:path*",
        "/admindashboard/:path*",
    ],
};
