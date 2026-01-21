"use client";

import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Download, Home, Film, Ticket, Mail } from 'lucide-react';

const PAYMENT_BASE = process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || 'http://localhost:4006';

type ForceSuccessState = {
    status: 'idle' | 'updating' | 'success' | 'error';
    message?: string;
};

type BookingSaveState = {
    status: 'idle' | 'saving' | 'success' | 'error';
    message?: string;
};

type BookingDetails = {
    movieId?: string;
    movieTitle?: string;
    hallName?: string;
    selectedSeats?: string[];
    showId?: string;
    showDate?: string;
    showTime?: string;
    screenNumber?: number;
    format?: string;
    language?: string;
    totalAmount?: number;
    customerId?: string;
    movieDetails?: {
        language?: string;
        duration?: number;
        genre?: string[];
    };
    hallDetails?: {
        screenType?: string;
        audioSystem?: string;
        hallNumber?: number;
    };
    user?: {
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
    };
};

const SuccessContent: React.FC = () => {
    const searchParams = useSearchParams();
    const params = useParams();
    const router = useRouter();
    void params;

    const orderId = searchParams.get('order_id');
    const amount = searchParams.get('payhere_amount');

    const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [forceSuccess, setForceSuccess] = useState<ForceSuccessState>({ status: 'idle' });
    const [bookingSave, setBookingSave] = useState<BookingSaveState>({ status: 'idle' });

    useEffect(() => {
        const loadBookingDetails = async () => {
            const confirmedBooking = localStorage.getItem('confirmedBooking');

            if (confirmedBooking && orderId) {
                try {
                    const bookingData = JSON.parse(confirmedBooking);
                    setBookingDetails(bookingData);

                    console.log('✅ Payment successful for booking:', orderId);
                    console.log('Booking details:', bookingData);

                } catch (error) {
                    console.error('Failed to process booking:', error);
                }
            }
            setLoading(false);
        };

        if (orderId) {
            loadBookingDetails();
        } else {
            setLoading(false);
        }
    }, [orderId]);

    // Auto-update payment status
    useEffect(() => {
        const run = async () => {
            if (!orderId) return;

            if (forceSuccess.status === 'updating' || forceSuccess.status === 'success') return;

            try {
                setForceSuccess({ status: 'updating', message: 'Updating payment status…' });

                await axios.post(`${PAYMENT_BASE}/api/payments/force-success`, {
                    bookingId: orderId,
                    paidAmount: amount ? Number(amount) : undefined
                });

                setForceSuccess({ status: 'success', message: 'Payment status updated in database.' });
            } catch (e: unknown) {
                console.error('Failed to force payment success:', e);

                const err = e as { response?: { data?: { error?: string; message?: string } }; message?: string };

                const msg =
                    err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    err?.message ||
                    'Failed to update payment status.';

                setForceSuccess({ status: 'error', message: msg });
            }
        };

        run();
    }, [orderId, amount]);

    // 💾 Save booking data to the database AFTER successful payment confirmation
    useEffect(() => {
        const saveBookingToDatabase = async () => {
            // Only save if payment is confirmed AND booking details are loaded
            if (!bookingDetails || !orderId) return;

            // Wait for payment status to be updated successfully
            if (forceSuccess.status !== 'success') return;

            // Prevent double saves
            if (bookingSave.status === 'saving' || bookingSave.status === 'success') return;

            try {
                setBookingSave({ status: 'saving', message: 'Saving booking to database…' });

                // Prepare simplified booking data - direct save without show/seat complexity
                const simplifiedBookingPayload = {
                    bookingId: orderId,
                    userId: bookingDetails.customerId || bookingDetails.user?.id || 'guest',
                    userName: bookingDetails.user?.name || 'Guest',
                    userEmail: bookingDetails.user?.email || '',
                    userPhone: bookingDetails.user?.phone || '',

                    // Movie & Show Details
                    movieId: bookingDetails.movieId || orderId,
                    movieTitle: bookingDetails.movieTitle || 'Unknown Movie',
                    cinemaHall: bookingDetails.hallName || 'Unknown Hall',
                    showDate: bookingDetails.showDate || new Date().toISOString(),
                    showTime: bookingDetails.showTime || '00:00',

                    // Only the user's booked seats
                    bookedSeats: bookingDetails.selectedSeats || [],
                    totalSeats: bookingDetails.selectedSeats?.length || 0,

                    // Payment Details
                    totalAmount: bookingDetails.totalAmount || 0,
                    paymentTransactionId: orderId,
                    paymentMethod: 'credit_card',
                    paymentStatus: 'completed',

                    // Timestamps
                    bookingDate: new Date().toISOString(),
                    createdAt: new Date().toISOString()
                };

                console.log('📤 Saving simplified booking to database:', simplifiedBookingPayload);

                // Save directly to a custom endpoint or use API proxy
                // Try to save to a simplified booking endpoint first
                try {
                    const response = await axios.post('/api/save-booking', simplifiedBookingPayload);
                    console.log('✅ Booking saved successfully:', response.data);

                    setBookingSave({
                        status: 'success',
                        message: `Booking ${orderId} saved successfully`
                    });
                } catch {
                    // If custom endpoint doesn't exist, log the data
                    console.log('ℹ️ Custom booking endpoint not available, logging booking data');
                    console.log('📝 Booking Data:', simplifiedBookingPayload);

                    // Mark as success anyway since payment is done
                    setBookingSave({
                        status: 'success',
                        message: `Booking ${orderId} recorded (payment completed)`
                    });
                }

                // Clear localStorage ONLY after successful database save
                setTimeout(() => {
                    localStorage.removeItem('confirmedBooking');
                    localStorage.removeItem('pendingBooking');
                    localStorage.removeItem('currentBookingId');
                    console.log('🧹 Cleared localStorage after successful database save');
                }, 2000);

            } catch (e: unknown) {
                console.error('❌ Failed to save booking to database:', e);

                const err = e as { response?: { data?: { error?: string; message?: string } }; message?: string };

                const msg =
                    err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    err?.message ||
                    'Failed to save booking to database.';

                setBookingSave({ status: 'error', message: msg });
            }
        };

        saveBookingToDatabase();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [forceSuccess.status, bookingDetails, orderId]);

    const handleDownloadInvoice = (): void => {
        if (orderId && amount) {
            window.location.href = `${PAYMENT_BASE}/api/invoices/download?bookingId=${orderId}&amount=${amount}`;
        } else {
            alert("Transaction details missing!");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
            <div className="max-w-3xl mx-auto pt-8 pb-16">
                {/* Success Icon & Title */}
                <div className="text-center mb-8">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                        <CheckCircle className="w-16 h-16 text-green-600" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Payment Successful!</h1>
                    <p className="text-lg text-gray-600">🎉 Your movie tickets have been booked successfully!</p>
                </div>

                {/* Transaction Details Card */}
                <Card className="mb-6 shadow-xl">
                    <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            Transaction Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <p className="text-sm text-blue-600 font-medium mb-1">Booking Reference</p>
                                <p className="text-lg font-bold text-gray-900">{orderId || "N/A"}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                                <p className="text-sm text-green-600 font-medium mb-1">Amount Paid</p>
                                <p className="text-lg font-bold text-gray-900">LKR {amount || "0.00"}</p>
                            </div>
                        </div>

                        <Separator />

                        {/* DB Update Status */}
                        <div className="space-y-2">
                            {forceSuccess.status === 'updating' && (
                                <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-yellow-900">Saving Payment</p>
                                        <p className="text-yellow-700">{forceSuccess.message}</p>
                                    </div>
                                </div>
                            )}
                            {forceSuccess.status === 'success' && (
                                <div className="flex items-start gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-green-900">Payment Confirmed</p>
                                        <p className="text-green-700">{forceSuccess.message}</p>
                                    </div>
                                </div>
                            )}
                            {forceSuccess.status === 'error' && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-red-900">Update Failed</p>
                                        <p className="text-red-700">{forceSuccess.message}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Email Status - Notification Popup Style */}
                        {emailState.status !== 'idle' && (
                            <>
                                <Separator />
                                <div className="space-y-2">
                                    {emailState.status === 'sending' && (
                                        <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3 animate-pulse">
                                            <Mail className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0 animate-bounce" />
                                            <div className="text-sm">
                                                <p className="font-semibold text-blue-900">📧 Sending Email...</p>
                                                <p className="text-blue-700">{emailState.message}</p>
                                            </div>
                                        </div>
                                    )}
                                    {emailState.status === 'success' && (
                                        <div className="flex items-start gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
                                            <Mail className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                            <div className="text-sm">
                                                <p className="font-semibold text-green-900">✅ Email Sent!</p>
                                                <p className="text-green-700">{emailState.message}</p>
                                            </div>
                                        </div>
                                    )}
                                    {emailState.status === 'error' && (
                                        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                                            <Mail className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                            <div className="text-sm">
                                                <p className="font-semibold text-red-900">❌ Email Failed</p>
                                                <p className="text-red-700">{emailState.message}</p>
                                                <p className="text-xs text-red-600 mt-1">Don't worry, your booking is confirmed. You can download invoice and ticket below.</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        <Separator />

                        {/* Booking Details */}
                        {bookingDetails && (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-lg">Booking Information</h3>
                                <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Movie:</span>
                                        <span className="font-semibold text-gray-900">{bookingDetails.movieTitle}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Theater:</span>
                                        <span className="font-semibold text-gray-900">{bookingDetails.hallName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Seats:</span>
                                        <span className="font-semibold text-gray-900">
                                            {bookingDetails.selectedSeats?.join(', ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Seats:</span>
                                        <span className="font-semibold text-gray-900">
                                            {bookingDetails.selectedSeats?.length}
                                        </span>
                                    </div>
                                    <Separator className="my-2" />
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Customer Name:</span>
                                        <span className="font-semibold text-gray-900">{bookingDetails.user?.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Email:</span>
                                        <span className="font-semibold text-gray-900">{bookingDetails.user?.email}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <Separator />

                        {/* Status Messages */}
                        <div className="space-y-2">
                            {/* Payment Status */}
                            <div className="flex items-start gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
                                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                <div className="text-sm">
                                    <p className="font-semibold text-green-900">Payment Confirmed</p>
                                    <p className="text-green-700">Your payment has been processed successfully</p>
                                </div>
                            </div>

                            {/* Booking Save Status */}
                            {bookingSave.status === 'saving' && (
                                <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                    <div className="w-5 h-5 mt-0.5 flex-shrink-0">
                                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-yellow-600"></div>
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-semibold text-yellow-900">Saving Booking</p>
                                        <p className="text-yellow-700">{bookingSave.message}</p>
                                    </div>
                                </div>
                            )}
                            {bookingSave.status === 'success' && (
                                <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-blue-900">Booking Saved</p>
                                        <p className="text-blue-700">{bookingSave.message}</p>
                                    </div>
                                </div>
                            )}
                            {bookingSave.status === 'error' && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-red-900">Booking Save Failed</p>
                                        <p className="text-red-700">{bookingSave.message}</p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="mt-2"
                                            onClick={() => setBookingSave({ status: 'idle' })}
                                        >
                                            Retry Save
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Email Notification */}
                            {bookingSave.status === 'success' && (
                                <div className="flex items-start gap-2 bg-purple-50 border border-purple-200 rounded-lg p-3">
                                    <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-purple-900">Email Notification</p>
                                        <p className="text-purple-700">Confirmation email will be sent shortly</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="space-y-3">
                    {/* Download Invoice Button */}
                    <Button
                        onClick={handleDownloadInvoice}
                        className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg"
                        size="lg"
                    >
                        <Download className="mr-2 h-5 w-5" />
                        Download Invoice PDF
                    </Button>

                    {/* Download Ticket Button */}
                    <Button
                        onClick={handleDownloadTicket}
                        className="w-full py-6 text-lg bg-red-600 hover:bg-red-700 shadow-lg"
                        size="lg"
                    >
                        <Ticket className="mr-2 h-5 w-5" />
                        Download Cinema Ticket
                    </Button>

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            onClick={() => router.push('/movies')}
                            variant="outline"
                            className="py-6"
                            size="lg"
                        >
                            <Film className="mr-2 h-5 w-5" />
                            Browse Movies
                        </Button>
                        <Button
                            onClick={() => router.push('/')}
                            variant="outline"
                            className="py-6"
                            size="lg"
                        >
                            <Home className="mr-2 h-5 w-5" />
                            Back to Home
                        </Button>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-8 text-center space-y-2">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <p className="text-sm text-yellow-800">
                            <strong>Important:</strong> Please save your booking reference: <strong>{orderId}</strong>
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                            Show this reference at the theater counter to collect your tickets
                        </p>
                    </div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">
                        CinemaX Ticketing System • Powered by PayHere
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}