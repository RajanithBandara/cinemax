"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const MOVIES_BASE =
    process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";

// your mount path
const MOVIES_PATH = "/api/v1/movies";

// from your cinema-hall service
const HALL_CODES_URL = "http://localhost:4003/api/communicate/hallcodes";

type MovieStatus = "upcoming" | "now-showing" | "ended";

type SeatCategoryPrice = {
    category: "REGULAR" | "VIP" | "PREMIUM" | "ACCESSIBLE";
    price: number;
};

type ShowingTime = {
    _id?: string;
    date: string;
    time: string;
    hallId?: string;
    isAvailable?: boolean;
};

type Pricing = {
    currency: string;
    basePricing: SeatCategoryPrice[];
    timeSlotPricing: unknown[];
    hallOverrides: unknown[];
    convenienceFee: number;
    tax: number;
};

type Movie = {
    _id?: string;
    id?: string;

    title: string;
    description: string;
    duration: number;
    genre: string[];
    language: string;
    releaseDate: string;
    rating?: number;
    director: string;
    cast: string[];
    status: MovieStatus;
    hallcode: string;
    isActive?: boolean;
    pricing?: Pricing;
    showingTimes?: ShowingTime[];
};

type MovieForm = {
    title: string;
    description: string;
    duration: number;
    genreCsv: string;
    language: string;
    releaseDate: string;
    rating: number;
    director: string;
    castCsv: string;
    status: MovieStatus;
    hallcode: string;
// Pricing fields
    currency: string;
    regularPrice: number;
    vipPrice: number;
    premiumPrice: number;
    accessiblePrice: number;
    convenienceFee: number;
    tax: number;
// Image fields
    imageFile: File | null;
    imageType: "poster" | "banner" | "thumbnail" | "gallery";
    isPrimaryImage: boolean;
};

type ShowingTimeForm = {
    startDate: string;
    endDate: string;
    time: string;
    hallId: string;
    isAvailable: boolean;
};

async function api(path: string, options: { method?: string; body?: string; headers?: Record<string, string> } = {}) {
    try {
        const response = await axios({
            url: `${MOVIES_BASE}${path}`,
            method: options.method || "GET",
            data: options.body ? JSON.parse(options.body) : undefined,
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
            },
        });

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const msg =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Request failed";
            throw new Error(msg);
        }
        throw error;
    }
}

function isRecord(x: unknown): x is Record<string, unknown> {
    return typeof x === "object" && x !== null;
}
function getString(o: Record<string, unknown>, k: string) {
    return typeof o[k] === "string" ? (o[k] as string) : "";
}
function getNumber(o: Record<string, unknown>, k: string) {
    const v = o[k];
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : undefined;
}
function getStringArray(o: Record<string, unknown>, k: string) {
    const v = o[k];
    return Array.isArray(v) ? (v.filter((x) => typeof x === "string") as string[]) : undefined;
}

function pickMovie(u: unknown): Movie | null {
    if (!isRecord(u)) return null;

    const _id = getString(u, "_id");
    const id = getString(u, "id");

    const title = getString(u, "title");
    const description = getString(u, "description");
    const duration = getNumber(u, "duration") ?? 0;
    const genre = getStringArray(u, "genre") ?? [];
    const language = getString(u, "language");
    const releaseDate = getString(u, "releaseDate");
    const director = getString(u, "director");
    const cast = getStringArray(u, "cast") ?? [];
    const statusRaw = getString(u, "status");
    const status: MovieStatus =
        statusRaw === "upcoming" || statusRaw === "now-showing" || statusRaw === "ended"
            ? statusRaw
            : "upcoming";
    const hallcode = getString(u, "hallcode");
    const rating = getNumber(u, "rating");
    const isActive = typeof u["isActive"] === "boolean" ? (u["isActive"] as boolean) : undefined;

    // schema-required fields check
    if (!title || !description || !language || !director || !hallcode) return null;
    if (duration < 1) return null;
    if (genre.length === 0) return null;
    if (cast.length === 0) return null;
    if (!releaseDate) return null;

    return {
        _id: _id || undefined,
        id: id || undefined,
        title,
        description,
        duration,
        genre,
        language,
        releaseDate,
        rating: rating ?? undefined,
        director,
        cast,
        status,
        hallcode,
        isActive,
    };
}

