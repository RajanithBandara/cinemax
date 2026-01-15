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

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';

type BookingData = {
    movieId: string;
    movieTitle: string;
    hallName: string;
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

    // Dummy user data (will be replaced with actual auth later)
    const [userName, setUserName] = useState('John Doe');
    const [userEmail, setUserEmail] = useState('john.doe@example.com');
    const [userPhone, setUserPhone] = useState('+94 77 123 4567');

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
                    params: { page: 1, limit: 100 }
                });
                const halls = hallRes.data?.items || hallRes.data?.data || hallRes.data;
                const hall: Hall | undefined = halls.find((h: Hall) =>
                    h.hallName?.toLowerCase() === movie.hallcode?.toLowerCase()
                );

                if (!hall) {
                    setError('Hall information not found.');
                    return;
                }

                // Calculate detailed pricing
                const seatDetails = parsedData.selectedSeats.map(seatLabel => {
                    const seat = hall.seatLayout.seats.find(s => s.label === seatLabel);
                    const category = seat?.category || 'REGULAR';
                    const priceInfo = movie.pricing?.basePricing.find(p => p.category === category);
                    const price = priceInfo?.price || 0;

                    return {
                        label: seatLabel,
                        category,
                        price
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
                        genre: movie.genre
                    },
                    hallDetails: {
                        screenType: hall.screenType,
                        audioSystem: hall.audioSystem,
                        hallNumber: hall.hallNumber
                    },
                    seatDetails,
                    pricing: {
                        subtotal,
                        convenienceFee: totalConvenienceFee,
                        tax: taxPercentage,
                        taxAmount,
                        total
                    }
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

    const handleConfirmBooking = () => {
        if (!bookingData) return;

        // Validate user details
        if (!userName.trim() || !userEmail.trim() || !userPhone.trim()) {
            alert('Please fill in all user details');
            return;
        }

        // Create booking payload
        const bookingPayload = {
            ...bookingData,
            user: {
                name: userName,
                email: userEmail,
                phone: userPhone
            },
            bookingDate: new Date().toISOString()
        };

        // Store for payment processing
        localStorage.setItem('confirmedBooking', JSON.stringify(bookingPayload));

        // TODO: Navigate to payment gateway or booking confirmation
        alert(`Booking confirmed!\n\nUser: ${userName}\nSeats: ${bookingData.selectedSeats.join(', ')}\nTotal: ${bookingData.currency} ${bookingData.pricing?.total.toFixed(2)}`);

        // For now, redirect to movies page
        // In production, this would go to payment gateway
        router.push('/movies');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-lg">Loading checkout information...</div>
            </div>
        );
    }

    if (error || !bookingData) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Button variant="outline" onClick={() => router.push(`/movies/seatbooking/${movieId}`)}>
                        ← Back to Seat Selection
                    </Button>
                    <Alert variant="destructive">
                        <AlertDescription>{error || 'Booking data not available'}</AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-5xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button variant="outline" onClick={() => router.push(`/movies/seatbooking/${movieId}`)}>
                        ← Back to Seat Selection
                    </Button>
                    <Badge variant="default" className="text-sm">
                        Checkout
                    </Badge>
                </div>

                {/* Page Title */}
                <div>
                    <h1 className="text-3xl font-bold">Booking Summary</h1>
                    <p className="text-muted-foreground mt-1">
                        Review your booking details before confirming
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Booking Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Movie Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Movie Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <h3 className="text-2xl font-bold">{bookingData.movieTitle}</h3>
                                    <div className="flex flex-wrap gap-2 mt-2 text-sm text-muted-foreground">
                                        <span>{bookingData.movieDetails?.language}</span>
                                        <span>•</span>
                                        <span>{bookingData.movieDetails?.duration} min</span>
                                        <span>•</span>
                                        <span>{bookingData.movieDetails?.genre.join(', ')}</span>
                                    </div>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Hall</p>
                                        <p className="font-medium">{bookingData.hallName}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Hall Number</p>
                                        <p className="font-medium">#{bookingData.hallDetails?.hallNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Screen Type</p>
                                        <p className="font-medium">{bookingData.hallDetails?.screenType}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Audio System</p>
                                        <p className="font-medium">{bookingData.hallDetails?.audioSystem}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Selected Seats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Selected Seats ({bookingData.selectedSeats.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {bookingData.seatDetails?.map((seat, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Badge variant="outline" className="text-base font-semibold">
                                                    {seat.label}
                                                </Badge>
                                                <span className="text-sm text-muted-foreground">
                                                    {seat.category}
                                                </span>
                                            </div>
                                            <span className="font-semibold">
                                                {bookingData.currency} {seat.price.toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* User Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="userName">Full Name</Label>
                                    <Input
                                        id="userName"
                                        value={userName}
                                        onChange={(e) => setUserName(e.target.value)}
                                        placeholder="Enter your full name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="userEmail">Email Address</Label>
                                    <Input
                                        id="userEmail"
                                        type="email"
                                        value={userEmail}
                                        onChange={(e) => setUserEmail(e.target.value)}
                                        placeholder="Enter your email"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="userPhone">Phone Number</Label>
                                    <Input
                                        id="userPhone"
                                        type="tel"
                                        value={userPhone}
                                        onChange={(e) => setUserPhone(e.target.value)}
                                        placeholder="Enter your phone number"
                                    />
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Your booking confirmation will be sent to this email address.
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Payment Summary */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-6">
                            <CardHeader>
                                <CardTitle>Payment Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Price Breakdown */}
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Seats ({bookingData.selectedSeats.length})
                                        </span>
                                        <span className="font-medium">
                                            {bookingData.currency} {bookingData.pricing?.subtotal.toFixed(2)}
                                        </span>
                                    </div>

                                    {bookingData.pricing && bookingData.pricing.convenienceFee > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Convenience Fee</span>
                                            <span className="font-medium">
                                                {bookingData.currency} {bookingData.pricing.convenienceFee.toFixed(2)}
                                            </span>
                                        </div>
                                    )}

                                    {bookingData.pricing && bookingData.pricing.tax > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Tax ({bookingData.pricing.tax}%)
                                            </span>
                                            <span className="font-medium">
                                                {bookingData.currency} {bookingData.pricing.taxAmount.toFixed(2)}
                                            </span>
                                        </div>
                                    )}

                                    <Separator />

                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total Amount</span>
                                        <span className="text-primary">
                                            {bookingData.currency} {bookingData.pricing?.total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <Separator />

                                {/* Booking Summary */}
                                <div className="space-y-2 text-xs text-muted-foreground">
                                    <div className="flex justify-between">
                                        <span>Movie:</span>
                                        <span className="text-foreground font-medium text-right max-w-45 truncate">
                                            {bookingData.movieTitle}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Hall:</span>
                                        <span className="text-foreground font-medium">
                                            {bookingData.hallName}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Seats:</span>
                                        <span className="text-foreground font-medium">
                                            {bookingData.selectedSeats.join(', ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>User:</span>
                                        <span className="text-foreground font-medium">
                                            {userName}
                                        </span>
                                    </div>
                                </div>

                                <Separator />

                                {/* Action Buttons */}
                                <div className="space-y-3">
                                    <Button
                                        className="w-full"
                                        size="lg"
                                        onClick={handleConfirmBooking}
                                    >
                                        Proceed to Checkout
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => router.push(`/movies/seatbooking/${movieId}`)}
                                    >
                                        Change Seats
                                    </Button>
                                </div>

                                <div className="text-xs text-center text-muted-foreground">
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

