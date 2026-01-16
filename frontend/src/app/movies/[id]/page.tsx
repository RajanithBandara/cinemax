'use client';

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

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
            <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
                <div className="text-lg">Loading movie details...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background text-foreground p-6">
                <div className="mx-auto max-w-3xl space-y-4">
                    <Button variant="outline" onClick={() => router.push("/movies")}>
                        ← Back to Movies
                    </Button>
                    <Card className="border-destructive/40">
                        <CardContent className="pt-6 text-sm text-destructive">
                            <b>Error:</b> {error}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="min-h-screen bg-background text-foreground p-6">
                <div className="mx-auto max-w-3xl space-y-4">
                    <Button variant="outline" onClick={() => router.push("/movies")}>
                        ← Back to Movies
                    </Button>
                    <Card>
                        <CardContent className="pt-6 text-sm text-muted-foreground">
                            Movie not found.
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const currency = movie.pricing?.currency || "LKR";

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="mx-auto max-w-3xl p-6 space-y-4">
                <Button variant="outline" onClick={() => router.push("/movies")}>
                    ← Back to Movies
                </Button>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <CardTitle className="text-3xl">{movie.title}</CardTitle>
                            <Badge variant={statusBadgeVariant(movie.status)}>
                                {movie.status ?? "upcoming"}
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <span>{movie.language}</span>
                            <span>•</span>
                            <span>{movie.duration} minutes</span>
                            {movie.rating && (
                                <>
                                    <span>•</span>
                                    <span>Rating: {movie.rating}/10</span>
                                </>
                            )}
                        </div>

                        {movie.hallcode && (
                            <div className="text-sm">
                                <span className="text-muted-foreground">Hall: </span>
                                <Badge variant="outline">{movie.hallcode}</Badge>
                            </div>
                        )}

                        <Separator />

                        {movie.description && (
                            <div>
                                <h3 className="font-semibold mb-2">Description</h3>
                                <p className="text-muted-foreground">{movie.description}</p>
                            </div>
                        )}

                        {movie.director && (
                            <div>
                                <h3 className="font-semibold mb-2">Director</h3>
                                <p className="text-muted-foreground">{movie.director}</p>
                            </div>
                        )}

                        {movie.cast && movie.cast.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-2">Cast</h3>
                                <div className="flex flex-wrap gap-2">
                                    {movie.cast.map((actor, idx) => (
                                        <Badge key={idx} variant="secondary">
                                            {actor}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 className="font-semibold mb-2">Genres</h3>
                            <div className="flex flex-wrap gap-2">
                                {movie.genre.map((g) => (
                                    <Badge key={g} variant="secondary">
                                        {g}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Pricing Section */}
                        {movie.pricing?.basePricing && movie.pricing.basePricing.length > 0 && (
                            <>
                                <div>
                                    <h3 className="font-semibold mb-3">Ticket Pricing</h3>
                                    <div className="space-y-2">
                                        {movie.pricing.basePricing.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                            >
                                                <span className="text-sm font-medium">{item.category}</span>
                                                <span className="text-sm font-semibold">
                                                    {formatCurrency(item.price, currency)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Additional Charges */}
                                    {(movie.pricing.convenienceFee || movie.pricing.tax) && (
                                        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                                            {movie.pricing.convenienceFee && movie.pricing.convenienceFee > 0 && (
                                                <div>+ Convenience Fee: {formatCurrency(movie.pricing.convenienceFee, currency)}</div>
                                            )}
                                            {movie.pricing.tax && movie.pricing.tax > 0 && (
                                                <div>+ Tax: {movie.pricing.tax}%</div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Time Slot Pricing */}
                                {movie.pricing.timeSlotPricing && movie.pricing.timeSlotPricing.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-semibold mb-2">Time Slot Multipliers</h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {movie.pricing.timeSlotPricing.map((slot, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between p-2 bg-muted/30 rounded text-xs"
                                                >
                                                    <span className="text-muted-foreground">
                                                        {slot.slotType.replace(/_/g, ' ')}
                                                    </span>
                                                    <span className="font-medium">×{slot.multiplier}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Hall Overrides */}
                                {movie.pricing.hallOverrides && movie.pricing.hallOverrides.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-semibold mb-2">Hall-Specific Pricing</h4>
                                        <div className="space-y-2">
                                            {movie.pricing.hallOverrides.map((override, idx) => (
                                                <div key={idx} className="p-3 bg-muted/30 rounded-lg">
                                                    <div className="text-xs font-medium text-muted-foreground mb-2">
                                                        Hall: {override.hallId}
                                                    </div>
                                                    <div className="space-y-1">
                                                        {override.categoryPricing.map((cat, catIdx) => (
                                                            <div
                                                                key={catIdx}
                                                                className="flex items-center justify-between text-xs"
                                                            >
                                                                <span>{cat.category}</span>
                                                                <span className="font-semibold">
                                                                    {formatCurrency(cat.price, currency)}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <Separator />
                            </>
                        )}

                        {/* Book Tickets Button */}
                        <div className="pt-4">
                            <Button
                                className="w-full"
                                size="lg"
                                onClick={() => router.push(`/movies/seatbooking/${movie._id || movie.id}`)}
                                disabled={movie.status === 'ended'}
                            >
                                {movie.status === 'ended' ? 'Booking Closed' : 'Book Tickets'}
                            </Button>
                            {movie.status === 'ended' && (
                                <p className="text-xs text-muted-foreground text-center mt-2">
                                    This movie is no longer showing
                                </p>
                            )}
                        </div>

                        <Separator />

                        <div className="text-sm text-muted-foreground">
                            <span>Release Date: </span>
                            <span className="text-foreground">
                                {new Date(movie.releaseDate).toLocaleDateString()}
                            </span>
                        </div>

                        {movie.createdAt && (
                            <div className="text-xs text-muted-foreground">
                                Added: {new Date(movie.createdAt).toLocaleString()}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default SingleMoviePage;