function normalizeCsv(csv: string) {
    return csv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

// Parse list response: controller returns { success, message, data }
function extractMoviesFromResponse(result: unknown): Movie[] {
    if (!isRecord(result)) return [];

    const data = result["data"];
    if (!Array.isArray(data)) return [];

    return data.map(pickMovie).filter(Boolean) as Movie[];
}

function extractHallcodes(result: unknown): string[] {
    if (Array.isArray(result)) {
        return result.filter((x) => typeof x === "string") as string[];
    }
    if (!isRecord(result)) return [];
    const d = result["data"];
    if (Array.isArray(d)) return d.filter((x) => typeof x === "string") as string[];
    const hc = result["hallcodes"];
    if (Array.isArray(hc)) return hc.filter((x) => typeof x === "string") as string[];
    return [];
}

export default function MovieManagerLight() {
    const [items, setItems] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hallCodes, setHallCodes] = useState<string[]>([]);

    const [editingId, setEditingId] = useState<string | null>(null);

    const [showingTimes, setShowingTimes] = useState<ShowingTime[]>([]);
    const [showingTimeForm, setShowingTimeForm] = useState<ShowingTimeForm>({
        startDate: "",
        endDate: "",
        time: "",
        hallId: "",
        isAvailable: true,
    });

    const [form, setForm] = useState<MovieForm>({
        title: "",
        description: "",
        duration: 120,
        genreCsv: "Action",
        language: "English",
        releaseDate: "",
        rating: 0,
        director: "",
        castCsv: "",
        status: "upcoming",
        hallcode: "",
        currency: "LKR",
        regularPrice: 500,
        vipPrice: 1000,
        premiumPrice: 1500,
        accessiblePrice: 500,
        convenienceFee: 50,
        tax: 10,
        imageFile: null,
        imageType: "poster",
        isPrimaryImage: true,
    });

    const isEditing = Boolean(editingId);

    async function loadHallCodes() {
        try {
            const response = await axios.get(HALL_CODES_URL);
            setHallCodes(extractHallcodes(response.data));
        } catch {
            setHallCodes([]);
        }
    }

    async function loadMovies() {
        setLoading(true);
        setError("");
        try {
            const result = await api(`${MOVIES_PATH}`);
            setItems(extractMoviesFromResponse(result));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load movies");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMovies();
        loadHallCodes();
    }, []);

    function clearForm() {
        setEditingId(null);
        setError("");
        setShowingTimes([]);
        setShowingTimeForm({
            startDate: "",
            endDate: "",
            time: "",
            hallId: "",
            isAvailable: true,
        });
        setForm({
            title: "",
            description: "",
            duration: 120,
            genreCsv: "Action",
            language: "English",
            releaseDate: "",
            rating: 0,
            director: "",
            castCsv: "",
            status: "upcoming",
            hallcode: "",
            currency: "LKR",
            regularPrice: 500,
            vipPrice: 1000,
            premiumPrice: 1500,
            accessiblePrice: 500,
            convenienceFee: 50,
            tax: 10,
            imageFile: null,
            imageType: "poster",
            isPrimaryImage: true,
        });
    }

    function startEdit(m: Movie) {
        const id = m.id || m._id || null;
        if (!id) return;

        setEditingId(id);

        // Load showing times if available
        setShowingTimes(m.showingTimes || []);

// Extract pricing data from the movie's pricing object
        const pricing = m.pricing || {
            currency: 'LKR',
            basePricing: [],
            timeSlotPricing: [],
            hallOverrides: [],
            convenienceFee: 50,
            tax: 10
        };
        const basePricing = pricing.basePricing || [];

        const regularPrice = basePricing.find((p) => p.category === 'REGULAR')?.price || 500;
        const vipPrice = basePricing.find((p) => p.category === 'VIP')?.price || 1000;
        const premiumPrice = basePricing.find((p) => p.category === 'PREMIUM')?.price || 1500;
        const accessiblePrice = basePricing.find((p) => p.category === 'ACCESSIBLE')?.price || 500;

        setForm({
            title: m.title,
            description: m.description,
            duration: m.duration,
            genreCsv: m.genre.join(", "),
            language: m.language,
            releaseDate: (m.releaseDate || "").slice(0, 10),
            rating: m.rating ?? 0,
            director: m.director,
            castCsv: m.cast.join(", "),
            status: m.status,
            hallcode: m.hallcode,
            currency: pricing.currency || 'LKR',
            regularPrice,
            vipPrice,
            premiumPrice,
            accessiblePrice,
            convenienceFee: pricing.convenienceFee || 50,
            tax: pricing.tax || 10,
            imageFile: null,
            imageType: "poster",
            isPrimaryImage: true,
        });
    }

    function buildPayload(f: MovieForm) {
        return {
            title: f.title.trim(),
            description: f.description.trim(),
            duration: Number(f.duration),
            genre: normalizeCsv(f.genreCsv),
            language: f.language.trim(),
            releaseDate: f.releaseDate,
            rating: Number(f.rating) || 0,
            director: f.director.trim(),
            cast: normalizeCsv(f.castCsv),
            status: f.status,
            hallcode: f.hallcode.trim(),
            showingTimes: showingTimes,
            pricing: {
                currency: f.currency.trim().toUpperCase(),
                basePricing: [
                    { category: 'REGULAR', price: Number(f.regularPrice) },
                    { category: 'VIP', price: Number(f.vipPrice) },
                    { category: 'PREMIUM', price: Number(f.premiumPrice) },
                    { category: 'ACCESSIBLE', price: Number(f.accessiblePrice) }
                ],
                timeSlotPricing: [],
                hallOverrides: [],
                convenienceFee: Number(f.convenienceFee),
                tax: Number(f.tax)
            }
        };
    }

    async function submit() {
        setError("");
        try {
            const payload = buildPayload(form);

            let movieId: string;
            if (editingId) {
                await api(`${MOVIES_PATH}/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                movieId = editingId;
            } else {
                const result = await api(`${MOVIES_PATH}`, {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                // Extract movie ID from response
                movieId = result?.data?._id || result?.data?.id;
            }

            // Upload image if a file was selected
            if (form.imageFile && movieId) {
                const formData = new FormData();
                formData.append('image', form.imageFile);
                formData.append('type', form.imageType);
                formData.append('isPrimary', String(form.isPrimaryImage));

                await axios.post(`${MOVIES_BASE}${MOVIES_PATH}/${movieId}/images`, formData);
            }

            clearForm();
            await loadMovies();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Request failed");
        }
    }

    async function removeMovie(id: string) {
        setError("");
        try {
            await api(`${MOVIES_PATH}/${id}`, { method: "DELETE" });
            await loadMovies();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Delete failed");
        }
    }

    function addShowingTime() {
        if (!showingTimeForm.startDate || !showingTimeForm.endDate || !showingTimeForm.time) {
            setError("Start date, end date, and time are required for showing times");
            return;
        }

        const startDate = new Date(showingTimeForm.startDate);
        const endDate = new Date(showingTimeForm.endDate);

        // Validate that end date is not before start date
        if (endDate < startDate) {
            setError("End date cannot be before start date");
            return;
        }

        // Generate showing times for each date in the range
        const newShowingTimes: ShowingTime[] = [];
        const currentDate = new Date(startDate);

        while (currentDate <= endDate) {
            newShowingTimes.push({
                date: currentDate.toISOString().split('T')[0],
                time: showingTimeForm.time,
                hallId: showingTimeForm.hallId,
                isAvailable: showingTimeForm.isAvailable,
            });

            // Move to next day
            currentDate.setDate(currentDate.getDate() + 1);
        }

        setShowingTimes([...showingTimes, ...newShowingTimes]);
        setShowingTimeForm({
            startDate: "",
            endDate: "",
            time: "",
            hallId: "",
            isAvailable: true,
        });
        setError("");
    }

    function removeShowingTime(index: number) {
        setShowingTimes(showingTimes.filter((_, i) => i !== index));
    }

    const canSubmit = useMemo(() => {
        return (
            form.title.trim() &&
            form.description.trim() &&
            Number(form.duration) > 0 &&
            normalizeCsv(form.genreCsv).length > 0 &&
            form.language.trim() &&
            form.releaseDate &&
            form.director.trim() &&
            normalizeCsv(form.castCsv).length > 0 &&
            form.hallcode.trim()
        );
    }, [form]);

return (
    <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-6xl p-6 space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">Movies</h1>
                <p className="text-sm text-muted-foreground">
                    Add / edit / remove movies • Service:{" "}
                    <span className="font-medium text-foreground">{MOVIES_BASE}</span>
                </p>
            </div>

            {error && (
                <Card className="border-destructive/30">
                    <CardContent className="pt-6 text-sm text-destructive">
                        <b>Error:</b> {error}
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        {isEditing ? "Edit Movie" : "Add Movie"}
                        {isEditing && <Badge variant="secondary">Editing</Badge>}
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Title">
                            <Input
                                value={form.title}
                                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                placeholder="Movie title"
                            />
                        </Field>

                        <Field label="Director">
                            <Input
                                value={form.director}
                                onChange={(e) => setForm((p) => ({ ...p, director: e.target.value }))}
                                placeholder="Director name"
                            />
                        </Field>

                        <Field label="Language">
                            <Input
                                value={form.language}
                                onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                                placeholder="English"
                            />
                        </Field>

                        <Field label="Hall Code">
                            {/* keep as native select (simple + no shadcn dependency) */}
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={form.hallcode}
                                onChange={(e) => setForm((p) => ({ ...p, hallcode: e.target.value }))}
                            >
                                <option value="" disabled>
                                    {hallCodes.length === 0 ? "No hall codes available" : "Select hall code"}
                                </option>
                                {hallCodes.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Duration (minutes)">
                            <Input
                                type="number"
                                min={1}
                                value={form.duration}
                                onChange={(e) => setForm((p) => ({ ...p, duration: Number(e.target.value) }))}
                            />
                        </Field>

                        <Field label="Rating (0-10)">
                            <Input
                                type="number"
                                min={0}
                                max={10}
                                step="0.1"
                                value={form.rating}
                                onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                            />
                        </Field>

                        <Field label="Release Date" full>
                            <Input
                                type="date"
                                value={form.releaseDate}
                                onChange={(e) => setForm((p) => ({ ...p, releaseDate: e.target.value }))}
                            />
                        </Field>

                        <Field label="Status" full>
                            <Select
                                value={form.status}
                                onValueChange={(v) => setForm((p) => ({ ...p, status: v as MovieStatus }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="upcoming">upcoming</SelectItem>
                                    <SelectItem value="now-showing">now-showing</SelectItem>
                                    <SelectItem value="ended">ended</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field label="Genre (comma separated)" full>
                            <Input
                                value={form.genreCsv}
                                onChange={(e) => setForm((p) => ({ ...p, genreCsv: e.target.value }))}
                                placeholder="Action, Drama"
                            />
                        </Field>

                        <Field label="Cast (comma separated)" full>
                            <Input
                                value={form.castCsv}
                                onChange={(e) => setForm((p) => ({ ...p, castCsv: e.target.value }))}
                                placeholder="Actor 1, Actor 2"
                            />
                        </Field>

                        <Field label="Description" full>
                            <Input
                                value={form.description}
                                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                                placeholder="Short description"
                            />
                        </Field>
                    </div>

                    <Separator />

                    {/* Pricing Section */}
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium">Pricing Configuration</h3>
                            <p className="text-xs text-muted-foreground">Set base prices for different seat categories</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field label="Currency">
                                <Input
                                    value={form.currency}
                                    onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                                    placeholder="LKR"
                                    maxLength={3}
                                />
                            </Field>

                            <Field label="Regular Seat Price">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.regularPrice}
                                    onChange={(e) => setForm((p) => ({ ...p, regularPrice: Number(e.target.value) }))}
                                />
                            </Field>

                            <Field label="VIP Seat Price">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.vipPrice}
                                    onChange={(e) => setForm((p) => ({ ...p, vipPrice: Number(e.target.value) }))}
                                />
                            </Field>

                            <Field label="Premium Seat Price">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.premiumPrice}
                                    onChange={(e) => setForm((p) => ({ ...p, premiumPrice: Number(e.target.value) }))}
                                />
                            </Field>

                            <Field label="Accessible Seat Price">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.accessiblePrice}
                                    onChange={(e) => setForm((p) => ({ ...p, accessiblePrice: Number(e.target.value) }))}
                                />
                            </Field>

                            <Field label="Convenience Fee">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.convenienceFee}
                                    onChange={(e) => setForm((p) => ({ ...p, convenienceFee: Number(e.target.value) }))}
                                />
                            </Field>

                            <Field label="Tax (%)">
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.01"
                                    value={form.tax}
                                    onChange={(e) => setForm((p) => ({ ...p, tax: Number(e.target.value) }))}
                                />
                            </Field>
                        </div>
                    </div>

                    <Separator />

                    {/* Image Upload Section */}
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium">Movie Image</h3>
                            <p className="text-xs text-muted-foreground">Upload an image for the movie (optional)</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <Field label="Image File" full>
                                <Input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        setForm((p) => ({ ...p, imageFile: file }));
                                    }}
                                />
                                {form.imageFile && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Selected: {form.imageFile.name} ({(form.imageFile.size / 1024).toFixed(2)} KB)
                                    </p>
                                )}
                            </Field>

                            <Field label="Image Type">
                                <Select
                                    value={form.imageType}
                                    onValueChange={(v) => setForm((p) => ({ ...p, imageType: v as "poster" | "banner" | "thumbnail" | "gallery" }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="poster">Poster</SelectItem>
                                        <SelectItem value="banner">Banner</SelectItem>
                                        <SelectItem value="thumbnail">Thumbnail</SelectItem>
                                        <SelectItem value="gallery">Gallery</SelectItem>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field label="Primary Image">
                                <div className="flex items-center h-10">
                                    <input
                                        type="checkbox"
                                        id="isPrimaryImage"
                                        checked={form.isPrimaryImage}
                                        onChange={(e) => setForm((p) => ({ ...p, isPrimaryImage: e.target.checked }))}
                                        className="h-4 w-4 rounded border-gray-300"
                                    />
                                    <label htmlFor="isPrimaryImage" className="ml-2 text-sm">
                                        Set as primary image
                                    </label>
                                </div>
                            </Field>
                        </div>
                    </div>

                    <Separator />

                    {/* Showing Times Section */}
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium">Showing Times</h3>
                            <p className="text-xs text-muted-foreground">Add showing times for this movie by selecting a date range</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                            <Field label="Start Date">
                                <Input
                                    type="date"
                                    value={showingTimeForm.startDate}
                                    onChange={(e) => setShowingTimeForm((p) => ({ ...p, startDate: e.target.value }))}
                                />
                            </Field>

                            <Field label="End Date">
                                <Input
                                    type="date"
                                    value={showingTimeForm.endDate}
                                    onChange={(e) => setShowingTimeForm((p) => ({ ...p, endDate: e.target.value }))}
                                />
                            </Field>

                            <Field label="Time">
                                <Input
                                    type="time"
                                    value={showingTimeForm.time}
                                    onChange={(e) => setShowingTimeForm((p) => ({ ...p, time: e.target.value }))}
                                />
                            </Field>

                            <Field label="Hall ID (optional)">
                                <Input
                                    value={showingTimeForm.hallId}
                                    onChange={(e) => setShowingTimeForm((p) => ({ ...p, hallId: e.target.value }))}
                                    placeholder="Hall ID"
                                />
                            </Field>

                            <div className="flex items-end">
                                <Button type="button" onClick={addShowingTime} className="w-full">
                                    Add Times
                                </Button>
                            </div>
                        </div>

                        {showingTimes.length > 0 && (
                            <div className="border rounded-md p-3 space-y-2">
                                <p className="text-xs font-medium">Added Showing Times ({showingTimes.length}):</p>
                                <div className="space-y-1 max-h-48 overflow-y-auto">
                                    {showingTimes.map((st, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-xs bg-muted/50 p-2 rounded">
                                                <span>
                                                    {new Date(st.date).toLocaleDateString()} at {st.time}
                                                    {st.hallId && ` (Hall: ${st.hallId})`}
                                                </span>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => removeShowingTime(idx)}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button onClick={submit} disabled={!canSubmit}>
                            {isEditing ? "Save" : "Create"}
                        </Button>
                        <Button variant="secondary" onClick={clearForm}>
                            Clear
                        </Button>
                        <Button variant="outline" onClick={() => { loadMovies(); loadHallCodes(); }}>
                            Refresh
                        </Button>
                    </div>

                    <Separator />

                    <p className="text-xs text-muted-foreground">
                        Required fields are enforced by your schema: title, description, duration, genre, language,
                        releaseDate, director, cast, hallcode.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Movie List</CardTitle>
                    <div className="text-xs text-muted-foreground">
                        {loading ? "Loading..." : `${items.length} movies`}
                    </div>
                </CardHeader>

                <CardContent className="space-y-3">
                    <div className="rounded-md border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Language</TableHead>
                                    <TableHead>Hall</TableHead>
                                    <TableHead>Release</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-muted-foreground">
                                            No movies found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    items.map((m) => {
                                        const id = m.id || m._id || "";
                                        return (
                                            <TableRow key={id}>
                                                <TableCell>
                                                    <div className="font-medium">{m.title}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {m.genre.join(", ")} • {m.duration} min
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">{m.status}</TableCell>
                                                <TableCell className="text-sm">{m.language}</TableCell>
                                                <TableCell className="text-sm">{m.hallcode}</TableCell>
                                                <TableCell className="text-sm">
                                                    {(m.releaseDate || "").slice(0, 10)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex gap-2">
                                                        <Button size="sm" variant="secondary" onClick={() => startEdit(m)}>
                                                            Edit
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => removeMovie(id)}>
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
);
}

function Field({
                   label,
                   full,
                   children,
               }: {
    label: string;
    full?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className={full ? "md:col-span-2 space-y-2" : "space-y-2"}>
            <Label>{label}</Label>
            {children}
        </div>
    );
}