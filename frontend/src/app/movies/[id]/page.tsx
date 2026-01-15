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
    isActive?: boolean;
    createdAt?: string;
};

function statusBadgeVariant(s?: MovieStatus): "default" | "secondary" | "outline" {
    if (s === "now-showing") return "default";
    if (s === "upcoming") return "secondary";
    return "outline";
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