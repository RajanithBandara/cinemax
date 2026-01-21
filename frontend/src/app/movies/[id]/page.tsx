'use client';

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ReviewRatingSection } from "@/components/review-rating/ReviewRatingSection";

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
};

function statusBadgeVariant(s?: MovieStatus): "default" | "secondary" | "outline" {
    if (s === "now-showing") return "default";
    if (s === "upcoming") return "secondary";
    return "outline";
}

function formatCurrency(amount: number, currency: string = "LKR"): string {
    return `${currency} ${amount.toFixed(2)}`;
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
                const res = await axios.get(`${MOVIES_BASE}${MOVIES_PATH}/${movieId}`);
                const data = res.data?.data || res.data;
                setMovie(data);
            } catch (e: unknown) {
                const msg = axios.isAxiosError(e)
                    ? e.response?.data?.message || e.message
                    : "Failed to load movie";
                setError(msg);
            } finally {
                setLoading(false);
            }
        }

        loadMovie();
    }, [movieId]);

    if (loading) {
        return (
            <div className="h-screen bg-background text-foreground flex items-center justify-center">
                <div className="text-lg animate-pulse">Loading movie details...</div>
            </div>
        );
    }

    if (error || !movie) {
        return (
            <div className="h-screen bg-background text-foreground p-6 flex items-center justify-center">
                <div className="mx-auto max-w-3xl space-y-4 w-full">
                    <Button variant="outline" onClick={() => router.push("/movies")}>
                        ← Back to Movies
                    </Button>
                    <Card className="border-destructive/40">
                        <CardContent className="pt-6 text-sm text-destructive font-bold">
                            {error ? `Error: ${error}` : "Movie not found."}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const currency = movie.pricing?.currency || "LKR";

    return (
        <div className="h-screen w-full bg-background text-foreground overflow-hidden flex flex-col">
            <div className="mx-auto max-w-6xl p-4 w-full flex flex-col h-full space-y-3">
                
                {/* Header Section */}
                <div className="shrink-0">
                    <Button variant="outline" size="sm" onClick={() => router.push("/movies")} className="mb-2">
                        ← Back to Movies
                    </Button>
                </div>

                <Card className="flex-1 overflow-hidden flex flex-col border-slate-200 shadow-lg">
                    <CardHeader className="pb-2 shrink-0 border-b bg-slate-50/50">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <CardTitle className="text-2xl md:text-3xl font-bold text-slate-900">{movie.title}</CardTitle>
                                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1 items-center">
                                    <span className="bg-slate-100 px-2 py-0.5 rounded">{movie.language}</span>
                                    <span>•</span>
                                    <span>{movie.duration} minutes</span>
                                    {movie.rating && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center text-amber-600 font-bold">⭐ {movie.rating}/10</span>
                                        </>
                                    )}
                                </div>
                            </div>
                            <Badge variant={statusBadgeVariant(movie.status)} className="uppercase px-3">
                                {movie.status ?? "upcoming"}
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Details Column */}
                            <div className="space-y-4">
                                {movie.hallcode && (
                                    <div className="text-sm flex items-center gap-2 font-medium">
                                        <span className="text-muted-foreground">SCREEN HALL:</span>
                                        <Badge variant="outline" className="border-primary/30 text-primary">{movie.hallcode}</Badge>
                                    </div>
                                )}

                                {movie.description && (
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800 mb-1 uppercase tracking-tight">Synopsis</h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">{movie.description}</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-4">
                                    {movie.director && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase">Director</h3>
                                            <p className="text-sm font-semibold">{movie.director}</p>
                                        </div>
                                    )}
                                    {movie.cast && movie.cast.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Starring</h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                {movie.cast.map((actor, idx) => (
                                                    <Badge key={idx} variant="secondary" className="text-[10px] bg-primary/10 text-slate-700">
                                                        {actor}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-1">Genres</h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {movie.genre.map((g) => (
                                            <Badge key={g} className="text-[10px] bg-primary/10 text-primary border-none">
                                                {g}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Pricing Column */}
                            <div className="space-y-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                {movie.pricing?.basePricing && movie.pricing.basePricing.length > 0 && (
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                                            Ticket Pricing
                                        </h3>
                                        <div className="space-y-2">
                                            {movie.pricing.basePricing.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-2.5 bg-white border rounded-xl shadow-sm">
                                                    <span className="text-xs font-bold text-slate-500 uppercase">{item.category}</span>
                                                    <span className="text-sm font-black text-primary">
                                                        {formatCurrency(item.price, currency)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {(movie.pricing.convenienceFee || movie.pricing.tax) && (
                                            <div className="flex justify-between items-center px-1 text-[10px] font-bold text-slate-400 uppercase">
                                                {movie.pricing.convenienceFee && <span>+ Fee: {formatCurrency(movie.pricing.convenienceFee, currency)}</span>}
                                                {movie.pricing.tax && <span>+ Tax: {movie.pricing.tax}%</span>}
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                <div className="pt-2">
                                    <Button
                                        className="w-full h-12 text-sm font-bold uppercase tracking-wider shadow-md active:scale-95 transition-all"
                                        size="lg"
                                        onClick={() => router.push(`/movies/seatbooking/${movie._id || movie.id}`)}
                                        disabled={movie.status === 'ended'}
                                    >
                                        {movie.status === 'ended' ? 'Booking Closed' : 'Book Tickets Now'}
                                    </Button>
                                    {movie.status === 'ended' && (
                                        <p className="text-[10px] text-destructive text-center mt-2 font-bold uppercase">
                                            This movie is no longer showing
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Reviews and Ratings Section */}
                        <ReviewRatingSection
                            movieId={movie._id || movie.id || movieId}
                            currentUserId={currentUserId}
                        />

                        <Separator />

                        {/* Footer Info */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0 pb-2">
                            <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2">
                                <span>Release: {new Date(movie.releaseDate).toLocaleDateString()}</span>
                                {movie.createdAt && (
                                    <>
                                        <span className="text-slate-200">|</span>
                                        <span>Added: {new Date(movie.createdAt).toLocaleDateString()}</span>
                                    </>
                                )}
                            </div>
                            <div className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full">
                                CinemaX Experience
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default SingleMoviePage;