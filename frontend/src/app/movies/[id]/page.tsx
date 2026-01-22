"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ReviewRatingSection } from "@/components/review-rating/ReviewRatingSection";
import { Clock, ArrowLeft, Star, Film, Calendar, Clapperboard, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
            <div className="min-h-screen bg-background text-primary flex items-center justify-center font-sans">
                <div className="flex flex-col items-center gap-4 animate-pulse">
                    <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
                    <div className="text-lg font-medium text-slate-500">Loading movie details...</div>
                </div>
            </div>
        );
    }

    if (error || !movie) {
        return (
            <div className="min-h-screen bg-background p-6 font-sans flex items-center justify-center">
                <div className="mx-auto max-w-xl w-full space-y-6 text-center">
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-border">
                        <div className="w-16 h-16 bg-red-50 text-destructive rounded-full flex items-center justify-center mx-auto mb-4">
                            <Film className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Movie Not Found</h2>
                        <p className="text-slate-500 mb-6">
                            {error ? `Error: ${error}` : "We couldn't find the movie you're looking for."}
                        </p>
                        <Button
                            onClick={() => router.push("/movies")}
                            className="bg-primary hover:bg-slate-800 text-white font-bold rounded-xl px-8 h-12"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Movies
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const currency = movie.pricing?.currency || "LKR";
    const imageUrl = getMovieImage(movie);

    return (
        <div className="min-h-screen bg-background font-sans pb-12">
            {/* Hero Background Blur */}
            <div className="w-full h-[400px] absolute top-0 left-0 overflow-hidden -z-10 opacity-20">
                <Image
                    src={imageUrl}
                    alt="Background"
                    fill
                    className="object-cover blur-3xl scale-110"
                    unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/95 to-background"></div>
            </div>

            <div className="mx-auto max-w-7xl px-6 py-8">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.push("/movies")}
                    className="text-slate-600 hover:text-primary hover:bg-slate-100 mb-8 pl-0 -ml-4"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Movies
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                    {/* Left Column: Poster */}
                    <div className="lg:col-span-4 xl:col-span-3">
                        <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-slate-100 border border-border aspect-[2/3] sticky top-8">
                            <Image
                                src={imageUrl}
                                alt={movie.title}
                                fill
                                className="object-cover"
                                unoptimized
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = "/placeholder-movie.jpg";
                                }}
                            />
                            {/* Status Badge */}
                            {movie.status && (
                                <div className="absolute top-4 left-4">
                                    <Badge className={`
                                        h-7 px-3 text-xs font-bold shadow-sm border-0
                                        ${movie.status === 'now-showing' ? 'bg-green-600 hover:bg-green-700' :
                                            movie.status === 'upcoming' ? 'bg-blue-600 hover:bg-blue-700' :
                                                'bg-slate-600 hover:bg-slate-700'}
                                    `}>
                                        {movie.status.toUpperCase().replace('-', ' ')}
                                    </Badge>
                                </div>
                            )}

                            {/* Hall Badge */}
                            {movie.hallcode && (
                                <div className="absolute top-4 right-4">
                                    <Badge variant="secondary" className="h-7 bg-white/90 backdrop-blur-md text-slate-900 font-bold shadow-sm">
                                        {movie.hallcode}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Details */}
                    <div className="lg:col-span-8 xl:col-span-9 space-y-8">
                        
                        {/* Title Section */}
                        <div className="space-y-4">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-none">
                                {movie.title}
                            </h1>
                            
                            <div className="flex flex-wrap items-center gap-3">
                                {movie.genre.map((g) => (
                                    <Badge key={g} variant="outline" className="border-slate-300 text-slate-600 bg-white px-3 py-1 text-sm font-semibold uppercase tracking-wide">
                                        {g}
                                    </Badge>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-6 text-slate-600 font-medium pt-2">
                                <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg">
                                    <Clock className="w-4 h-4 text-slate-500" />
                                    <span>{movie.duration} min</span>
                                </div>
                                <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg">
                                    <span className="text-slate-500 font-normal">Language:</span>
                                    <span>{movie.language}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg">
                                    <Calendar className="w-4 h-4 text-slate-500" />
                                    <span>{new Date(movie.releaseDate).toLocaleDateString()}</span>
                                </div>
                                {typeof movie.rating === "number" && (
                                    <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-100">
                                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                                        <span className="text-yellow-700 font-bold">{movie.rating}/10</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Synopsis */}
                        {movie.description && (
                            <div className="prose max-w-none text-slate-600 leading-relaxed text-lg">
                                <p>{movie.description}</p>
                            </div>
                        )}

                        {/* Cast & Crew Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            {movie.director && (
                                <div className="bg-white p-5 rounded-2xl border border-border shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 text-slate-500 text-sm font-bold uppercase tracking-wider">
                                        <Clapperboard className="w-4 h-4" /> Director
                                    </div>
                                    <p className="font-semibold text-slate-900 text-lg">{movie.director}</p>
                                </div>
                            )}
                            
                            {movie.cast && movie.cast.length > 0 && (
                                <div className="bg-white p-5 rounded-2xl border border-border shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 text-slate-500 text-sm font-bold uppercase tracking-wider">
                                        <Users className="w-4 h-4" /> Cast
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {movie.cast.map((actor, idx) => (
                                            <span key={idx} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-sm font-medium">
                                                {actor}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                       {/* Booking Section */}
                        <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-xl p-8 overflow-hidden relative">
                            {/* Decorative background circle */}
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50"></div>

                            <div className="relative z-10 flex flex-col gap-8">
                                {/* Header */}
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                    <div className="p-2 bg-yellow-50 rounded-xl">
                                        <Film className="w-6 h-6 text-yellow-600" />
                                    </div>
                                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                        Ticket Pricing
                                    </h3>
                                </div>
                                
                                {/* Pricing List - Grid Layout */}
                                {movie.pricing?.basePricing && movie.pricing.basePricing.length > 0 ? (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {movie.pricing.basePricing.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between bg-slate-50 px-5 py-4 rounded-2xl border border-slate-100 hover:border-yellow-200 transition-colors group">
                                                    <span className="font-bold text-slate-500 uppercase text-xs tracking-widest group-hover:text-slate-700 transition-colors">{item.category}</span>
                                                    <span className="text-xl font-black text-slate-900">
                                                        {formatCurrency(item.price, currency)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        
                                        {(movie.pricing.convenienceFee || movie.pricing.tax) && (
                                            <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-400 px-2">
                                                {movie.pricing.convenienceFee && (
                                                    <span>+ Convenience Fee: <span className="text-slate-600">{formatCurrency(movie.pricing.convenienceFee, currency)}</span></span>
                                                )}
                                                {movie.pricing.tax && (
                                                    <span>+ Tax: <span className="text-slate-600">{movie.pricing.tax}%</span></span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-slate-400 italic">Pricing information coming soon.</p>
                                )}

                                {/* Action Button Area - Moved to Bottom */}
                                <div className="mt-2 pt-2">
                                    <Button
                                        size="lg"
                                        className="w-full h-16 text-lg font-black uppercase tracking-wide bg-yellow-300 hover:bg-yellow-400 text-slate-900 shadow-lg shadow-yellow-500/25 rounded-2xl transition-all hover:scale-[1.01] active:scale-[0.98]"
                                        onClick={() => router.push(`/movies/seatbooking/${movie._id || movie.id}`)}
                                        disabled={movie.status === 'ended'}
                                    >
                                        {movie.status === 'ended' ? 'Booking Closed' : 'Book Tickets Now'}
                                    </Button>
                                    
                                    {movie.status === 'ended' && (
                                        <div className="mt-4 flex justify-center">
                                            <span className="text-sm text-red-600 font-bold bg-red-50 px-4 py-2 rounded-full border border-red-100">
                                                Screening Has Ended
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Reviews Section */}
                        <div className="bg-white rounded-3xl p-8 border border-border shadow-sm">
                            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                                Audience Reviews
                            </h3>
                            <ReviewRatingSection
                                movieId={movie._id || movie.id || movieId}
                                currentUserId={currentUserId}
                            />
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default SingleMoviePage;