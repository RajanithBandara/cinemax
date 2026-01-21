"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

const MOVIES_BASE =
    process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";
const MOVIES_PATH = "/api/v1/movies";

const CDN_BASE =
    process.env.NEXT_PUBLIC_CDN_BASE_URL || "https://store.epilanka.com";

type MovieStatus = "upcoming" | "now-showing" | "ended";

type SeatCategoryPricing = {
    category: string;
    price: number;
};

type Pricing = {
    currency?: string;
    basePricing?: SeatCategoryPricing[];
};

type MovieImage = {
    _id?: string;
    url?: string; // NOTE: make optional because sometimes API may omit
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
    return Array.isArray(v)
        ? (v.filter((x) => typeof x === "string") as string[])
        : undefined;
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

function asImages(v: unknown): MovieImage[] | undefined {
    if (!Array.isArray(v)) return undefined;

    const images = v
        .filter(isRecord)
        .map((img) => {
            const url = asString(img.url); // may be missing sometimes
            const key = asString(img.key);
            const type = asString(img.type);

            if (!type) return null;
            if (!["poster", "banner", "thumbnail", "gallery"].includes(type))
                return null;

            return {
                _id: asString(img._id),
                url,
                key,
                type: type as "poster" | "banner" | "thumbnail" | "gallery",
                isPrimary:
                    typeof img.isPrimary === "boolean" ? (img.isPrimary as boolean) : undefined,
                altText: asString(img.altText),
            } as MovieImage;
        })
        .filter((img): img is MovieImage => img !== null);

    return images.length > 0 ? images : undefined;
}

function pickMovie(u: unknown): Movie | null {
    if (!isRecord(u)) return null;

    const title = asString(u.title) ?? "";
    const duration = asNumber(u.duration) ?? 0;
    const genre = asStringArray(u.genre) ?? [];
    const language = asString(u.language) ?? "";
    const releaseDate = asString(u.releaseDate) ?? "";

    if (!title || duration < 1 || genre.length === 0 || !language || !releaseDate)
        return null;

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
        images: asImages(u.images),
        image: asString(u.image),
        poster: asString(u.poster),
        posterUrl: asString(u.posterUrl),
    };
}

function getLowestPrice(pricing?: Pricing): string | null {
    if (!pricing?.basePricing || pricing.basePricing.length === 0) return null;

    const lowest = Math.min(...pricing.basePricing.map((p) => p.price));
    const currency = pricing.currency || "LKR";

    return `From ${currency} ${lowest}`;
}

function buildImageUrl(img: MovieImage): string | null {
    if (img.url && /^https?:\/\//i.test(img.url)) {
        return img.url;
    }

    if (img.key) {
        return `https://store.epilanka.com/${img.key.replace(/^\/+/, "")}`;
    }

    return null;
}

function getMovieImage(movie: Movie): string {
    if (movie.images && movie.images.length > 0) {
        const primaryPoster = movie.images.find(
            (img) => img.type === "poster" && img.isPrimary
        );
        const primaryPosterUrl = primaryPoster ? buildImageUrl(primaryPoster) : null;
        if (primaryPosterUrl) return primaryPosterUrl;

        const anyPoster = movie.images.find((img) => img.type === "poster");
        const anyPosterUrl = anyPoster ? buildImageUrl(anyPoster) : null;
        if (anyPosterUrl) return anyPosterUrl;

        const primaryThumb = movie.images.find(
            (img) => img.type === "thumbnail" && img.isPrimary
        );
        const primaryThumbUrl = primaryThumb ? buildImageUrl(primaryThumb) : null;
        if (primaryThumbUrl) return primaryThumbUrl;

        const anyImgUrl = buildImageUrl(movie.images[0]);
        if (anyImgUrl) return anyImgUrl;
    }

    const legacy =
        movie.image || movie.poster || movie.posterUrl || "/placeholder-movie.jpg";

    return legacy;
}

