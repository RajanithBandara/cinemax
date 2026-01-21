'use client';

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ReviewRatingSection } from "@/components/review-rating/ReviewRatingSection";
import { Clock, ArrowLeft, Star } from "lucide-react";

const MOVIES_BASE =
    process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";
const MOVIES_PATH = "/api/v1/movies";

type MovieStatus = "upcoming" | "now-showing" | "ended";

type SeatCategoryPricing = {
    category: string;
    price: number;
};

type TimeSlotPricing = {
    slotType: string;
    multiplier: number;
};

type HallOverride = {
    hallId: string;
    categoryPricing: SeatCategoryPricing[];
};

type Pricing = {
    currency?: string;
    basePricing?: SeatCategoryPricing[];
    timeSlotPricing?: TimeSlotPricing[];
    hallOverrides?: HallOverride[];
    convenienceFee?: number;
    tax?: number;
};

type MovieImage = {
    _id?: string;
    url: string;
    key?: string;
    type: "poster" | "banner" | "thumbnail" | "gallery";
    isPrimary?: boolean;
    altText?: string;
};

type Movie = {
    id?: string;
    _id?: string;
    title: string;
    duration: number;
    genre: string[];
    language: string;
    releaseDate: string;
    rating?: number;
    status?: MovieStatus;
    description?: string;
    director?: string;
    cast?: string[];
    hallcode?: string;
    pricing?: Pricing;
    isActive?: boolean;
    createdAt?: string;
    images?: MovieImage[];
    image?: string;
    poster?: string;
    posterUrl?: string;
};

function statusBadgeVariant(s?: MovieStatus): "default" | "secondary" | "outline" {
    if (s === "now-showing") return "default";
    if (s === "upcoming") return "secondary";
    return "outline";
}

function formatCurrency(amount: number, currency: string = "LKR"): string {
    return `${currency} ${amount.toFixed(2)}`;
}

function getMovieImage(movie: Movie): string {
    // Priority 1: Primary poster from images array (R2 bucket)
    if (movie.images && movie.images.length > 0) {
        const primaryPoster = movie.images.find(img => img.type === 'poster' && img.isPrimary);
        if (primaryPoster) return primaryPoster.url;

        // Priority 2: Any poster from images array
        const anyPoster = movie.images.find(img => img.type === 'poster');
        if (anyPoster) return anyPoster.url;

        // Priority 3: Primary banner
        const primaryBanner = movie.images.find(img => img.type === 'banner' && img.isPrimary);
        if (primaryBanner) return primaryBanner.url;

        // Priority 4: Any image
        if (movie.images[0]) return movie.images[0].url;
    }

    // Fallback to old fields
    return movie.image || movie.poster || movie.posterUrl || "/placeholder-movie.jpg";
}

