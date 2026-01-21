'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || 'http://localhost:4004';
const HALL_BASE = process.env.NEXT_PUBLIC_CINEMAHALL_SERVICE_URL || 'http://localhost:4003';
const PAYMENT_BASE = process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || 'http://localhost:4006';

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';

type BookingData = {
    movieId: string;
    movieTitle: string;
    hallName: string;
    showDate: string;
    showTime: string;
    selectedSeats: string[];
    totalAmount: number;
    currency: string;
    movieDetails?: {
        language: string;
        duration: number;
        genre: string[];
    };
    hallDetails?: {
        screenType: string;
        audioSystem: string;
        hallNumber: number;
    };
    seatDetails?: Array<{
        label: string;
        category: SeatCategory;
        price: number;
    }>;
    pricing?: {
        subtotal: number;
        convenienceFee: number;
        tax: number;
        taxAmount: number;
        total: number;
    };
};

type Movie = {
    _id: string;
    title: string;
    language: string;
    duration: number;
    genre: string[];
    hallcode: string;
    pricing?: {
        currency: string;
        basePricing: Array<{
            category: string;
            price: number;
        }>;
        convenienceFee: number;
        tax: number;
    };
};

type Hall = {
    hallName: string;
    screenType: string;
    audioSystem: string;
    hallNumber: number;
    seatLayout: {
        seats: Array<{
            label: string;
            category: SeatCategory;
        }>;
    };
};

