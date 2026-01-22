"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Clock, Film, RefreshCcw, Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const MOVIES_BASE =
  process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";
const MOVIES_PATH = "/api/v1/movies";

type MovieStatus = "upcoming" | "now-showing" | "ended";
type SeatCategoryPricing = { category: string; price: number };
type Pricing = { currency?: string; basePricing?: SeatCategoryPricing[] };

type MovieImage = {
    _id?: string;
    url?: string;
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
            const url = asString(img.url);
            const key = asString(img.key);
            const type = asString(img.type);

            if (!type) return null;
            if (!["poster", "banner", "thumbnail", "gallery"].includes(type)) return null;

            return {
                _id: asString(img._id),
                url,
                key,
                type: type as "poster" | "banner" | "thumbnail" | "gallery",
                isPrimary: typeof img.isPrimary === "boolean" ? (img.isPrimary as boolean) : undefined,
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
    if (img.url && /^https?:\/\//i.test(img.url)) return img.url;
    if (img.key) return `https://store.epilanka.com/${img.key.replace(/^\/+/, "")}`;
    return null;
}

function getMovieImage(movie: Movie): string {
    if (movie.images && movie.images.length > 0) {
        const primaryPoster = movie.images.find((img) => img.type === "poster" && img.isPrimary);
        const primaryPosterUrl = primaryPoster ? buildImageUrl(primaryPoster) : null;
        if (primaryPosterUrl) return primaryPosterUrl;

        const anyPoster = movie.images.find((img) => img.type === "poster");
        const anyPosterUrl = anyPoster ? buildImageUrl(anyPoster) : null;
        if (anyPosterUrl) return anyPosterUrl;

        const primaryThumb = movie.images.find((img) => img.type === "thumbnail" && img.isPrimary);
        const primaryThumbUrl = primaryThumb ? buildImageUrl(primaryThumb) : null;
        if (primaryThumbUrl) return primaryThumbUrl;

        const anyImgUrl = buildImageUrl(movie.images[0]);
        if (anyImgUrl) return anyImgUrl;
    }

    return movie.image || movie.poster || movie.posterUrl || "/placeholder-movie.jpg";
}

/** A small helper so filter/search matches are consistent */
function norm(s: string) {
    return s.trim().toLowerCase();
}

export default function MoviesListing() {
    const router = useRouter();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [pagination, setPagination] = useState<MoviesApiResponse["pagination"]>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

    // ✅ Search + Filters
    const [query, setQuery] = useState("");
    const [selectedGenres, setSelectedGenres] = useState<Set<string>>(new Set());
    const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
    const [selectedStatus, setSelectedStatus] = useState<MovieStatus | "ALL">("ALL");

    async function load() {
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${MOVIES_BASE}${MOVIES_PATH}`, {
                headers: { "Content-Type": "application/json" },
                cache: "no-store",
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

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
  }

  useEffect(() => {
    load();
  }, []);

    function handleMovieClick(movie: Movie) {
        const movieId = movie.id || movie._id;
        if (movieId) router.push(`/movies/${movieId}`);
    }

    // Build filter options from loaded movies
    const allGenres = useMemo(() => {
        const s = new Set<string>();
        movies.forEach((m) => m.genre?.forEach((g) => g && s.add(g)));
        return Array.from(s).sort((a, b) => a.localeCompare(b));
    }, [movies]);

    const allLanguages = useMemo(() => {
        const s = new Set<string>();
        movies.forEach((m) => m.language && s.add(m.language));
        return Array.from(s).sort((a, b) => a.localeCompare(b));
    }, [movies]);

    const filteredMovies = useMemo(() => {
        const q = norm(query);

        return movies.filter((m) => {
            // Search: title, director, cast, hall, genres, language
            const searchHaystack = [
                m.title,
                m.director ?? "",
                (m.cast ?? []).join(" "),
                m.hallcode ?? "",
                (m.genre ?? []).join(" "),
                m.language ?? "",
            ]
                .join(" ")
                .toLowerCase();

            const matchesQuery = q.length === 0 || searchHaystack.includes(q);

            // Status filter
            const matchesStatus = selectedStatus === "ALL" || m.status === selectedStatus;

            // Language filter
            const matchesLang = selectedLanguage === "ALL" || m.language === selectedLanguage;

            // Genre filter (category-wise): if none selected => allow all
            const matchesGenres =
                selectedGenres.size === 0 ||
                (m.genre ?? []).some((g) => selectedGenres.has(g));

            return matchesQuery && matchesStatus && matchesLang && matchesGenres;
        });
    }, [movies, query, selectedGenres, selectedLanguage, selectedStatus]);

    function toggleGenre(g: string) {
        setSelectedGenres((prev) => {
            const next = new Set(prev);
            if (next.has(g)) next.delete(g);
            else next.add(g);
            return next;
        });
    }

    function clearFilters() {
        setQuery("");
        setSelectedGenres(new Set());
        setSelectedLanguage("ALL");
        setSelectedStatus("ALL");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Movies</h1>
            
            {/* (5) Preferences Display */}
            <p className="text-sm text-muted-foreground">
               Recommended based on: <span className="text-primary font-medium">{userPreferences.join(", ")}</span>
            </p>
          </div>

          <Button variant="outline" onClick={load} disabled={loading}>
            Refresh
          </Button>
        </div>

    const filtersActive =
        query.trim().length > 0 ||
        selectedGenres.size > 0 ||
        selectedLanguage !== "ALL" ||
        selectedStatus !== "ALL";

    return (
        <div className="w-full min-h-screen bg-background p-4 md:p-10 flex flex-col font-sans">
            <div className="max-w-7xl mx-auto w-full flex flex-col h-full space-y-6">
                {/* Header */}
                <div className="border-b border-border pb-4 flex flex-col gap-4 shrink-0">
                    {/* ✅ Search + Filters Bar */}
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col md:flex-row gap-3 items-stretch">
                            {/* Search */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search by title, director, cast, hall, genre..."
                                    className="pl-9 pr-10 rounded-2xl bg-white border-border shadow-sm"
                                />
                                {query.trim().length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setQuery("")}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-slate-100"
                                        aria-label="Clear search"
                                    >
                                        <X className="w-4 h-4 text-slate-500" />
                                    </button>
                                )}
                            </div>

                            {/* Status */}
                            <div className="flex gap-3">
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value as MovieStatus | "ALL")}
                                    className="h-10 rounded-2xl bg-white border border-border px-3 text-sm font-semibold text-slate-700 shadow-sm"
                                >
                                    <option value="ALL">All Status</option>
                                    <option value="now-showing">Now Showing</option>
                                    <option value="upcoming">Upcoming</option>
                                    <option value="ended">Ended</option>
                                </select>

                                {/* Language */}
                                <select
                                    value={selectedLanguage}
                                    onChange={(e) => setSelectedLanguage(e.target.value)}
                                    className="h-10 rounded-2xl bg-white border border-border px-3 text-sm font-semibold text-slate-700 shadow-sm"
                                >
                                    <option value="ALL">All Languages</option>
                                    {allLanguages.map((l) => (
                                        <option key={l} value={l}>
                                            {l}
                                        </option>
                                    ))}
                                </select>

                                {/* Clear */}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={clearFilters}
                                    disabled={!filtersActive}
                                    className="h-10 rounded-2xl bg-white border-border text-slate-700 font-semibold shadow-sm"
                                >
                                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                                    Clear
                                </Button>
                            </div>
                        </div>

                        {/* Genre chips (category-wise filtering) */}
                        {allGenres.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {allGenres.map((g) => {
                                    const active = selectedGenres.has(g);
                                    return (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => toggleGenre(g)}
                                            className={[
                                                "text-xs font-bold px-3 py-1.5 rounded-full border transition-all",
                                                active
                                                    ? "bg-primary text-white border-primary shadow-sm"
                                                    : "bg-white text-slate-700 border-border hover:bg-slate-50",
                                            ].join(" ")}
                                        >
                                            {g}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Active filters row */}
                        {filtersActive && (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-slate-600">Active:</span>
                                {query.trim() && (
                                    <Badge variant="secondary" className="rounded-full">
                                        Search: {query.trim()}
                                    </Badge>
                                )}
                                {selectedStatus !== "ALL" && (
                                    <Badge variant="secondary" className="rounded-full">
                                        Status: {selectedStatus}
                                    </Badge>
                                )}
                                {selectedLanguage !== "ALL" && (
                                    <Badge variant="secondary" className="rounded-full">
                                        Language: {selectedLanguage}
                                    </Badge>
                                )}
                                {selectedGenres.size > 0 && (
                                    <Badge variant="secondary" className="rounded-full">
                                        Genres: {Array.from(selectedGenres).join(", ")}
                                    </Badge>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
                        <p className="text-sm text-destructive font-medium flex items-center gap-2">
                            <span className="font-bold">Error:</span> {error}
                        </p>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-2xl p-4 border border-border shadow-sm animate-pulse"
                            >
                                <div className="bg-slate-200 rounded-xl aspect-[2/3] mb-4"></div>
                                <div className="h-4 bg-slate-200 rounded-full w-3/4 mb-2"></div>
                                <div className="h-3 bg-slate-200 rounded-full w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : filteredMovies.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-border border-dashed">
                        <Film className="size-12 text-slate-300 mb-4" />
                        <p className="text-muted-foreground text-lg font-medium">
                            No movies match your filters.
                        </p>
                        {filtersActive && (
                            <Button
                                variant="outline"
                                className="mt-4 rounded-2xl bg-white border-border"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredMovies.map((m) => {
                            const key = m.id || m._id || `${m.title}-${m.releaseDate}`;
                            const lowestPrice = getLowestPrice(m.pricing);
                            const imageUrl = getMovieImage(m);

                            return (
                                <div
                                    key={key}
                                    className="group cursor-pointer bg-white rounded-2xl border border-border shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 p-4 flex flex-col h-full"
                                    onClick={() => handleMovieClick(m)}
                                >
                                    {/* Movie Poster */}
                                    <div className="relative overflow-hidden rounded-xl mb-4 aspect-[2/3] bg-slate-100 border border-slate-100">
                                        {imageErrors.has(key) || imageUrl === "/placeholder-movie.jpg" ? (
                                            <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">
                                                <div className="text-center p-4">
                                                    <Film className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                    <p className="text-xs font-medium">{m.title}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <Image
                                                src={imageUrl}
                                                alt={m.title}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                onError={() => {
                                                    console.error(`❌ Failed to load image for ${m.title}:`, imageUrl);
                                                    setImageErrors((prev) => new Set(prev).add(key));
                                                }}
                                            />
                                        )}

                                        {/* Hall Badge */}
                                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                                            {m.hallcode && (
                                                <span className="bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm">
                          {m.hallcode}
                        </span>
                                            )}
                                        </div>

                                        {/* Rating Badge */}
                                        {typeof m.rating === "number" && (
                                            <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-800 font-bold text-xs px-2 py-1 rounded-lg shadow-sm border border-slate-100 flex items-center gap-1">
                                                <span className="text-yellow-500">⭐</span> {m.rating}
                                            </div>
                                        )}

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 gap-2">
                                            <Button className="w-full bg-white/95 hover:bg-white text-slate-900 font-bold rounded-xl h-10 shadow-lg border-0">
                                                View Details
                                            </Button>
                                            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-10 shadow-lg border-0">
                                                Book Now
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Movie Info */}
                                    <div className="flex flex-col flex-grow space-y-2">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap gap-1 mb-2">
                                                {m.genre.slice(0, 2).map((g) => (
                                                    <span
                                                        key={g}
                                                        className="text-[10px] font-semibold text-slate-500 uppercase bg-slate-100 px-2 py-0.5 rounded-md"
                                                    >
                            {g}
                          </span>
                                                ))}
                                            </div>
                                            <h3 className="font-bold text-lg leading-tight text-slate-800 group-hover:text-primary transition-colors line-clamp-2">
                                                {m.title}
                                            </h3>
                                        </div>

                                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between mt-auto">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span>{m.duration}m</span>
                                            </div>

                                            {lowestPrice && (
                                                <div className="text-sm font-bold text-primary bg-slate-50 px-2 py-1 rounded-lg">
                                                    {lowestPrice}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Load More Button (optional) */}
                {!loading && filteredMovies.length > 0 && (
                    <div className="flex justify-center pt-4 pb-8">
                        <Button
                            variant="outline"
                            className="bg-white border-border text-slate-700 hover:bg-slate-50 hover:text-slate-900 px-8 py-6 text-base font-semibold rounded-2xl shadow-sm"
                        >
                            Load More Movies
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