function SingleMoviePage() {
    const router = useRouter();
    const params = useParams();
    const movieId = params.id as string;

    const [movie, setMovie] = useState<Movie | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentUserId, setCurrentUserId] = useState<string>("");

    // Get current user from localStorage
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                setCurrentUserId(user.userId || user.id || user._id || '');
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    useEffect(() => {
        async function loadMovie() {
            if (!movieId) return;

            setLoading(true);
            setError("");

            try {
                const res = await fetch(`${MOVIES_BASE}${MOVIES_PATH}/${movieId}`);
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
                }
                const json = await res.json();
                const data = json?.data || json;
                setMovie(data);
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : "Failed to load movie";
                setError(msg);
            } finally {
                setLoading(false);
            }
        }

        loadMovie();
    }, [movieId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
                <div className="text-lg animate-pulse">Loading movie details...</div>
            </div>
        );
    }

    if (error || !movie) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
                <div className="mx-auto max-w-4xl space-y-4">
                    <Button 
                        variant="outline" 
                        onClick={() => router.push("/movies")}
                        className="border-gray-700 text-white hover:bg-gray-800"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Movies
                    </Button>
                    <div className="rounded-lg border border-red-900 bg-red-950/30 p-6">
                        <p className="text-red-400">
                            {error ? `Error: ${error}` : "Movie not found."}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const currency = movie.pricing?.currency || "LKR";
    const imageUrl = getMovieImage(movie);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            <div className="mx-auto max-w-7xl px-6 py-8">
                {/* Back Button */}
                <Button 
                    variant="outline" 
                    onClick={() => router.push("/movies")}
                    className="border-gray-700 text-white hover:bg-gray-800 mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Movies
                </Button>

                {/* Movie Header with Poster */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Movie Poster */}
                    <div className="lg:col-span-1">
                        <div className="relative overflow-hidden rounded-lg aspect-[2/3] bg-gray-900 shadow-2xl">
                            <img
                                src={imageUrl}
                                alt={movie.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/placeholder-movie.jpg";
                                }}
                            />
                            {/* Format Badges */}
                            <div className="absolute top-4 left-4 flex flex-col gap-2">
                                {movie.hallcode && (
                                    <span className="bg-black/80 text-white text-xs font-bold px-3 py-1 rounded">
                                        {movie.hallcode}
                                    </span>
                                )}
                                {movie.status && (
                                    <span className={`text-xs font-bold px-3 py-1 rounded ${
                                        movie.status === 'now-showing' 
                                            ? 'bg-green-600 text-white' 
                                            : movie.status === 'upcoming'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-600 text-white'
                                    }`}>
                                        {movie.status.toUpperCase().replace('-', ' ')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Movie Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title and Rating */}
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold mb-3">{movie.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-gray-400">
                                {movie.genre.slice(0, 3).map((g) => (
                                    <span key={g} className="text-sm uppercase">
                                        {g}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-6 text-sm">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span>{movie.duration} min</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-gray-400">Language:</span>
                                <span className="font-semibold">{movie.language}</span>
                            </div>
                            {movie.rating && (
                                <div className="flex items-center gap-2 text-yellow-500 font-bold">
                                    <Star className="w-5 h-5 fill-yellow-500" />
                                    <span className="text-lg">{movie.rating}/10</span>
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        {movie.description && (
                            <div>
                                <h3 className="text-lg font-bold mb-2 text-yellow-500">Synopsis</h3>
                                <p className="text-gray-300 leading-relaxed">{movie.description}</p>
                            </div>
                        )}

                        {/* Director and Cast */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {movie.director && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">Director</h4>
                                    <p className="text-sm font-semibold">{movie.director}</p>
                                </div>
                            )}
                            {movie.cast && movie.cast.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Cast</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {movie.cast.slice(0, 5).map((actor, idx) => (
                                            <span key={idx} className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">
                                                {actor}
                                            </span>
                                        ))}
                                        {movie.cast.length > 5 && (
                                            <span className="text-xs text-gray-500">+{movie.cast.length - 5} more</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Pricing and Booking */}
                        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                            <h3 className="text-lg font-bold mb-4 text-yellow-500">Ticket Pricing</h3>
                            
                            {movie.pricing?.basePricing && movie.pricing.basePricing.length > 0 ? (
                                <div className="space-y-3 mb-6">
                                    {movie.pricing.basePricing.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-black/50 rounded-lg">
                                            <span className="text-sm font-bold text-gray-400 uppercase">{item.category}</span>
                                            <span className="text-lg font-bold text-yellow-500">
                                                {formatCurrency(item.price, currency)}
                                            </span>
                                        </div>
                                    ))}
                                    
                                    {(movie.pricing.convenienceFee || movie.pricing.tax) && (
                                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-2">
                                            {movie.pricing.convenienceFee && (
                                                <span>Convenience Fee: {formatCurrency(movie.pricing.convenienceFee, currency)}</span>
                                            )}
                                            {movie.pricing.tax && (
                                                <span>Tax: {movie.pricing.tax}%</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-400 mb-6">Pricing information not available</p>
                            )}

                            <Button
                                className="w-full h-14 text-base font-bold uppercase bg-yellow-500 hover:bg-yellow-600 text-black shadow-lg"
                                onClick={() => router.push(`/movies/seatbooking/${movie._id || movie.id}`)}
                                disabled={movie.status === 'ended'}
                            >
                                {movie.status === 'ended' ? 'Booking Closed' : 'Book Tickets Now'}
                            </Button>
                            {movie.status === 'ended' && (
                                <p className="text-xs text-red-400 text-center mt-3 font-semibold">
                                    This movie is no longer showing
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                    <ReviewRatingSection
                        movieId={movie._id || movie.id || movieId}
                        currentUserId={currentUserId}
                    />
                </div>

                {/* Footer Info */}
                <div className="mt-8 text-center text-xs text-gray-500">
                    <p>
                        Released: {new Date(movie.releaseDate).toLocaleDateString()}
                        {movie.createdAt && (
                            <> • Added: {new Date(movie.createdAt).toLocaleDateString()}</>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default SingleMoviePage;