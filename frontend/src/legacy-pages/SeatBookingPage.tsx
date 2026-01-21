'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Users, Wifi, WifiOff } from 'lucide-react';
import MovieInfoCard from '@/components/seatbooking-components/MovieInfoCard';
import DateTimeSelector from '@/components/seatbooking-components/DateTimeSelector';
import MovieSeatSelection from '@/components/seatbooking-components/MovieSeatSelection';
import BookingSummary from '@/components/seatbooking-components/BookingSummary';
import { useSocketSeats } from '@/hooks/useSocketSeats';

const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || 'http://localhost:4004';
const HALL_BASE = process.env.NEXT_PUBLIC_CINEMAHALL_SERVICE_URL || 'http://localhost:4003';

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

export default function SeatBookingPage() {
    const params = useParams();
    const router = useRouter();
    const movieId = params.id as string;

    const [movie, setMovie] = useState<Movie | null>(null);
    const [hall, setHall] = useState<Hall | null>(null);
    const [selectedSeats, setSelectedSeats] = useState<Set<string>>(new Set());
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [isSeatModalOpen, setIsSeatModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Use Socket.IO for real-time seat updates
    const {
        bookedSeats: socketBookedSeats,
        isConnected: socketConnected,
        error: socketError
    } = useSocketSeats({
        movieId,
        cinemaHall: hall?.hallName || '',
        showDate: selectedDate,
        showTime: selectedTimeSlot,
        enabled: !!(movie && hall && selectedDate && selectedTimeSlot)
    });

    // Convert booked seats array to Set for easier checking
    const reservedSeats = new Set(socketBookedSeats);

    // Fetch movie details
    useEffect(() => {
        async function loadMovie() {
            try {
                const res = await axios.get(`${MOVIES_BASE}/api/v1/movies/${movieId}`);
                const movieData = res.data?.data || res.data;
                setMovie(movieData);

                if (movieData.showingTimes && Array.isArray(movieData.showingTimes)) {
                    const dates = [...new Set(
                        movieData.showingTimes
                            .filter((st: ShowingTime) => st.isAvailable !== false)
                            .map((st: ShowingTime) => st.date)
                    )].sort() as string[];
                    setAvailableDates(dates);

                    if (dates.length > 0) {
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

    // Fetch hall details
    useEffect(() => {
        async function loadHall() {
            if (!movie?.hallcode) return;

            try {
                setLoading(true);
                setError('');

                const res = await axios.get(`${HALL_BASE}/api/halls`, {
                    params: { page: 1, limit: 100 }
                });

                const hallsData = res.data?.items || res.data?.data || res.data;

                if (!Array.isArray(hallsData)) {
                    throw new Error('Invalid response format from Hall Management Service');
                }

                const matchedHall = hallsData.find((h: Hall) => {
                    return h.hallName?.toLowerCase() === movie.hallcode?.toLowerCase() ||
                           h.hallId === movie.hallcode ||
                           h.hallNumber?.toString() === movie.hallcode;
                });

                if (matchedHall) {
                    if (!matchedHall.seatLayout || !matchedHall.seatLayout.seats || matchedHall.seatLayout.seats.length === 0) {
                        throw new Error(`Hall "${movie.hallcode}" has no seat layout configured`);
                    }

                    if (!matchedHall.isAvailable || matchedHall.operationalStatus !== 'OPERATIONAL') {
                        setError(`Hall "${movie.hallcode}" is currently unavailable for booking`);
                    }

                    setHall(matchedHall);
                } else {
                    setError(`Hall "${movie.hallcode}" not found. Please contact support.`);
                }
            } catch (e) {
                console.error('Failed to load hall:', e);
                setError(e instanceof Error ? e.message : 'Failed to load hall information');
            } finally {
                setLoading(false);
            }
        }

        loadHall();
    }, [movie]);

    // Reset seats when date/time changes
    useEffect(() => {
        setSelectedSeats(new Set());
    }, [selectedDate, selectedTimeSlot]);


    const toggleSeat = (seatLabel: string, status?: SeatStatus) => {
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

        if (movie?.pricing) {
            const convenienceFee = movie.pricing.convenienceFee || 0;
            const tax = movie.pricing.tax || 0;
            total += convenienceFee * selectedSeats.size;
            total += (total * tax) / 100;
        }

        return total;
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
                ttlSeconds: 300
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
            const msg = axios.isAxiosError(e)
                ? (e.response?.data?.message as string) || e.message
                : e instanceof Error ? e.message : "Failed to hold seats";
            setError(msg);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent mx-auto"></div>
                    <div className="text-lg text-gray-300">Loading cinema details...</div>
                </div>
            </div>
        );
    }

    if (error && !movie) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Button
                        variant="outline"
                        onClick={() => router.push(`/movies`)}
                        className="bg-transparent border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Movies
                    </Button>
                    <Alert variant="destructive" className="bg-red-950/30 border-red-900 text-red-400">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    if (!movie || !hall) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
                <div className="max-w-4xl mx-auto">
                    <Alert className="bg-gray-900 border-gray-800 text-gray-300">
                        <AlertDescription>Movie or hall information not available</AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    const currency = movie.pricing?.currency || 'LKR';

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <Button
                        variant="outline"
                        onClick={() => router.push(`/movies/${movieId}`)}
                        className="gap-2 bg-transparent border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black font-semibold"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Movie Details
                    </Button>

                    {/* Socket Connection Status */}
                    {selectedDate && selectedTimeSlot && (
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                            socketConnected 
                                ? 'bg-green-900/40 text-green-400 border border-green-700' 
                                : 'bg-red-900/40 text-red-400 border border-red-700'
                        }`}>
                            {socketConnected ? (
                                <>
                                    <Wifi className="w-3.5 h-3.5" />
                                    Live Updates Active
                                </>
                            ) : (
                                <>
                                    <WifiOff className="w-3.5 h-3.5" />
                                    Connecting...
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Socket Error Alert */}
                {socketError && (
                    <Alert variant="destructive" className="bg-red-950/30 border-red-900 text-red-400">
                        <AlertDescription>
                            Real-time updates error: {socketError}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Movie Info */}
                <MovieInfoCard
                    title={movie.title}
                    language={movie.language}
                    duration={movie.duration}
                    genre={movie.genre}
                    hallName={hall.hallName}
                    screenType={hall.screenType}
                    audioSystem={hall.audioSystem}
                    hallNumber={hall.hallNumber}
                />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Side - Date & Time Selector */}
                    <div className="space-y-6">
                        <DateTimeSelector
                            availableDates={availableDates}
                            selectedDate={selectedDate}
                            selectedTimeSlot={selectedTimeSlot}
                            showingTimes={movie.showingTimes}
                            onDateSelect={(date) => {
                                setSelectedDate(date);
                                setSelectedTimeSlot('');
                            }}
                            onTimeSelect={setSelectedTimeSlot}
                        />
                    </div>

                    {/* Right Side - Seat Selection + Booking Summary */}
                    <div className="space-y-6">
                        {/* Seat Selection Trigger */}
                        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
                            <div className="text-center space-y-4">
                                <div className="space-y-2">
                                    <Users className="w-12 h-12 text-yellow-500 mx-auto" />
                                    <h3 className="text-xl font-bold text-white">Select Your Seats</h3>
                                    <p className="text-sm text-gray-400">
                                        {selectedDate && selectedTimeSlot
                                            ? `Choose your preferred seats from ${hall.capacity} available`
                                            : 'Please select a date and time slot first'
                                        }
                                    </p>
                                </div>

                                {selectedSeats.size > 0 && (
                                    <Alert className="bg-yellow-500/10 border-yellow-500/30 text-yellow-400">
                                        <AlertDescription className="text-sm font-medium">
                                            {selectedSeats.size} seat{selectedSeats.size !== 1 ? 's' : ''} selected
                                        </AlertDescription>
                                    </Alert>
                                )}

                                <Button
                                    size="lg"
                                    className="w-full h-12 text-base font-semibold bg-yellow-500 hover:bg-yellow-600 text-black shadow-md transition-all duration-200"
                                    onClick={() => setIsSeatModalOpen(true)}
                                    disabled={!selectedDate || !selectedTimeSlot}
                                >
                                    <Users className="w-5 h-5 mr-2" />
                                    {selectedSeats.size > 0 ? `View & Modify Seats (${selectedSeats.size})` : 'Choose Seats'}
                                </Button>

                                {(!selectedDate || !selectedTimeSlot) && (
                                    <p className="text-xs text-gray-500">
                                        Select a date and time slot to enable seat selection
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Booking Summary */}
                        <BookingSummary
                            movieTitle={movie.title}
                            hallName={hall.hallName}
                            selectedDate={selectedDate}
                            selectedTimeSlot={selectedTimeSlot}
                            selectedSeats={selectedSeats}
                            seats={hall.seatLayout.seats}
                            currency={currency}
                            getSeatPrice={getSeatPrice}
                            calculateTotal={calculateTotal}
                            convenienceFee={movie.pricing?.convenienceFee}
                            tax={movie.pricing?.tax}
                            error={error}
                            onProceedToPayment={handleProceedToPayment}
                        />
                    </div>
                </div>
            </div>

            {/* Seat Selection Modal */}
            <MovieSeatSelection
                isOpen={isSeatModalOpen}
                onClose={() => setIsSeatModalOpen(false)}
                seatLayout={hall.seatLayout}
                selectedSeats={selectedSeats}
                reservedSeats={reservedSeats}
                onSeatToggle={toggleSeat}
                getSeatPrice={getSeatPrice}
                currency={currency}
                capacity={hall.capacity}
                hallName={hall.hallName}
            />
        </div>
    );
}
