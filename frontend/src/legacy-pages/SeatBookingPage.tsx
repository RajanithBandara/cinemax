'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || 'http://localhost:4004';
const HALL_BASE = process.env.NEXT_PUBLIC_CINEMAHALL_SERVICE_URL || 'http://localhost:4003';
// const BOOKING_BASE = process.env.NEXT_PUBLIC_BOOKING_SERVICE_URL || 'http://localhost:4005'; // Reserved for future booking API integration

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';
type SeatStatus = 'available' | 'reserved' | 'booked' | 'blocked';

type Seat = {
    row: number;
    col: number;
    label: string;
    category: SeatCategory;
    isAccessible: boolean;
    status?: SeatStatus;
};

type SeatLayout = {
    rows: number;
    cols: number;
    seats: Seat[];
};

type Hall = {
    _id: string;
    hallId: string;
    hallNumber: number;
    hallName: string;
    screenType: string;
    audioSystem: string;
    capacity: number;
    seatLayout: SeatLayout;
    isAvailable: boolean;
    operationalStatus: string;
};

type ShowingTime = {
    _id?: string;
    date: string;
    time: string;
    hallId?: string;
    isAvailable?: boolean;
};

type Movie = {
    _id: string;
    title: string;
    hallcode: string;
    duration: number;
    language: string;
    genre: string[];
    showingTimes?: ShowingTime[];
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

function SeatBookingPage() {
    const params = useParams();
    const router = useRouter();
    const movieId = params.id as string;

    const [movie, setMovie] = useState<Movie | null>(null);
    const [hall, setHall] = useState<Hall | null>(null);
    const [selectedSeats, setSelectedSeats] = useState<Set<string>>(new Set());
    const [reservedSeats, setReservedSeats] = useState<Set<string>>(new Set());
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch movie details
    useEffect(() => {
        async function loadMovie() {
            try {
                const res = await axios.get(`${MOVIES_BASE}/api/v1/movies/${movieId}`);
                const movieData = res.data?.data || res.data;
                setMovie(movieData);

                // Extract available dates from showing times
                if (movieData.showingTimes && Array.isArray(movieData.showingTimes)) {
                    const dates = [...new Set(
                        movieData.showingTimes
                            .filter((st: ShowingTime) => st.isAvailable !== false)
                            .map((st: ShowingTime) => st.date)
                    )].sort() as string[];
                    setAvailableDates(dates);

                    // Auto-select first available date if exists
                    if (dates.length > 0 && !selectedDate) {
                        setSelectedDate(dates[0] as string);
                    }
                }
            } catch (e) {
                console.error('Failed to load movie:', e);
                setError('Failed to load movie details');
            }
        }
        if (movieId) loadMovie();
    }, [movieId]);

    // Fetch hall details based on movie's hallcode
    useEffect(() => {
        async function loadHall() {
            if (!movie?.hallcode) return;

            try {
                setLoading(true);
                setError('');

                // Fetch all halls from Hall Management Service
                const res = await axios.get(`${HALL_BASE}/api/halls`, {
                    params: {
                        page: 1,
                        limit: 100 // Get enough halls to search through
                    }
                });

                const hallsData = res.data?.items || res.data?.data || res.data;

                if (!Array.isArray(hallsData)) {
                    throw new Error('Invalid response format from Hall Management Service');
                }

                const matchedHall = hallsData.find((h: Hall) => {
                    const hallNameMatch = h.hallName?.toLowerCase() === movie.hallcode?.toLowerCase();
                    const hallIdMatch = h.hallId === movie.hallcode;
                    const hallNumberMatch = h.hallNumber?.toString() === movie.hallcode;

                    return hallNameMatch || hallIdMatch || hallNumberMatch;
                });

                if (matchedHall) {
                    // Verify hall has seat layout
                    if (!matchedHall.seatLayout || !matchedHall.seatLayout.seats || matchedHall.seatLayout.seats.length === 0) {
                        throw new Error(`Hall "${movie.hallcode}" has no seat layout configured`);
                    }

                    // Check if hall is available for booking
                    if (!matchedHall.isAvailable || matchedHall.operationalStatus !== 'OPERATIONAL') {
                        setError(`Hall "${movie.hallcode}" is currently unavailable for booking`);
                    }

                    setHall(matchedHall);
                    console.log(`Successfully loaded hall: ${matchedHall.hallName} with ${matchedHall.capacity} seats`);
                } else {
                    setError(`Hall "${movie.hallcode}" not found. Please contact support.`);
                }
            } catch (e) {
                console.error('Failed to load hall:', e);
                const errorMessage = e instanceof Error ? e.message : 'Failed to load hall information';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        }

        loadHall();
    }, [movie]);

    // Get available time slots for the selected date
    const getTimeSlots = (): string[] => {
        if (!movie?.showingTimes || !selectedDate) return [];

        return movie.showingTimes
            .filter(st => st.date === selectedDate && st.isAvailable !== false)
            .map(st => st.time)
            .sort();
    };

    // Reset selected seats when date or time slot changes
    useEffect(() => {
        setSelectedSeats(new Set());
        setReservedSeats(new Set());
    }, [selectedDate, selectedTimeSlot]);

    const loadReservedSeats = useCallback(async () => {
        if (!movie || !hall || !selectedDate || !selectedTimeSlot) return;

        try {
            const res = await axios.get("/api/seat-hold", {
                params: {
                    showKey: `${movieId}-${selectedDate}-${selectedTimeSlot}`,
                    hallKey: hall.hallName
                }
            });

            const seats: string[] = res.data?.reservedSeats || [];
            setReservedSeats(new Set(seats));
        } catch (err) {
            console.error("Error loading reserved seats:", err);
            // Don't clear reserved seats on error to be safe
        }
    }, [movie, hall, movieId, selectedDate, selectedTimeSlot]);

    useEffect(() => {
        if (!movie || !hall) return;
        loadReservedSeats();

        // Poll every 2 seconds to keep reserved seats updated
        const t = setInterval(loadReservedSeats, 2000);
        return () => clearInterval(t);
    }, [movie, hall, loadReservedSeats]);

    const toggleSeat = (seatLabel: string, status?: SeatStatus) => {
        // Don't allow selection of unavailable or reserved seats
        if (status && status !== 'available') return;
        if (reservedSeats.has(seatLabel)) return;

        setSelectedSeats(prev => {
            const newSet = new Set(prev);
            if (newSet.has(seatLabel)) {
                newSet.delete(seatLabel);
            } else {
                newSet.add(seatLabel);
            }
            return newSet;
        });
    };

    const getSeatPrice = (category: SeatCategory): number => {
        if (!movie?.pricing?.basePricing) return 0;
        const pricing = movie.pricing.basePricing.find(p => p.category === category);
        return pricing?.price || 0;
    };

    const calculateTotal = (): number => {
        if (!hall) return 0;

        let total = 0;
        selectedSeats.forEach(seatLabel => {
            const seat = hall.seatLayout.seats.find(s => s.label === seatLabel);
            if (seat) {
                total += getSeatPrice(seat.category);
            }
        });

        // Add convenience fee and tax
        if (movie?.pricing) {
            const convenienceFee = movie.pricing.convenienceFee || 0;
            const tax = movie.pricing.tax || 0;
            total += convenienceFee * selectedSeats.size;
            total += (total * tax) / 100;
        }

        return total;
    };

    const getSeatClassName = (seat: Seat, isSelected: boolean, isReserved: boolean): string => {
        const baseClass = 'w-8 h-8 text-xs font-medium rounded cursor-pointer transition-all flex items-center justify-center';

        if (seat.status === 'booked' || seat.status === 'blocked') {
            return `${baseClass} bg-gray-400 text-gray-600 cursor-not-allowed`;
        }
        if (seat.status === 'reserved' || isReserved) {
            return `${baseClass} bg-yellow-400 text-yellow-900 cursor-not-allowed`;
        }
        if (isSelected) {
            return `${baseClass} bg-green-500 text-white border-2 border-green-600`;
        }

        // Category-based colors for available seats
        switch (seat.category) {
            case 'VIP':
                return `${baseClass} bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-300`;
            case 'PREMIUM':
                return `${baseClass} bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-300`;
            case 'ACCESSIBLE':
                return `${baseClass} bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-300`;
            default: // REGULAR
                return `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300`;
        }
    };

    const handleProceedToPayment = async () => {
        if (!selectedDate) {
            setError("Please select a date");
            return;
        }
        if (!selectedTimeSlot) {
            setError("Please select a time slot");
            return;
        }
        if (selectedSeats.size === 0) {
            setError("Please select at least one seat");
            return;
        }
        if (!movie || !hall) return;

        try {
            setError("");

            const payload = {
                showKey: `${movieId}-${selectedDate}-${selectedTimeSlot}`,
                hallKey: hall.hallName,
                seats: Array.from(selectedSeats),
                ttlSeconds: 300 // 5 minutes hold time
            };

            const res = await axios.post("/api/seat-hold", payload);
            const { holdId, expiresAt } = res.data;

            const bookingData = {
                movieId,
                movieTitle: movie.title,
                hallName: hall.hallName,
                showDate: selectedDate,
                showTime: selectedTimeSlot,
                selectedSeats: Array.from(selectedSeats),
                totalAmount: calculateTotal(),
                currency: movie?.pricing?.currency || "LKR",
                holdId,
                expiresAt
            };

            localStorage.setItem("pendingBooking", JSON.stringify(bookingData));
            router.push(`/movies/seatbooking/checkout/${movieId}`);
        } catch (e) {
            const msg =
                axios.isAxiosError(e)
                    ? (e.response?.data?.message as string) || e.message
                    : e instanceof Error
                        ? e.message
                        : "Failed to hold seats";
            setError(msg);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-lg">Loading seat information...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Button variant="outline" onClick={() => router.push(`/movies/${movieId}`)}>
                        ← Back to Movie
                    </Button>
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    if (!movie || !hall) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-4xl mx-auto">
                    <Alert>
                        <AlertDescription>Movie or hall information not available</AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    // Create a grid representation
    const createSeatGrid = () => {
        const grid: (Seat | null)[][] = Array(hall.seatLayout.rows)
            .fill(null)
            .map(() => Array(hall.seatLayout.cols).fill(null));

        hall.seatLayout.seats.forEach(seat => {
            if (seat.row > 0 && seat.col > 0 && seat.row <= hall.seatLayout.rows && seat.col <= hall.seatLayout.cols) {
                grid[seat.row - 1][seat.col - 1] = seat;
            }
        });

        return grid;
    };

    const seatGrid = createSeatGrid();
    const currency = movie.pricing?.currency || 'LKR';

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-6xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button variant="outline" onClick={() => router.push(`/movies/${movieId}`)}>
                        ← Back to Movie
                    </Button>
                    <Badge variant="outline" className="text-sm">
                        {hall.hallName} • {hall.screenType}
                    </Badge>
                </div>

                {/* Movie Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl">{movie.title}</CardTitle>
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                            <span>{movie.language}</span>
                            <span>•</span>
                            <span>{movie.duration} min</span>
                            <span>•</span>
                            <span>{movie.genre.join(', ')}</span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2">
                            <Badge variant="secondary">Hall: {hall.hallName}</Badge>
                            <Badge variant="secondary">Screen: {hall.screenType}</Badge>
                            <Badge variant="secondary">Audio: {hall.audioSystem}</Badge>
                            <Badge variant="secondary">Hall #{hall.hallNumber}</Badge>
                        </div>
                    </CardHeader>
                </Card>

                {/* Date and Time Selection */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Select Date & Time</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Date Selection */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Date</label>
                            {availableDates.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {availableDates.map((date) => {
                                        const dateObj = new Date(date);
                                        const isSelected = selectedDate === date;
                                        const isPast = dateObj < new Date(new Date().setHours(0, 0, 0, 0));

                                        return (
                                            <Button
                                                key={date}
                                                variant={isSelected ? "default" : "outline"}
                                                size="sm"
                                                disabled={isPast}
                                                onClick={() => {
                                                    setSelectedDate(date);
                                                    setSelectedTimeSlot(''); // Reset time slot when date changes
                                                }}
                                                className={isPast ? "opacity-50 cursor-not-allowed" : ""}
                                            >
                                                <div className="flex flex-col items-center">
                                                    <span className="text-xs font-normal">
                                                        {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                                                    </span>
                                                    <span className="font-semibold">
                                                        {dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                            </Button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <Alert>
                                    <AlertDescription>No showing dates available for this movie</AlertDescription>
                                </Alert>
                            )}
                        </div>

                        {/* Time Slot Selection */}
                        {selectedDate && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Select Time</label>
                                {getTimeSlots().length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {getTimeSlots().map((time) => {
                                            const isSelected = selectedTimeSlot === time;
                                            return (
                                                <Button
                                                    key={time}
                                                    variant={isSelected ? "default" : "outline"}
                                                    size="sm"
                                                    onClick={() => setSelectedTimeSlot(time)}
                                                >
                                                    {time}
                                                </Button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <Alert>
                                        <AlertDescription>No time slots available for selected date</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        )}

                        {selectedDate && selectedTimeSlot && (
                            <div className="pt-2">
                                <Badge variant="default" className="text-sm">
                                    Selected: {new Date(selectedDate).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })} at {selectedTimeSlot}
                                </Badge>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Seat Selection */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Seat Map */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Select Your Seats</CardTitle>
                                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                                    <span>Hall Capacity: {hall.capacity} seats</span>
                                    <span>•</span>
                                    <span>Layout: {hall.seatLayout.rows} rows × {hall.seatLayout.cols} columns</span>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {!selectedDate || !selectedTimeSlot ? (
                                    <Alert>
                                        <AlertDescription>
                                            Please select a date and time slot above to view available seats
                                        </AlertDescription>
                                    </Alert>
                                ) : (
                                    <>
                                        {/* Screen */}
                                        <div className="w-full bg-linear-to-b from-gray-700 to-gray-600 text-white text-center py-2 rounded-lg text-sm font-medium">
                                            SCREEN
                                        </div>

                                        {/* Seat Grid */}
                                        <div className="overflow-x-auto">
                                            <div className="inline-block min-w-full">
                                                {seatGrid.map((row, rowIndex) => (
                                                    <div key={rowIndex} className="flex gap-1 mb-1 justify-center">
                                                        {/* Row Label */}
                                                        <div className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-muted-foreground">
                                                            {String.fromCharCode(65 + rowIndex)}
                                                        </div>

                                                {row.map((seat, colIndex) => (
                                                    <div key={colIndex}>
                                                        {seat ? (
                                                            <button
                                                                onClick={() => toggleSeat(seat.label, seat.status)}
                                                                className={getSeatClassName(
                                                                    seat,
                                                                    selectedSeats.has(seat.label),
                                                                    reservedSeats.has(seat.label)
                                                                )}
                                                                disabled={
                                                                    (seat.status !== 'available' && seat.status !== undefined) ||
                                                                    reservedSeats.has(seat.label)
                                                                }
                                                                title={`${seat.label} - ${seat.category} - ${currency} ${getSeatPrice(seat.category)}${reservedSeats.has(seat.label) ? ' (Reserved by another user)' : ''}`}
                                                            >
                                                                {seat.col}
                                                            </button>
                                                        ) : (
                                                            <div className="w-8 h-8" /> // Empty space
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Legend */}
                                <Separator />
                                <div className="flex flex-wrap gap-4 text-xs">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-gray-100 border border-gray-300 rounded"></div>
                                        <span>Regular ({currency} {getSeatPrice('REGULAR')})</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-blue-100 border border-blue-300 rounded"></div>
                                        <span>Premium ({currency} {getSeatPrice('PREMIUM')})</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-purple-100 border border-purple-300 rounded"></div>
                                        <span>VIP ({currency} {getSeatPrice('VIP')})</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-green-500 rounded"></div>
                                        <span>Selected</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-yellow-400 rounded"></div>
                                        <span>Reserved (by others)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-gray-400 rounded"></div>
                                        <span>Unavailable</span>
                                    </div>
                                </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Booking Summary */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-6">
                            <CardHeader>
                                <CardTitle>Booking Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Selected Seats */}
                                <div>
                                    <h4 className="text-sm font-semibold mb-2">Selected Seats</h4>
                                    {selectedSeats.size === 0 ? (
                                        <p className="text-sm text-muted-foreground">No seats selected</p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {Array.from(selectedSeats).map(seatLabel => {
                                                const seat = hall.seatLayout.seats.find(s => s.label === seatLabel);
                                                return (
                                                    <Badge key={seatLabel} variant="secondary">
                                                        {seatLabel}
                                                        {seat && ` (${seat.category})`}
                                                    </Badge>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                {/* Price Breakdown */}
                                {selectedSeats.size > 0 && (
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Seats ({selectedSeats.size})</span>
                                            <span>{currency} {(calculateTotal() / (1 + (movie.pricing?.tax || 0) / 100) - (movie.pricing?.convenienceFee || 0) * selectedSeats.size).toFixed(2)}</span>
                                        </div>
                                        {movie.pricing?.convenienceFee && movie.pricing.convenienceFee > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Convenience Fee</span>
                                                <span>{currency} {(movie.pricing.convenienceFee * selectedSeats.size).toFixed(2)}</span>
                                            </div>
                                        )}
                                        {movie.pricing?.tax && movie.pricing.tax > 0 && (
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Tax ({movie.pricing.tax}%)</span>
                                                <span>{currency} {((calculateTotal() - (movie.pricing.convenienceFee || 0) * selectedSeats.size) * movie.pricing.tax / 100).toFixed(2)}</span>
                                            </div>
                                        )}
                                        <Separator />
                                        <div className="flex justify-between font-bold text-base">
                                            <span>Total</span>
                                            <span>{currency} {calculateTotal().toFixed(2)}</span>
                                        </div>
                                    </div>
                                )}

                                <Button
                                    className="w-full"
                                    size="lg"
                                    onClick={handleProceedToPayment}
                                    disabled={selectedSeats.size === 0}
                                >
                                    Proceed to Payment
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SeatBookingPage;