export default function MoviesListing() {
    const router = useRouter();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [pagination, setPagination] = useState<MoviesApiResponse["pagination"]>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

    async function load() {
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${MOVIES_BASE}${MOVIES_PATH}`, {
                headers: { "Content-Type": "application/json" },
                cache: "no-store",
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }

            const body: MoviesApiResponse = await res.json();

            const arr = Array.isArray(body.data) ? body.data : [];
            const parsed = arr.map(pickMovie).filter(Boolean) as Movie[];

            setMovies(parsed);
            setPagination(body.pagination);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : "Failed to load";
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
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            <div className="mx-auto max-w-7xl px-6 py-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">NOW SHOWING</h1>
                        <div className="h-1 w-20 bg-yellow-500"></div>
                        {pagination && (
                            <p className="text-sm text-gray-400 mt-4">
                                Showing{" "}
                                <span className="text-white font-semibold">{movies.length} movies</span>{" "}
                                currently in cinemas
                            </p>
                        )}
                    </div>
                    <Button
                        onClick={load}
                        disabled={loading}
                        className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6"
                    >
                        REFRESH
                    </Button>
                </div>

                {error && (
                    <div className="mb-6 rounded-lg border border-red-900 bg-red-950/30 p-4">
                        <p className="text-sm text-red-400">
                            <span className="font-semibold">Error:</span> {error}
                        </p>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="bg-gray-800 rounded-lg aspect-[2/3] mb-3"></div>
                                <div className="h-4 bg-gray-800 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-800 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : movies.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-lg">No movies found.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {movies.map((m, idx) => {
                            const key = m.id || m._id || `${m.title}-${m.releaseDate}`;
                            const lowestPrice = getLowestPrice(m.pricing);
                            const imageUrl = getMovieImage(m);

                            // Debug log first movie only
                            if (idx === 0) {
                                console.log("🎬 First Movie Debug:", {
                                    title: m.title,
                                    images: m.images,
                                    selectedImageUrl: imageUrl,
                                    CDN_BASE,
                                });
                            }

                            return (
                                <div
                                    key={key}
                                    className="group cursor-pointer"
                                    onClick={() => handleMovieClick(m)}
                                >
                                    {/* Movie Poster */}
                                    <div className="relative overflow-hidden rounded-lg mb-3 aspect-[2/3] bg-gray-900">
                                        {imageErrors.has(key) || imageUrl === "/placeholder-movie.jpg" ? (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                                <div className="text-center p-4">
                                                    <p className="text-gray-400 text-sm mb-2">📽️</p>
                                                    <p className="text-gray-500 text-xs">{m.title}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <Image
                                                src={imageUrl}
                                                alt={m.title}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                onError={() => {
                                                    console.error(`❌ Failed to load image for ${m.title}:`, imageUrl);
                                                    setImageErrors((prev) => new Set(prev).add(key));
                                                }}
                                            />
                                        )}

                                        {/* Hall Badge */}
                                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                                            {m.hallcode && (
                                                <span className="bg-black/80 text-white text-xs font-bold px-2 py-1 rounded">
                          {m.hallcode}
                        </span>
                                            )}
                                        </div>

                                        {/* Rating Badge */}
                                        {typeof m.rating === "number" && (
                                            <div className="absolute top-3 right-3 bg-yellow-500 text-black font-bold text-sm px-2 py-1 rounded flex items-center gap-1">
                                                ⭐ {m.rating}
                                            </div>
                                        )}

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                            <Button className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold mb-2">
                                                VIEW SHOWTIMES
                                            </Button>
                                            <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold">
                                                BOOK NOW
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Movie Info */}
                                    <div className="space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    {m.genre.slice(0, 2).map((g) => (
                                                        <span key={g} className="text-xs text-gray-400 uppercase">
                              {g}
                            </span>
                                                    ))}
                                                </div>
                                                <h3 className="font-bold text-base leading-tight group-hover:text-yellow-500 transition-colors">
                                                    {m.title}
                                                </h3>
                                            </div>

                                            {typeof m.rating === "number" && (
                                                <div className="flex items-center gap-1 text-yellow-500 text-sm font-semibold">
                                                    <span>⭐</span>
                                                    <span>{m.rating}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-3 text-xs text-gray-400">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                <span>{m.duration}m</span>
                                            </div>
                                        </div>

                                        {lowestPrice && (
                                            <div className="text-sm font-semibold text-yellow-500">
                                                {lowestPrice}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Load More Button */}
                {!loading && movies.length > 0 && (
                    <div className="flex justify-center mt-12">
                        <Button
                            variant="outline"
                            className="border-gray-700 text-white hover:bg-gray-800 px-8 py-6 text-base"
                        >
                            LOAD MORE MOVIES
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
