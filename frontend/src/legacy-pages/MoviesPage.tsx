"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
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

type Pricing = {
    currency?: string;
    basePricing?: SeatCategoryPricing[];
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

    // optional because list DTO can omit them (your Postman sample omits these)
    description?: string;
    director?: string;
    cast?: string[];
    hallcode?: string;
    pricing?: Pricing;
    isActive?: boolean;
    createdAt?: string;
};

type MoviesApiResponse = {
    success: boolean;
    message: string;
    data: unknown;
    pagination?: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

function isRecord(x: unknown): x is Record<string, unknown> {
    return typeof x === "object" && x !== null;
}

function asString(v: unknown): string | undefined {
    return typeof v === "string" ? v : undefined;
}

function asNumber(v: unknown): number | undefined {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : undefined;
}

function asStringArray(v: unknown): string[] | undefined {
    return Array.isArray(v) ? (v.filter((x) => typeof x === "string") as string[]) : undefined;
}

function asPricing(v: unknown): Pricing | undefined {
    if (!isRecord(v)) return undefined;
    
    const currency = asString(v.currency);
    const basePricing = Array.isArray(v.basePricing)
        ? v.basePricing
            .filter(isRecord)
            .map((item) => ({
                category: asString(item.category) ?? "",
                price: asNumber(item.price) ?? 0,
            }))
            .filter((item) => item.category && item.price > 0)
        : undefined;

    return { currency, basePricing };
}

function pickMovie(u: unknown): Movie | null {
    if (!isRecord(u)) return null;

    const title = asString(u.title) ?? "";
    const duration = asNumber(u.duration) ?? 0;
    const genre = asStringArray(u.genre) ?? [];
    const language = asString(u.language) ?? "";
    const releaseDate = asString(u.releaseDate) ?? "";

    // minimal fields exist in your Postman list output
    if (!title || duration < 1 || genre.length === 0 || !language || !releaseDate) return null;

    const statusRaw = asString(u.status);
    const status: MovieStatus | undefined =
        statusRaw === "upcoming" || statusRaw === "now-showing" || statusRaw === "ended"
            ? statusRaw
            : undefined;

    return {
        id: asString(u.id),
        _id: asString(u._id),
        title,
        duration,
        genre,
        language,
        releaseDate,
        rating: asNumber(u.rating),
        status,
        description: asString(u.description),
        director: asString(u.director),
        cast: asStringArray(u.cast),
        hallcode: asString(u.hallcode),
        pricing: asPricing(u.pricing),
        isActive: typeof u.isActive === "boolean" ? (u.isActive as boolean) : undefined,
        createdAt: asString(u.createdAt),
    };
}

function statusBadgeVariant(s?: MovieStatus): "default" | "secondary" | "outline" {
    if (s === "now-showing") return "default";
    if (s === "upcoming") return "secondary";
    return "outline";
}

function getLowestPrice(pricing?: Pricing): string | null {
    if (!pricing?.basePricing || pricing.basePricing.length === 0) return null;
    
    const lowest = Math.min(...pricing.basePricing.map((p) => p.price));
    const currency = pricing.currency || "LKR";
    
    return `From ${currency} ${lowest}`;
}

export default function MoviesListing() {
    const router = useRouter();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [pagination, setPagination] = useState<MoviesApiResponse["pagination"]>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        setLoading(true);
        setError("");

        try {
            const res = await axios.get<MoviesApiResponse>(`${MOVIES_BASE}${MOVIES_PATH}`, {
                headers: { "Content-Type": "application/json" },
            });

            const body = res.data;

            const arr = Array.isArray(body.data) ? body.data : [];
            const parsed = arr.map(pickMovie).filter(Boolean) as Movie[];

            setMovies(parsed);
            setPagination(body.pagination);
        } catch (e: unknown) {
            const msg = axios.isAxiosError(e)
                ? e.response?.data && typeof e.response.data === "string"
                    ? e.response.data
                    : isRecord(e.response?.data) && typeof e.response?.data?.message === "string"
                        ? (e.response?.data?.message as string)
                        : e.message
                : e instanceof Error
                    ? e.message
                    : "Failed to load";
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    function handleMovieClick(movie: Movie) {
        const movieId = movie.id || movie._id;
        if (movieId) {
            router.push(`/movies/${movieId}`);
        }
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="mx-auto max-w-5xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">All Movies</h1>
                        <p className="text-sm text-muted-foreground">
                            Fetching from:{" "}
                            <span className="font-medium text-foreground">
                {MOVIES_BASE}
                                {MOVIES_PATH}
              </span>
                        </p>
                        {pagination && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Total: {pagination.total} • Page: {pagination.page}/{pagination.totalPages} • Limit:{" "}
                                {pagination.limit}
                            </p>
                        )}
                    </div>

                    <Button variant="outline" onClick={load} disabled={loading}>
                        Refresh
                    </Button>
                </div>

                {error && (
                    <Card className="border-destructive/40">
                        <CardContent className="pt-6 text-sm text-destructive">
                            <b>Error:</b> {error}
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                            Movies ({loading ? "Loading..." : movies.length})
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-3">
                        {loading ? (
                            <div className="text-sm text-muted-foreground">Loading movies...</div>
                        ) : movies.length === 0 ? (
                            <div className="text-sm text-muted-foreground">No movies found.</div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {movies.map((m) => {
                                    const key = m.id || m._id || `${m.title}-${m.releaseDate}`;
                                    const lowestPrice = getLowestPrice(m.pricing);
                                    
                                    return (
                                        <Card
                                            key={key}
                                            className="border cursor-pointer hover:border-primary/50 hover:shadow-md transition-all duration-200"
                                            onClick={() => handleMovieClick(m)}
                                        >
                                            <CardContent className="pt-5 space-y-2">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex-1">
                                                        <div className="text-lg font-semibold">{m.title}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {m.language} • {m.duration} min
                                                            {m.hallcode ? ` • Hall: ${m.hallcode}` : ""}
                                                            {typeof m.rating === "number" ? ` • Rating: ${m.rating}` : ""}
                                                        </div>
                                                        {lowestPrice && (
                                                            <div className="text-sm font-medium text-primary mt-1">
                                                                {lowestPrice}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <Badge variant={statusBadgeVariant(m.status)}>
                                                        {m.status ?? "upcoming"}
                                                    </Badge>
                                                </div>

                                                {/* optional fields (DTO may omit them) */}
                                                {(m.description || m.director || (m.cast && m.cast.length > 0)) && (
                                                    <>
                                                        <Separator />
                                                        {m.description && (
                                                            <div className="text-sm text-muted-foreground line-clamp-2">
                                                                {m.description}
                                                            </div>
                                                        )}
                                                        {m.director && (
                                                            <div className="text-xs text-muted-foreground">
                                                                Director: <span className="text-foreground">{m.director}</span>
                                                            </div>
                                                        )}
                                                        {m.cast && m.cast.length > 0 && (
                                                            <div className="text-xs text-muted-foreground">
                                                                Cast: <span className="text-foreground">{m.cast.join(", ")}</span>
                                                            </div>
                                                        )}
                                                    </>
                                                )}

                                                <Separator />

                                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                                    <span className="text-muted-foreground">Genre:</span>
                                                    {m.genre.map((g) => (
                                                        <Badge key={g} variant="secondary">
                                                            {g}
                                                        </Badge>
                                                    ))}
                                                    <span className="ml-auto text-muted-foreground">
                            Release: {(m.releaseDate || "").slice(0, 10)}
                          </span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}