function CheckoutPage() {
    const params = useParams();
    const router = useRouter();
    const movieId = params.id as string;

    const [bookingData, setBookingData] = useState<BookingData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [processing, setProcessing] = useState(false);

    // User data from token
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [userPhone, setUserPhone] = useState('');
    const [customerId, setCustomerId] = useState('');

    // Helper functions to format date and time
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12;
        return `${formattedHour}:${minutes} ${ampm}`;
    };

    // Auto-release seat hold when user navigates away without booking
    useEffect(() => {
        // Extract user data from token
        const token = localStorage.getItem('auth-token');
        if (token) {
            try {
                const base64Payload = token.split('.')[1];
                const payload = JSON.parse(atob(base64Payload));
                setUserName(`${payload.firstName} ${payload.lastName}`);
                setUserEmail(payload.email);
                setCustomerId(payload.userId || payload.id || 'GUEST');

                // Try to get phone from user object in localStorage
                const userObj = localStorage.getItem('user');
                if (userObj) {
                    try {
                        const user = JSON.parse(userObj);
                        setUserPhone(user.phone || payload.phone || '+94 77 123 4567');
                    } catch {
                        setUserPhone(payload.phone || '+94 77 123 4567');
                    }
                } else {
                    setUserPhone(payload.phone || '+94 77 123 4567');
                }
            } catch (e) {
                console.error('Failed to decode token:', e);
                router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
            }
        } else {
            // No token found, redirect to signin
            router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
        }

        return () => {
            // Cleanup function runs when component unmounts
            const storedData = localStorage.getItem('pendingBooking');
            const confirmedData = localStorage.getItem('confirmedBooking');

            // Only release if booking wasn't confirmed
            if (storedData && !confirmedData) {
                const parsedData = JSON.parse(storedData);
                if (parsedData.holdId) {
                    // Release the hold asynchronously (fire and forget)
                    axios
                        .delete('/api/seat-hold', {
                            data: { holdId: parsedData.holdId },
                        })
                        .catch((err) => console.error('Failed to release hold on unmount:', err));
                }
            }
        };
    }, [router]);

    useEffect(() => {
        async function loadCheckoutData() {
            try {
                setLoading(true);
                setError('');

                // Get booking data from localStorage
                const storedData = localStorage.getItem('pendingBooking');
                if (!storedData) {
                    setError('No booking data found. Please select seats first.');
                    return;
                }

                const parsedData: BookingData = JSON.parse(storedData);

                // Validate booking data
                if (parsedData.movieId !== movieId) {
                    setError('Booking data mismatch. Please try again.');
                    return;
                }

                // Fetch additional movie details
                const movieRes = await axios.get(`${MOVIES_BASE}/api/v1/movies/${movieId}`);
                const movie: Movie = movieRes.data?.data || movieRes.data;

                // Fetch hall details
                const hallRes = await axios.get(`${HALL_BASE}/api/halls`, {
                    params: { page: 1, limit: 100 },
                });
                const halls = hallRes.data?.items || hallRes.data?.data || hallRes.data;
                const hall: Hall | undefined = halls.find(
                    (h: Hall) => h.hallName?.toLowerCase() === movie.hallcode?.toLowerCase()
                );

                if (!hall) {
                    setError('Hall information not found.');
                    return;
                }

                // Calculate detailed pricing
                const seatDetails = parsedData.selectedSeats.map((seatLabel) => {
                    const seat = hall.seatLayout.seats.find((s) => s.label === seatLabel);
                    const category = seat?.category || 'REGULAR';
                    const priceInfo = movie.pricing?.basePricing.find((p) => p.category === category);
                    const price = priceInfo?.price || 0;

                    return {
                        label: seatLabel,
                        category,
                        price,
                    };
                });

                const subtotal = seatDetails.reduce((sum, seat) => sum + seat.price, 0);
                const convenienceFeePerSeat = movie.pricing?.convenienceFee || 0;
                const totalConvenienceFee = convenienceFeePerSeat * parsedData.selectedSeats.length;
                const taxPercentage = movie.pricing?.tax || 0;
                const taxAmount = ((subtotal + totalConvenienceFee) * taxPercentage) / 100;
                const total = subtotal + totalConvenienceFee + taxAmount;

                // Enrich booking data
                const enrichedData: BookingData = {
                    ...parsedData,
                    movieDetails: {
                        language: movie.language,
                        duration: movie.duration,
                        genre: movie.genre,
                    },
                    hallDetails: {
                        screenType: hall.screenType,
                        audioSystem: hall.audioSystem,
                        hallNumber: hall.hallNumber,
                    },
                    seatDetails,
                    pricing: {
                        subtotal,
                        convenienceFee: totalConvenienceFee,
                        tax: taxPercentage,
                        taxAmount,
                        total,
                    },
                };

                setBookingData(enrichedData);
            } catch (e) {
                console.error('Failed to load checkout data:', e);
                setError('Failed to load booking information. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        if (movieId) {
            loadCheckoutData();
        }
    }, [movieId]);

    const handleChangeSeats = async () => {
        if (!bookingData) return;

        try {
            // Release the seat hold from Redis if holdId exists
            const storedData = localStorage.getItem('pendingBooking');
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                if (parsedData.holdId) {
                    await axios.delete('/api/seat-hold', {
                        data: { holdId: parsedData.holdId },
                    });
                    console.log('Seat hold released successfully');
                }
            }

            // Clear pending booking from localStorage
            localStorage.removeItem('pendingBooking');

            // Navigate back to seat selection
            router.push(`/movies/seatbooking/${movieId}`);
        } catch (error) {
            console.error('Error releasing seat hold:', error);
            // Still navigate back even if release fails (TTL will handle cleanup)
            localStorage.removeItem('pendingBooking');
            router.push(`/movies/seatbooking/${movieId}`);
        }
    };

    const handleConfirmBooking = async () => {
        if (!bookingData) return;

        // Validate phone number
        if (!userPhone.trim()) {
            alert('Please enter your phone number');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userEmail)) {
            alert('Invalid email address');
            return;
        }

        setProcessing(true);
        setError('');

        try {
            const showDate = bookingData.showDate.toString().split('T')[0];
            const showTime = bookingData.showTime;

            // Prepare payment payload
            const paymentPayload = {
                amount: bookingData.pricing?.total || bookingData.totalAmount,
                customerId: customerId,
                customerName: userName,
                customerEmail: userEmail,
                bookingDetails: {
                    movieName: bookingData.movieTitle,
                    seatNumbers: bookingData.selectedSeats,
                    showTime: showTime,
                    showDate: showDate,
                    theaterName: bookingData.hallName,
                    hallNumber: bookingData.hallDetails?.hallNumber,
                    screenType: bookingData.hallDetails?.screenType,
                    audioSystem: bookingData.hallDetails?.audioSystem,
                },
            };

            console.log('🔄 Sending payment request:', paymentPayload);

            // Call payment service to save to MongoDB and get hash
            const response = await axios.post(`${PAYMENT_BASE}/api/payments/pay`, paymentPayload);

            console.log('✅ Payment response:', response.data);

            if (response.data.success) {
                const paymentData = response.data.data;

                // Create full booking payload
                const bookingPayload = {
                    ...bookingData,
                    user: {
                        name: userName,
                        email: userEmail,
                        phone: userPhone,
                    },
                    customerId: customerId,
                    bookingDate: new Date().toISOString(),
                    paymentData: {
                        bookingId: paymentData.bookingId,
                        transactionId: paymentData.transactionId,
                        merchantId: paymentData.merchantId,
                        amount: paymentData.amount,
                        currency: paymentData.currency,
                        hash: paymentData.hash,
                    },
                };

                // Store for payment processing
                localStorage.setItem('confirmedBooking', JSON.stringify(bookingPayload));
                localStorage.setItem('currentBookingId', paymentData.bookingId);

                // Release the hold from Redis
                const storedData = localStorage.getItem('pendingBooking');
                if (storedData) {
                    const parsedData = JSON.parse(storedData);
                    if (parsedData.holdId) {
                        await axios
                            .delete('/api/seat-hold', {
                                data: { holdId: parsedData.holdId },
                            })
                            .catch((err) => console.error('Failed to release hold:', err));
                    }
                }

                alert(
                    `✅ Payment Record Created!\n\n` +
                    `Booking ID: ${paymentData.bookingId}\n` +
                    `Transaction ID: ${paymentData.transactionId}\n` +
                    `Amount: ${paymentData.currency} ${paymentData.amount}\n\n` +
                    `Data saved to MongoDB!\n\n` +
                    `Click OK to proceed to PayHere payment gateway...`
                );

                // Prepare PayHere payment object
                const payment = {
                    sandbox: true, // Sandbox mode
                    merchant_id: paymentData.merchantId,
                    return_url: `${window.location.origin}/movies/seatbooking/checkout/success/${movieId}?order_id=${paymentData.bookingId}&payhere_amount=${paymentData.amount}`,
                    cancel_url: `${window.location.origin}/movies/seatbooking/checkout/${movieId}?cancelled=true`,
                    notify_url: `${PAYMENT_BASE}/api/payments/notify`,
                    order_id: paymentData.bookingId,
                    items: `${paymentData.movieName} - ${paymentData.seatNumbers?.join(', ')}`,
                    amount: paymentData.amount,
                    currency: paymentData.currency,
                    hash: paymentData.hash,
                    first_name: userName.split(' ')[0] || 'Customer',
                    last_name: userName.split(' ').slice(1).join(' ') || 'User',
                    email: userEmail,
                    phone: userPhone,
                    address: 'N/A',
                    city: 'Colombo',
                    country: 'Sri Lanka',
                };

                console.log('🚀 Opening PayHere gateway:', payment);

                // Check if PayHere is loaded
                if (typeof (window as unknown as { payhere?: unknown }).payhere === 'undefined') {
                    throw new Error('PayHere library not loaded. Please refresh the page.');
                }

                // Trigger PayHere popup
                (window as unknown as {
                    payhere: { startPayment: (payment: unknown) => void };
                }).payhere.startPayment(payment);

                // PayHere callback handlers
                (window as unknown as {
                    payhere: { onCompleted: (orderId: string) => void };
                }).payhere.onCompleted = function (orderId: string) {
                    console.log('✅ Payment completed for:', orderId);

                    alert(`✅ Payment Successful!\n\nBooking ID: ${orderId}\n\nRedirecting...`);

                    // Clear localStorage
                    localStorage.removeItem('pendingBooking');

                    // Redirect to success page
                    window.location.href = `/movies/seatbooking/checkout/success/${movieId}?order_id=${orderId}&payhere_amount=${paymentData.amount}`;
                };

                (window as unknown as { payhere: { onDismissed: () => void } }).payhere.onDismissed =
                    function () {
                        console.log('⚠️ Payment dismissed');
                        alert('⚠️ Payment was cancelled. You can try again.');
                        setProcessing(false);
                    };

                (window as unknown as {
                    payhere: { onError: (error: string) => void };
                }).payhere.onError = function (error: string) {
                    console.error('❌ Payment error:', error);
                    alert(`❌ Payment Error:\n\n${error}\n\nPlease try again.`);
                    setError('Payment processing failed: ' + error);
                    setProcessing(false);
                };
            } else {
                throw new Error(response.data.error || 'Payment initiation failed');
            }
        } catch (error: unknown) {
            console.error('❌ Error processing payment:', error);

            let errorMessage = 'Failed to process payment. Please try again.';
            if (axios.isAxiosError(error)) {
                errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            setError(errorMessage);
            alert(`❌ Payment Error:\n\n${errorMessage}`);
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
                <div className="text-lg text-white/80">Loading checkout information...</div>
            </div>
        );
    }

    if (error || !bookingData) {
        return (
            <div className="min-h-screen bg-[#0b0b0b] text-white p-6">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Button
                        variant="outline"
                        onClick={() => router.push(`/movies/seatbooking/${movieId}`)}
                        className="border-white/15 bg-black text-white hover:bg-white hover:text-black"
                    >
                        ← Back to Seat Selection
                    </Button>
                    <Alert className="border-white/10 bg-black text-white">
                        <AlertDescription className="text-white/80">
                            {error || 'Booking data not available'}
                        </AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0b0b0b] text-white">
            <div className="max-w-5xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        onClick={handleChangeSeats}
                        disabled={processing}
                        className="border-white/15 bg-black text-white hover:bg-white hover:text-black"
                    >
                        ← Back to Seat Selection
                    </Button>
                    <Badge className="text-sm bg-white text-black hover:bg-white/90">Checkout</Badge>
                </div>

                {/* Page Title */}
                <div>
                    <h1 className="text-3xl font-bold">Booking Summary</h1>
                    <p className="text-white/60 mt-1">Review your booking details before confirming</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Booking Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Movie Information */}
                        <Card className="bg-black border-white/10 text-white">
                            <CardHeader>
                                <CardTitle className="text-white">Movie Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <h3 className="text-2xl font-bold">{bookingData.movieTitle}</h3>
                                    <div className="flex flex-wrap gap-2 mt-2 text-sm text-white/60">
                                        <span>{bookingData.movieDetails?.language}</span>
                                        <span>•</span>
                                        <span>{bookingData.movieDetails?.duration} min</span>
                                        <span>•</span>
                                        <span>{bookingData.movieDetails?.genre.join(', ')}</span>
                                    </div>
                                </div>

                                <Separator className="bg-white/10" />

                                {/* Show Date and Time */}
                                {bookingData.showDate && bookingData.showTime && (
                                    <>
                                        <div className="bg-white/5 border border-white/10 p-4 rounded-lg space-y-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-white/70">Show Date:</span>
                                                <span className="text-sm text-white">{formatDate(bookingData.showDate)}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-white/70">Show Time:</span>
                                                <span className="text-sm font-bold text-white">
                          {formatTime(bookingData.showTime)}
                        </span>
                                            </div>
                                        </div>

                                        <Separator className="bg-white/10" />
                                    </>
                                )}

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-white/60">Hall</p>
                                        <p className="font-medium text-white">{bookingData.hallName}</p>
                                    </div>
                                    <div>
                                        <p className="text-white/60">Hall Number</p>
                                        <p className="font-medium text-white">#{bookingData.hallDetails?.hallNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-white/60">Screen Type</p>
                                        <p className="font-medium text-white">{bookingData.hallDetails?.screenType}</p>
                                    </div>
                                    <div>
                                        <p className="text-white/60">Audio System</p>
                                        <p className="font-medium text-white">{bookingData.hallDetails?.audioSystem}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Selected Seats */}
                        <Card className="bg-black border-white/10 text-white">
                            <CardHeader>
                                <CardTitle className="text-white">
                                    Selected Seats ({bookingData.selectedSeats.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {bookingData.seatDetails?.map((seat, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Badge
                                                    variant="outline"
                                                    className="text-base font-semibold border-white/20 text-white"
                                                >
                                                    {seat.label}
                                                </Badge>
                                                <span className="text-sm text-white/60">{seat.category}</span>
                                            </div>
                                            <span className="font-semibold text-white">
                        {bookingData.currency} {seat.price.toFixed(2)}
                      </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* User Information */}
                        <Card className="bg-black border-white/10 text-white">
                            <CardHeader>
                                <CardTitle className="text-white">Contact Information</CardTitle>
                                <p className="text-sm text-white/60 mt-1">Information from your account</p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="userName" className="text-white/80">
                                        Full Name
                                    </Label>
                                    <Input
                                        id="userName"
                                        value={userName}
                                        disabled
                                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 cursor-not-allowed"
                                        placeholder="Enter your full name"
                                    />
                                    <p className="text-xs text-white/50">From your account profile</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="userEmail" className="text-white/80">
                                        Email Address
                                    </Label>
                                    <Input
                                        id="userEmail"
                                        type="email"
                                        value={userEmail}
                                        disabled
                                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 cursor-not-allowed"
                                        placeholder="Enter your email"
                                    />
                                    <p className="text-xs text-white/50">
                                        Booking confirmation will be sent to this email
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="userPhone" className="text-white/80">
                                        Phone Number
                                    </Label>
                                    <Input
                                        id="userPhone"
                                        type="tel"
                                        value={userPhone}
                                        onChange={(e) => setUserPhone(e.target.value)}
                                        placeholder="Enter your phone number"
                                        disabled={processing}
                                        className="bg-black border-white/15 text-white placeholder:text-white/40 focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-white/30"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Payment Summary */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-6 bg-black border-white/10 text-white">
                            <CardHeader>
                                <CardTitle className="text-white">Payment Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Price Breakdown */}
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/60">Seats ({bookingData.selectedSeats.length})</span>
                                        <span className="font-medium text-white">
                      {bookingData.currency} {bookingData.pricing?.subtotal.toFixed(2)}
                    </span>
                                    </div>

                                    {bookingData.pricing && bookingData.pricing.convenienceFee > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-white/60">Convenience Fee</span>
                                            <span className="font-medium text-white">
                        {bookingData.currency} {bookingData.pricing.convenienceFee.toFixed(2)}
                      </span>
                                        </div>
                                    )}

                                    {bookingData.pricing && bookingData.pricing.tax > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-white/60">Tax ({bookingData.pricing.tax}%)</span>
                                            <span className="font-medium text-white">
                        {bookingData.currency} {bookingData.pricing.taxAmount.toFixed(2)}
                      </span>
                                        </div>
                                    )}

                                    <Separator className="bg-white/10" />

                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total Amount</span>
                                        <span className="text-white">
                      {bookingData.currency} {bookingData.pricing?.total.toFixed(2)}
                    </span>
                                    </div>
                                </div>

                                <Separator className="bg-white/10" />

                                {/* Booking Summary */}
                                <div className="space-y-2 text-xs text-white/60">
                                    <div className="flex justify-between">
                                        <span>Movie:</span>
                                        <span className="text-white font-medium text-right max-w-45 truncate">
                      {bookingData.movieTitle}
                    </span>
                                    </div>
                                    {bookingData.showDate && (
                                        <div className="flex justify-between">
                                            <span>Date:</span>
                                            <span className="text-white font-medium">
                        {new Date(bookingData.showDate).toLocaleDateString()}
                      </span>
                                        </div>
                                    )}
                                    {bookingData.showTime && (
                                        <div className="flex justify-between">
                                            <span>Time:</span>
                                            <span className="text-white font-medium">{formatTime(bookingData.showTime)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span>Hall:</span>
                                        <span className="text-white font-medium">{bookingData.hallName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Seats:</span>
                                        <span className="text-white font-medium">{bookingData.selectedSeats.join(', ')}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>User:</span>
                                        <span className="text-white font-medium">{userName}</span>
                                    </div>
                                </div>

                                <Separator className="bg-white/10" />

                                {/* Action Buttons */}
                                <div className="space-y-3">
                                    <Button
                                        className="w-full bg-white text-black hover:bg-white/90"
                                        size="lg"
                                        onClick={handleConfirmBooking}
                                        disabled={processing}
                                    >
                                        {processing ? 'Processing...' : 'Proceed to Payment'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full border-white/15 bg-black text-white hover:bg-white hover:text-black"
                                        onClick={handleChangeSeats}
                                        disabled={processing}
                                    >
                                        Change Seats
                                    </Button>
                                </div>

                                <div className="text-xs text-center text-white/50">
                                    By proceeding, you agree to our terms and conditions
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CheckoutPage;
