import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// IMPORTANT: Use server env var (not NEXT_PUBLIC) inside server code.
// You can keep NEXT_PUBLIC if you want, but better to use BOOKING_SERVICE_URL.
const BOOKING_SERVICE_URL =
    process.env.BOOKING_SERVICE_URL ||
    process.env.NEXT_PUBLIC_BOOKING_SERVICE_URL ||
    "http://localhost:4005";

export async function GET(
    _request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id: userId } = await context.params;

        if (!userId) {
            return NextResponse.json(
                { success: false, message: "User ID is required" },
                { status: 400 }
            );
        }

        const response = await axios.get(
            `${BOOKING_SERVICE_URL}/api/simple-bookings/user/${userId}`
        );

        if (response.data?.success) {
            const bookings = response.data.data ?? [];
            const count = response.data.count ?? bookings.length ?? 0;

            return NextResponse.json({
                success: true,
                bookings,
                count,
            });
        }

        return NextResponse.json(
            {
                success: false,
                bookings: [],
                count: 0,
                message: response.data?.message || "Failed to fetch bookings",
            },
            { status: 400 }
        );
    } catch (error) {
        console.error("Error fetching user bookings:", error);

        if (axios.isAxiosError(error)) {
            return NextResponse.json(
                {
                    success: false,
                    bookings: [],
                    count: 0,
                    message: error.response?.data?.message || error.message,
                },
                { status: error.response?.status || 500 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                bookings: [],
                count: 0,
                message: error instanceof Error ? error.message : "Unknown error occurred",
            },
            { status: 500 }
        );
    }
}
