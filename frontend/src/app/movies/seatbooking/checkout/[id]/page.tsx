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
import { ArrowLeft, CreditCard, Film, User, CheckCircle2 } from 'lucide-react';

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
            <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-900 border-t-transparent mx-auto"></div>
                    <div className="text-lg text-slate-500 font-medium">Loading checkout information...</div>
                </div>
            </div>
        );
    }

    if (error || !bookingData) {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 p-6 font-sans flex items-center justify-center">
                <div className="max-w-2xl mx-auto space-y-6 text-center">
                    <Alert variant="destructive" className="bg-red-50 border-red-100 text-red-600 rounded-2xl">
                        <AlertDescription className="font-medium text-lg">
                            {error || 'Booking data not available'}
                        </AlertDescription>
                    </Alert>
                    <Button
                        variant="outline"
                        onClick={() => router.push(`/movies/seatbooking/${movieId}`)}
                        className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-xl h-12 px-8"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Seat Selection
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans pb-12">
            <div className="max-w-7xl mx-auto p-6 space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="ghost"
                        onClick={handleChangeSeats}
                        disabled={processing}
                        className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 pl-0 font-medium"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Seat Selection
                    </Button>
                    <Badge variant="outline" className="text-sm border-slate-200 text-slate-600 bg-white px-4 py-1.5 rounded-full shadow-sm font-medium">
                        Secure Checkout
                    </Badge>
                </div>

                {/* Page Title */}
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Review & Pay</h1>
                    <p className="text-slate-500 mt-2 text-lg">Complete your booking details below</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Booking Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Movie Information */}
                        <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-slate-700 to-slate-900"></div>
                            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                    <Film className="w-5 h-5 text-slate-500" />
                                    Movie Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-2">{bookingData.movieTitle}</h3>
                                    <div className="flex flex-wrap gap-3 text-sm font-medium text-slate-500">
                                        <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none">
                                            {bookingData.movieDetails?.language}
                                        </Badge>
                                        <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none">
                                            {bookingData.movieDetails?.duration} min
                                        </Badge>
                                        <div className="flex gap-1">
                                            {bookingData.movieDetails?.genre.map(g => (
                                                <Badge key={g} variant="outline" className="border-slate-200 text-slate-500">
                                                    {g}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Show Date</p>
                                        <p className="text-lg font-bold text-slate-900">{bookingData.showDate && formatDate(bookingData.showDate)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Show Time</p>
                                        <p className="text-lg font-bold text-slate-900">{bookingData.showTime && formatTime(bookingData.showTime)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hall</p>
                                        <p className="font-semibold text-slate-700">{bookingData.hallName} <span className="text-slate-400 font-normal">• Hall #{bookingData.hallDetails?.hallNumber}</span></p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience</p>
                                        <div className="flex gap-2">
                                            <span className="text-sm font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">{bookingData.hallDetails?.screenType}</span>
                                            <span className="text-sm font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">{bookingData.hallDetails?.audioSystem}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Selected Seats */}
                        <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
                            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                    <CheckCircle2 className="w-5 h-5 text-slate-500" />
                                    Selected Seats <span className="text-slate-400 font-medium ml-1">({bookingData.selectedSeats.length})</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-3">
                                    {bookingData.seatDetails?.map((seat, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-slate-300 transition-colors shadow-sm"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
                                                    {seat.label}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700 uppercase tracking-wide">{seat.category}</p>
                                                    <p className="text-xs text-slate-400">Seat Number</p>
                                                </div>
                                            </div>
                                            <span className="font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                                                {bookingData.currency} {seat.price.toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* User Information */}
                        <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
                            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                    <User className="w-5 h-5 text-slate-500" />
                                    Contact Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="userName" className="text-slate-600 font-semibold">
                                            Full Name
                                        </Label>
                                        <Input
                                            id="userName"
                                            value={userName}
                                            disabled
                                            className="bg-slate-50 border-slate-200 text-slate-500 font-medium h-12 rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="userEmail" className="text-slate-600 font-semibold">
                                            Email Address
                                        </Label>
                                        <Input
                                            id="userEmail"
                                            type="email"
                                            value={userEmail}
                                            disabled
                                            className="bg-slate-50 border-slate-200 text-slate-500 font-medium h-12 rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="userPhone" className="text-slate-600 font-semibold">
                                            Phone Number <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="userPhone"
                                            type="tel"
                                            value={userPhone}
                                            onChange={(e) => setUserPhone(e.target.value)}
                                            placeholder="Enter your phone number"
                                            disabled={processing}
                                            className="bg-white border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-900 focus:border-transparent h-12 rounded-xl shadow-sm font-medium"
                                        />
                                        <p className="text-xs text-slate-400">We will send the booking confirmation to this number.</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Payment Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-6 space-y-6">
                            <Card className="bg-white border-slate-200 text-slate-900 shadow-xl rounded-[32px] overflow-hidden relative">
                                {/* Decorative background circle */}
                                <div className="absolute -top-20 -right-20 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
                                
                                <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-6">
                                    <CardTitle className="text-slate-900 text-xl flex items-center gap-2 font-bold">
                                        <CreditCard className="w-5 h-5 text-slate-900" />
                                        Payment Summary
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6 pt-6 relative z-10">
                                    {/* Price Breakdown */}
                                    <div className="space-y-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500 font-medium">Subtotal ({bookingData.selectedSeats.length} seats)</span>
                                            <span className="font-bold text-slate-900">
                                                {bookingData.currency} {bookingData.pricing?.subtotal.toFixed(2)}
                                            </span>
                                        </div>

                                        {bookingData.pricing && bookingData.pricing.convenienceFee > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500 font-medium">Convenience Fee</span>
                                                <span className="font-bold text-slate-900">
                                                    {bookingData.currency} {bookingData.pricing.convenienceFee.toFixed(2)}
                                                </span>
                                            </div>
                                        )}

                                        {bookingData.pricing && bookingData.pricing.tax > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500 font-medium">Tax ({bookingData.pricing.tax}%)</span>
                                                <span className="font-bold text-slate-900">
                                                    {bookingData.currency} {bookingData.pricing.taxAmount.toFixed(2)}
                                                </span>
                                            </div>
                                        )}

                                        <Separator className="bg-slate-100" />

                                        <div className="flex justify-between items-end bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Total</span>
                                            <span className="text-3xl font-black text-slate-900">
                                                <span className="text-lg font-bold text-slate-500 mr-1">{bookingData.currency}</span>
                                                {bookingData.pricing?.total.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-3 pt-2">
                                        <Button
                                            className="w-full h-16 text-lg font-black uppercase tracking-wide bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/20 rounded-2xl transition-all hover:scale-[1.01] active:scale-[0.98]"
                                            size="lg"
                                            onClick={handleConfirmBooking}
                                            disabled={processing}
                                        >
                                            {processing ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                    Processing...
                                                </span>
                                            ) : (
                                                'Pay Now'
                                            )}
                                        </Button>
                                        <div className="text-xs text-center text-slate-400 font-bold uppercase tracking-tighter">
                                            Secure payment processing via PayHere
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            
                            <div className="text-center px-4">
                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                    By proceeding, you agree to our <a href="#" className="underline hover:text-slate-600">Terms and Conditions</a> and <a href="#" className="underline hover:text-slate-600">Privacy Policy</a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CheckoutPage;


// 'use client';

// import React, { useEffect, useState } from 'react';
// import { useParams, useRouter } from 'next/navigation';
// import axios from 'axios';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
// import { Alert, AlertDescription } from '@/components/ui/alert';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { ArrowLeft, CreditCard, Film, User, CheckCircle2 } from 'lucide-react';

// const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || 'http://localhost:4004';
// const HALL_BASE = process.env.NEXT_PUBLIC_CINEMAHALL_SERVICE_URL || 'http://localhost:4003';
// const PAYMENT_BASE = process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || 'http://localhost:4006';

// type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';

// type BookingData = {
//     movieId: string;
//     movieTitle: string;
//     hallName: string;
//     showDate: string;
//     showTime: string;
//     selectedSeats: string[];
//     totalAmount: number;
//     currency: string;
//     movieDetails?: {
//         language: string;
//         duration: number;
//         genre: string[];
//     };
//     hallDetails?: {
//         screenType: string;
//         audioSystem: string;
//         hallNumber: number;
//     };
//     seatDetails?: Array<{
//         label: string;
//         category: SeatCategory;
//         price: number;
//     }>;
//     pricing?: {
//         subtotal: number;
//         convenienceFee: number;
//         tax: number;
//         taxAmount: number;
//         total: number;
//     };
// };

// type Movie = {
//     _id: string;
//     title: string;
//     language: string;
//     duration: number;
//     genre: string[];
//     hallcode: string;
//     pricing?: {
//         currency: string;
//         basePricing: Array<{
//             category: string;
//             price: number;
//         }>;
//         convenienceFee: number;
//         tax: number;
//     };
// };

// type Hall = {
//     hallName: string;
//     screenType: string;
//     audioSystem: string;
//     hallNumber: number;
//     seatLayout: {
//         seats: Array<{
//             label: string;
//             category: SeatCategory;
//         }>;
//     };
// };

// function CheckoutPage() {
//     const params = useParams();
//     const router = useRouter();
//     const movieId = params.id as string;

//     const [bookingData, setBookingData] = useState<BookingData | null>(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState('');
//     const [processing, setProcessing] = useState(false);

//     // User data from token
//     const [userName, setUserName] = useState('');
//     const [userEmail, setUserEmail] = useState('');
//     const [userPhone, setUserPhone] = useState('');
//     const [customerId, setCustomerId] = useState('');

//     // Helper functions to format date and time
//     const formatDate = (dateString: string) => {
//         const date = new Date(dateString);
//         return date.toLocaleDateString('en-US', {
//             weekday: 'long',
//             year: 'numeric',
//             month: 'long',
//             day: 'numeric',
//         });
//     };

//     const formatTime = (timeString: string) => {
//         const [hours, minutes] = timeString.split(':');
//         const hour = parseInt(hours);
//         const ampm = hour >= 12 ? 'PM' : 'AM';
//         const formattedHour = hour % 12 || 12;
//         return `${formattedHour}:${minutes} ${ampm}`;
//     };

//     // Auto-release seat hold when user navigates away without booking
//     useEffect(() => {
//         // Extract user data from token
//         const token = localStorage.getItem('auth-token');
//         if (token) {
//             try {
//                 const base64Payload = token.split('.')[1];
//                 const payload = JSON.parse(atob(base64Payload));
//                 setUserName(`${payload.firstName} ${payload.lastName}`);
//                 setUserEmail(payload.email);
//                 setCustomerId(payload.userId || payload.id || 'GUEST');

//                 // Try to get phone from user object in localStorage
//                 const userObj = localStorage.getItem('user');
//                 if (userObj) {
//                     try {
//                         const user = JSON.parse(userObj);
//                         setUserPhone(user.phone || payload.phone || '+94 77 123 4567');
//                     } catch {
//                         setUserPhone(payload.phone || '+94 77 123 4567');
//                     }
//                 } else {
//                     setUserPhone(payload.phone || '+94 77 123 4567');
//                 }
//             } catch (e) {
//                 console.error('Failed to decode token:', e);
//                 router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
//             }
//         } else {
//             // No token found, redirect to signin
//             router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
//         }

//         return () => {
//             // Cleanup function runs when component unmounts
//             const storedData = localStorage.getItem('pendingBooking');
//             const confirmedData = localStorage.getItem('confirmedBooking');

//             // Only release if booking wasn't confirmed
//             if (storedData && !confirmedData) {
//                 const parsedData = JSON.parse(storedData);
//                 if (parsedData.holdId) {
//                     // Release the hold asynchronously (fire and forget)
//                     axios
//                         .delete('/api/seat-hold', {
//                             data: { holdId: parsedData.holdId },
//                         })
//                         .catch((err) => console.error('Failed to release hold on unmount:', err));
//                 }
//             }
//         };
//     }, [router]);

//     useEffect(() => {
//         async function loadCheckoutData() {
//             try {
//                 setLoading(true);
//                 setError('');

//                 // Get booking data from localStorage
//                 const storedData = localStorage.getItem('pendingBooking');
//                 if (!storedData) {
//                     setError('No booking data found. Please select seats first.');
//                     return;
//                 }

//                 const parsedData: BookingData = JSON.parse(storedData);

//                 // Validate booking data
//                 if (parsedData.movieId !== movieId) {
//                     setError('Booking data mismatch. Please try again.');
//                     return;
//                 }

//                 // Fetch additional movie details
//                 const movieRes = await axios.get(`${MOVIES_BASE}/api/v1/movies/${movieId}`);
//                 const movie: Movie = movieRes.data?.data || movieRes.data;

//                 // Fetch hall details
//                 const hallRes = await axios.get(`${HALL_BASE}/api/halls`, {
//                     params: { page: 1, limit: 100 },
//                 });
//                 const halls = hallRes.data?.items || hallRes.data?.data || hallRes.data;
//                 const hall: Hall | undefined = halls.find(
//                     (h: Hall) => h.hallName?.toLowerCase() === movie.hallcode?.toLowerCase()
//                 );

//                 if (!hall) {
//                     setError('Hall information not found.');
//                     return;
//                 }

//                 // Calculate detailed pricing
//                 const seatDetails = parsedData.selectedSeats.map((seatLabel) => {
//                     const seat = hall.seatLayout.seats.find((s) => s.label === seatLabel);
//                     const category = seat?.category || 'REGULAR';
//                     const priceInfo = movie.pricing?.basePricing.find((p) => p.category === category);
//                     const price = priceInfo?.price || 0;

//                     return {
//                         label: seatLabel,
//                         category,
//                         price,
//                     };
//                 });

//                 const subtotal = seatDetails.reduce((sum, seat) => sum + seat.price, 0);
//                 const convenienceFeePerSeat = movie.pricing?.convenienceFee || 0;
//                 const totalConvenienceFee = convenienceFeePerSeat * parsedData.selectedSeats.length;
//                 const taxPercentage = movie.pricing?.tax || 0;
//                 const taxAmount = ((subtotal + totalConvenienceFee) * taxPercentage) / 100;
//                 const total = subtotal + totalConvenienceFee + taxAmount;

//                 // Enrich booking data
//                 const enrichedData: BookingData = {
//                     ...parsedData,
//                     movieDetails: {
//                         language: movie.language,
//                         duration: movie.duration,
//                         genre: movie.genre,
//                     },
//                     hallDetails: {
//                         screenType: hall.screenType,
//                         audioSystem: hall.audioSystem,
//                         hallNumber: hall.hallNumber,
//                     },
//                     seatDetails,
//                     pricing: {
//                         subtotal,
//                         convenienceFee: totalConvenienceFee,
//                         tax: taxPercentage,
//                         taxAmount,
//                         total,
//                     },
//                 };

//                 setBookingData(enrichedData);
//             } catch (e) {
//                 console.error('Failed to load checkout data:', e);
//                 setError('Failed to load booking information. Please try again.');
//             } finally {
//                 setLoading(false);
//             }
//         }

//         if (movieId) {
//             loadCheckoutData();
//         }
//     }, [movieId]);

//     const handleChangeSeats = async () => {
//         if (!bookingData) return;

//         try {
//             // Release the seat hold from Redis if holdId exists
//             const storedData = localStorage.getItem('pendingBooking');
//             if (storedData) {
//                 const parsedData = JSON.parse(storedData);
//                 if (parsedData.holdId) {
//                     await axios.delete('/api/seat-hold', {
//                         data: { holdId: parsedData.holdId },
//                     });
//                     console.log('Seat hold released successfully');
//                 }
//             }

//             // Clear pending booking from localStorage
//             localStorage.removeItem('pendingBooking');

//             // Navigate back to seat selection
//             router.push(`/movies/seatbooking/${movieId}`);
//         } catch (error) {
//             console.error('Error releasing seat hold:', error);
//             // Still navigate back even if release fails (TTL will handle cleanup)
//             localStorage.removeItem('pendingBooking');
//             router.push(`/movies/seatbooking/${movieId}`);
//         }
//     };

//     const handleConfirmBooking = async () => {
//         if (!bookingData) return;

//         // Validate phone number
//         if (!userPhone.trim()) {
//             alert('Please enter your phone number');
//             return;
//         }

//         // Email validation
//         const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//         if (!emailRegex.test(userEmail)) {
//             alert('Invalid email address');
//             return;
//         }

//         setProcessing(true);
//         setError('');

//         try {
//             const showDate = bookingData.showDate.toString().split('T')[0];
//             const showTime = bookingData.showTime;

//             // Prepare payment payload
//             const paymentPayload = {
//                 amount: bookingData.pricing?.total || bookingData.totalAmount,
//                 customerId: customerId,
//                 customerName: userName,
//                 customerEmail: userEmail,
//                 bookingDetails: {
//                     movieName: bookingData.movieTitle,
//                     seatNumbers: bookingData.selectedSeats,
//                     showTime: showTime,
//                     showDate: showDate,
//                     theaterName: bookingData.hallName,
//                     hallNumber: bookingData.hallDetails?.hallNumber,
//                     screenType: bookingData.hallDetails?.screenType,
//                     audioSystem: bookingData.hallDetails?.audioSystem,
//                 },
//             };

//             console.log('🔄 Sending payment request:', paymentPayload);

//             // Call payment service to save to MongoDB and get hash
//             const response = await axios.post(`${PAYMENT_BASE}/api/payments/pay`, paymentPayload);

//             console.log('✅ Payment response:', response.data);

//             if (response.data.success) {
//                 const paymentData = response.data.data;

//                 // Create full booking payload
//                 const bookingPayload = {
//                     ...bookingData,
//                     user: {
//                         name: userName,
//                         email: userEmail,
//                         phone: userPhone,
//                     },
//                     customerId: customerId,
//                     bookingDate: new Date().toISOString(),
//                     paymentData: {
//                         bookingId: paymentData.bookingId,
//                         transactionId: paymentData.transactionId,
//                         merchantId: paymentData.merchantId,
//                         amount: paymentData.amount,
//                         currency: paymentData.currency,
//                         hash: paymentData.hash,
//                     },
//                 };

//                 // Store for payment processing
//                 localStorage.setItem('confirmedBooking', JSON.stringify(bookingPayload));
//                 localStorage.setItem('currentBookingId', paymentData.bookingId);

//                 // Release the hold from Redis
//                 const storedData = localStorage.getItem('pendingBooking');
//                 if (storedData) {
//                     const parsedData = JSON.parse(storedData);
//                     if (parsedData.holdId) {
//                         await axios
//                             .delete('/api/seat-hold', {
//                                 data: { holdId: parsedData.holdId },
//                             })
//                             .catch((err) => console.error('Failed to release hold:', err));
//                     }
//                 }

//                 alert(
//                     `✅ Payment Record Created!\n\n` +
//                     `Booking ID: ${paymentData.bookingId}\n` +
//                     `Transaction ID: ${paymentData.transactionId}\n` +
//                     `Amount: ${paymentData.currency} ${paymentData.amount}\n\n` +
//                     `Data saved to MongoDB!\n\n` +
//                     `Click OK to proceed to PayHere payment gateway...`
//                 );

//                 // Prepare PayHere payment object
//                 const payment = {
//                     sandbox: true, // Sandbox mode
//                     merchant_id: paymentData.merchantId,
//                     return_url: `${window.location.origin}/movies/seatbooking/checkout/success/${movieId}?order_id=${paymentData.bookingId}&payhere_amount=${paymentData.amount}`,
//                     cancel_url: `${window.location.origin}/movies/seatbooking/checkout/${movieId}?cancelled=true`,
//                     notify_url: `${PAYMENT_BASE}/api/payments/notify`,
//                     order_id: paymentData.bookingId,
//                     items: `${paymentData.movieName} - ${paymentData.seatNumbers?.join(', ')}`,
//                     amount: paymentData.amount,
//                     currency: paymentData.currency,
//                     hash: paymentData.hash,
//                     first_name: userName.split(' ')[0] || 'Customer',
//                     last_name: userName.split(' ').slice(1).join(' ') || 'User',
//                     email: userEmail,
//                     phone: userPhone,
//                     address: 'N/A',
//                     city: 'Colombo',
//                     country: 'Sri Lanka',
//                 };

//                 console.log('🚀 Opening PayHere gateway:', payment);

//                 // Check if PayHere is loaded
//                 if (typeof (window as unknown as { payhere?: unknown }).payhere === 'undefined') {
//                     throw new Error('PayHere library not loaded. Please refresh the page.');
//                 }

//                 // Trigger PayHere popup
//                 (window as unknown as {
//                     payhere: { startPayment: (payment: unknown) => void };
//                 }).payhere.startPayment(payment);

//                 // PayHere callback handlers
//                 (window as unknown as {
//                     payhere: { onCompleted: (orderId: string) => void };
//                 }).payhere.onCompleted = function (orderId: string) {
//                     console.log('✅ Payment completed for:', orderId);

//                     alert(`✅ Payment Successful!\n\nBooking ID: ${orderId}\n\nRedirecting...`);

//                     // Clear localStorage
//                     localStorage.removeItem('pendingBooking');

//                     // Redirect to success page
//                     window.location.href = `/movies/seatbooking/checkout/success/${movieId}?order_id=${orderId}&payhere_amount=${paymentData.amount}`;
//                 };

//                 (window as unknown as { payhere: { onDismissed: () => void } }).payhere.onDismissed =
//                     function () {
//                         console.log('⚠️ Payment dismissed');
//                         alert('⚠️ Payment was cancelled. You can try again.');
//                         setProcessing(false);
//                     };

//                 (window as unknown as {
//                     payhere: { onError: (error: string) => void };
//                 }).payhere.onError = function (error: string) {
//                     console.error('❌ Payment error:', error);
//                     alert(`❌ Payment Error:\n\n${error}\n\nPlease try again.`);
//                     setError('Payment processing failed: ' + error);
//                     setProcessing(false);
//                 };
//             } else {
//                 throw new Error(response.data.error || 'Payment initiation failed');
//             }
//         } catch (error: unknown) {
//             console.error('❌ Error processing payment:', error);

//             let errorMessage = 'Failed to process payment. Please try again.';
//             if (axios.isAxiosError(error)) {
//                 errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
//             } else if (error instanceof Error) {
//                 errorMessage = error.message;
//             }

//             setError(errorMessage);
//             alert(`❌ Payment Error:\n\n${errorMessage}`);
//             setProcessing(false);
//         }
//     };

//     if (loading) {
//         return (
//             <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
//                 <div className="text-center space-y-4">
//                     <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-900 border-t-transparent mx-auto"></div>
//                     <div className="text-lg text-slate-500 font-medium">Loading checkout information...</div>
//                 </div>
//             </div>
//         );
//     }

//     if (error || !bookingData) {
//         return (
//             <div className="min-h-screen bg-slate-50 text-slate-900 p-6 font-sans flex items-center justify-center">
//                 <div className="max-w-2xl mx-auto space-y-6 text-center">
//                     <Alert variant="destructive" className="bg-red-50 border-red-100 text-red-600 rounded-2xl">
//                         <AlertDescription className="font-medium text-lg">
//                             {error || 'Booking data not available'}
//                         </AlertDescription>
//                     </Alert>
//                     <Button
//                         variant="outline"
//                         onClick={() => router.push(`/movies/seatbooking/${movieId}`)}
//                         className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-xl h-12 px-8"
//                     >
//                         <ArrowLeft className="w-4 h-4 mr-2" />
//                         Back to Seat Selection
//                     </Button>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans pb-12">
//             <div className="max-w-7xl mx-auto p-6 space-y-8">
//                 {/* Header */}
//                 <div className="flex items-center justify-between">
//                     <Button
//                         variant="ghost"
//                         onClick={handleChangeSeats}
//                         disabled={processing}
//                         className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 pl-0 font-medium"
//                     >
//                         <ArrowLeft className="w-5 h-5 mr-2" />
//                         Back to Seat Selection
//                     </Button>
//                     <Badge variant="outline" className="text-sm border-slate-200 text-slate-600 bg-white px-4 py-1.5 rounded-full shadow-sm font-medium">
//                         Secure Checkout
//                     </Badge>
//                 </div>

//                 {/* Page Title */}
//                 <div>
//                     <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Review & Pay</h1>
//                     <p className="text-slate-500 mt-2 text-lg">Complete your booking details below</p>
//                 </div>

//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//                     {/* Left Column - Booking Details */}
//                     <div className="lg:col-span-2 space-y-8">
//                         {/* Movie Information */}
//                         <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden relative">
//                             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 to-yellow-600"></div>
//                             <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
//                                 <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
//                                     <Film className="w-5 h-5 text-slate-500" />
//                                     Movie Details
//                                 </CardTitle>
//                             </CardHeader>
//                             <CardContent className="space-y-6 pt-6">
//                                 <div>
//                                     <h3 className="text-3xl font-black text-slate-900 mb-2">{bookingData.movieTitle}</h3>
//                                     <div className="flex flex-wrap gap-3 text-sm font-medium text-slate-500">
//                                         <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none">
//                                             {bookingData.movieDetails?.language}
//                                         </Badge>
//                                         <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none">
//                                             {bookingData.movieDetails?.duration} min
//                                         </Badge>
//                                         <div className="flex gap-1">
//                                             {bookingData.movieDetails?.genre.map(g => (
//                                                 <Badge key={g} variant="outline" className="border-slate-200 text-slate-500">
//                                                     {g}
//                                                 </Badge>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
//                                     <div className="space-y-1">
//                                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Show Date</p>
//                                         <p className="text-lg font-bold text-slate-900">{bookingData.showDate && formatDate(bookingData.showDate)}</p>
//                                     </div>
//                                     <div className="space-y-1">
//                                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Show Time</p>
//                                         <p className="text-lg font-bold text-slate-900">{bookingData.showTime && formatTime(bookingData.showTime)}</p>
//                                     </div>
//                                     <div className="space-y-1">
//                                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hall</p>
//                                         <p className="font-semibold text-slate-700">{bookingData.hallName} <span className="text-slate-400 font-normal">• Hall #{bookingData.hallDetails?.hallNumber}</span></p>
//                                     </div>
//                                     <div className="space-y-1">
//                                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience</p>
//                                         <div className="flex gap-2">
//                                             <span className="text-sm font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">{bookingData.hallDetails?.screenType}</span>
//                                             <span className="text-sm font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">{bookingData.hallDetails?.audioSystem}</span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </CardContent>
//                         </Card>

//                         {/* Selected Seats */}
//                         <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
//                             <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
//                                 <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
//                                     <CheckCircle2 className="w-5 h-5 text-slate-500" />
//                                     Selected Seats <span className="text-slate-400 font-medium ml-1">({bookingData.selectedSeats.length})</span>
//                                 </CardTitle>
//                             </CardHeader>
//                             <CardContent className="pt-6">
//                                 <div className="space-y-3">
//                                     {bookingData.seatDetails?.map((seat, index) => (
//                                         <div
//                                             key={index}
//                                             className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-slate-300 transition-colors shadow-sm"
//                                         >
//                                             <div className="flex items-center gap-4">
//                                                 <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
//                                                     {seat.label}
//                                                 </div>
//                                                 <div>
//                                                     <p className="text-sm font-bold text-slate-700 uppercase tracking-wide">{seat.category}</p>
//                                                     <p className="text-xs text-slate-400">Seat Number</p>
//                                                 </div>
//                                             </div>
//                                             <span className="font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
//                                                 {bookingData.currency} {seat.price.toFixed(2)}
//                                             </span>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </CardContent>
//                         </Card>

//                         {/* User Information */}
//                         <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
//                             <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
//                                 <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-800">
//                                     <User className="w-5 h-5 text-slate-500" />
//                                     Contact Information
//                                 </CardTitle>
//                             </CardHeader>
//                             <CardContent className="space-y-6 pt-6">
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <div className="space-y-2">
//                                         <Label htmlFor="userName" className="text-slate-600 font-semibold">
//                                             Full Name
//                                         </Label>
//                                         <Input
//                                             id="userName"
//                                             value={userName}
//                                             disabled
//                                             className="bg-slate-50 border-slate-200 text-slate-500 font-medium h-12 rounded-xl"
//                                         />
//                                     </div>
//                                     <div className="space-y-2">
//                                         <Label htmlFor="userEmail" className="text-slate-600 font-semibold">
//                                             Email Address
//                                         </Label>
//                                         <Input
//                                             id="userEmail"
//                                             type="email"
//                                             value={userEmail}
//                                             disabled
//                                             className="bg-slate-50 border-slate-200 text-slate-500 font-medium h-12 rounded-xl"
//                                         />
//                                     </div>
//                                     <div className="space-y-2 md:col-span-2">
//                                         <Label htmlFor="userPhone" className="text-slate-600 font-semibold">
//                                             Phone Number <span className="text-red-500">*</span>
//                                         </Label>
//                                         <Input
//                                             id="userPhone"
//                                             type="tel"
//                                             value={userPhone}
//                                             onChange={(e) => setUserPhone(e.target.value)}
//                                             placeholder="Enter your phone number"
//                                             disabled={processing}
//                                             className="bg-white border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-900 focus:border-transparent h-12 rounded-xl shadow-sm font-medium"
//                                         />
//                                         <p className="text-xs text-slate-400">We will send the booking confirmation to this number.</p>
//                                     </div>
//                                 </div>
//                             </CardContent>
//                         </Card>
//                     </div>

//                     {/* Right Column - Payment Summary */}
//                     <div className="lg:col-span-1">
//                         <div className="sticky top-6 space-y-6">
//                             <Card className="bg-slate-900 border-slate-800 text-white shadow-2xl rounded-3xl overflow-hidden relative">
//                                 {/* Decorative background */}
//                                 <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800 rounded-full blur-3xl opacity-30 -mr-16 -mt-16 pointer-events-none"></div>
                                
//                                 <CardHeader className="border-b border-white/10 pb-6">
//                                     <CardTitle className="text-white text-xl flex items-center gap-2">
//                                         <CreditCard className="w-5 h-5 text-yellow-500" />
//                                         Payment Summary
//                                     </CardTitle>
//                                 </CardHeader>
//                                 <CardContent className="space-y-6 pt-6">
//                                     {/* Price Breakdown */}
//                                     <div className="space-y-4">
//                                         <div className="flex justify-between text-sm">
//                                             <span className="text-white/60 font-medium">Subtotal ({bookingData.selectedSeats.length} seats)</span>
//                                             <span className="font-semibold text-white">
//                                                 {bookingData.currency} {bookingData.pricing?.subtotal.toFixed(2)}
//                                             </span>
//                                         </div>

//                                         {bookingData.pricing && bookingData.pricing.convenienceFee > 0 && (
//                                             <div className="flex justify-between text-sm">
//                                                 <span className="text-white/60 font-medium">Convenience Fee</span>
//                                                 <span className="font-semibold text-white">
//                                                     {bookingData.currency} {bookingData.pricing.convenienceFee.toFixed(2)}
//                                                 </span>
//                                             </div>
//                                         )}

//                                         {bookingData.pricing && bookingData.pricing.tax > 0 && (
//                                             <div className="flex justify-between text-sm">
//                                                 <span className="text-white/60 font-medium">Tax ({bookingData.pricing.tax}%)</span>
//                                                 <span className="font-semibold text-white">
//                                                     {bookingData.currency} {bookingData.pricing.taxAmount.toFixed(2)}
//                                                 </span>
//                                             </div>
//                                         )}

//                                         <Separator className="bg-white/10" />

//                                         <div className="flex justify-between items-end">
//                                             <span className="text-lg font-bold">Total</span>
//                                             <span className="text-3xl font-black text-yellow-400">
//                                                 <span className="text-lg font-bold text-yellow-400/70 mr-1">{bookingData.currency}</span>
//                                                 {bookingData.pricing?.total.toFixed(2)}
//                                             </span>
//                                         </div>
//                                     </div>

//                                     {/* Action Buttons */}
//                                     <div className="space-y-3 pt-2">
//                                         <Button
//                                             className="w-full h-14 text-base font-bold bg-white text-slate-900 hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl shadow-lg"
//                                             size="lg"
//                                             onClick={handleConfirmBooking}
//                                             disabled={processing}
//                                         >
//                                             {processing ? (
//                                                 <span className="flex items-center gap-2">
//                                                     <span className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></span>
//                                                     Processing...
//                                                 </span>
//                                             ) : (
//                                                 'Pay Now'
//                                             )}
//                                         </Button>
//                                         <div className="text-xs text-center text-white/40 font-medium">
//                                             Secure payment processing via PayHere
//                                         </div>
//                                     </div>
//                                 </CardContent>
//                             </Card>
                            
//                             <div className="text-center">
//                                 <p className="text-xs text-slate-400">
//                                     By proceeding, you agree to our <a href="#" className="underline hover:text-slate-600">Terms and Conditions</a> and <a href="#" className="underline hover:text-slate-600">Privacy Policy</a>
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default CheckoutPage;