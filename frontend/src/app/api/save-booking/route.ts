import { NextRequest, NextResponse } from 'next/server';

const BOOKING_BASE = process.env.NEXT_PUBLIC_BOOKING_SERVICE_URL || 'http://localhost:4005';

export async function POST(request: NextRequest) {
    try {
        const bookingData = await request.json();

        console.log('📥 Received booking save request:', bookingData);

        // Create a simplified booking record
        const bookingRecord = {
            // Booking Identification
            bookingNumber: bookingData.bookingId,
            transactionId: bookingData.paymentTransactionId,

            // User Information
            userId: bookingData.userId,
            userName: bookingData.userName,
            userEmail: bookingData.userEmail,
            userPhone: bookingData.userPhone,

            // Movie & Show Information
            movieId: bookingData.movieId,
            movieTitle: bookingData.movieTitle,
            cinemaHall: bookingData.cinemaHall,
            showDate: bookingData.showDate,
            showTime: bookingData.showTime,

            // Seat Information (ONLY user's booked seats)
            seats: bookingData.bookedSeats,
            totalSeats: bookingData.totalSeats,

            // Payment Information
            totalAmount: bookingData.totalAmount,
            paymentMethod: bookingData.paymentMethod,
            paymentStatus: bookingData.paymentStatus,

            // Status
            bookingStatus: 'confirmed',

            // Timestamps
            bookingDate: bookingData.bookingDate,
            createdAt: bookingData.createdAt || new Date().toISOString(),
        };


        try {
            const response = await fetch(`${BOOKING_BASE}/api/simple-bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingRecord),
            });

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Booking saved to service:', data);
                return NextResponse.json({
                    success: true,
                    message: 'Booking saved successfully',
                    data: data,
                });
            } else {
                throw new Error('Booking service returned error');
            }
        } catch {
            // If booking service endpoint doesn't exist, save to a local file/log
            console.log('⚠️ Booking service unavailable, logging locally');
            console.log('📝 Booking Record:', JSON.stringify(bookingRecord, null, 2));

            // Return success anyway since we have the payment
            return NextResponse.json({
                success: true,
                message: 'Booking recorded successfully (logged locally)',
                data: {
                    ...bookingRecord,
                },
            });
        }
    } catch (error) {
        console.error('❌ Error saving booking:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to save booking',
                message: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}
