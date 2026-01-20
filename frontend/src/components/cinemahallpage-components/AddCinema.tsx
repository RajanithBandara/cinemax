"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Film, Trash2, Plus, AlertTriangle, Search, Pencil, Clapperboard, Settings2, CalendarDays, DollarSign } from "lucide-react";

const MOVIES_BASE = process.env.NEXT_PUBLIC_MOVIES_SERVICE_URL || "http://localhost:4004";
const MOVIES_PATH = "/api/v1/movies";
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
    currency: string;
    regularPrice: number;
    vipPrice: number;
    premiumPrice: number;
    accessiblePrice: number;
    convenienceFee: number;
    tax: number;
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
            const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Request failed";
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
    const status: MovieStatus = statusRaw === "upcoming" || statusRaw === "now-showing" || statusRaw === "ended" ? statusRaw : "upcoming";
    const hallcode = getString(u, "hallcode");
    const rating = getNumber(u, "rating");
    const isActive = typeof u["isActive"] === "boolean" ? (u["isActive"] as boolean) : undefined;
    if (!title || !description || !language || !director || !hallcode) return null;
    if (duration < 1 || genre.length === 0 || cast.length === 0 || !releaseDate) return null;
    return { _id, id, title, description, duration, genre, language, releaseDate, rating, director, cast, status, hallcode, isActive };
}

function normalizeCsv(csv: string) {
    return csv.split(",").map((s) => s.trim()).filter(Boolean);
}

function extractMoviesFromResponse(result: unknown): Movie[] {
    if (!isRecord(result)) return [];
    const data = result["data"];
    return Array.isArray(data) ? (data.map(pickMovie).filter(Boolean) as Movie[]) : [];
}

function extractHallcodes(result: unknown): string[] {
    if (Array.isArray(result)) return result.filter((x) => typeof x === "string") as string[];
    if (!isRecord(result)) return [];
    const d = result["data"] || result["hallcodes"];
    return Array.isArray(d) ? (d.filter((x) => typeof x === "string") as string[]) : [];
}

export default function MovieManagerLight() {
    const [items, setItems] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hallCodes, setHallCodes] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showingTimes, setShowingTimes] = useState<ShowingTime[]>([]);
    const [searchQuery, setSearchQuery] = useState(""); // Search state එකතු කළා
    const [showingTimeForm, setShowingTimeForm] = useState<ShowingTimeForm>({
        startDate: "", endDate: "", time: "", hallId: "", isAvailable: true,
    });
    const [form, setForm] = useState<MovieForm>({
        title: "", description: "", duration: 120, genreCsv: "Action", language: "English", releaseDate: "", rating: 0,
        director: "", castCsv: "", status: "upcoming", hallcode: "", currency: "LKR", regularPrice: 500, vipPrice: 1000,
        premiumPrice: 1500, accessiblePrice: 500, convenienceFee: 50, tax: 10,
    });

    const isEditing = Boolean(editingId);

    async function loadHallCodes() {
        try {
            const response = await axios.get(HALL_CODES_URL);
            setHallCodes(extractHallcodes(response.data));
        } catch { setHallCodes([]); }
    }

    async function loadMovies() {
        setLoading(true);
        setError("");
        try {
            const result = await api(`${MOVIES_PATH}`);
            setItems(extractMoviesFromResponse(result));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load movies");
        } finally { setLoading(false); }
    }

    useEffect(() => { loadMovies(); loadHallCodes(); }, []);

    function clearForm() {
        setEditingId(null); setError(""); setShowingTimes([]);
        setShowingTimeForm({ startDate: "", endDate: "", time: "", hallId: "", isAvailable: true });
        setForm({
            title: "", description: "", duration: 120, genreCsv: "Action", language: "English", releaseDate: "", rating: 0,
            director: "", castCsv: "", status: "upcoming", hallcode: "", currency: "LKR", regularPrice: 500, vipPrice: 1000,
            premiumPrice: 1500, accessiblePrice: 500, convenienceFee: 50, tax: 10,
        });
    }

    function startEdit(m: Movie) {
        const id = m.id || m._id || null;
        if (!id) return;
        setEditingId(id);
        setShowingTimes(m.showingTimes || []);
        const pricing = m.pricing || { currency: 'LKR', basePricing: [], convenienceFee: 50, tax: 10 };
        const basePricing = pricing.basePricing || [];
        setForm({
            title: m.title, description: m.description, duration: m.duration, genreCsv: m.genre.join(", "),
            language: m.language, releaseDate: (m.releaseDate || "").slice(0, 10), rating: m.rating ?? 0,
            director: m.director, castCsv: m.cast.join(", "), status: m.status, hallcode: m.hallcode,
            currency: pricing.currency || 'LKR',
            regularPrice: basePricing.find((p) => p.category === 'REGULAR')?.price || 500,
            vipPrice: basePricing.find((p) => p.category === 'VIP')?.price || 1000,
            premiumPrice: basePricing.find((p) => p.category === 'PREMIUM')?.price || 1500,
            accessiblePrice: basePricing.find((p) => p.category === 'ACCESSIBLE')?.price || 500,
            convenienceFee: pricing.convenienceFee || 50, tax: pricing.tax || 10,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function buildPayload(f: MovieForm) {
        return {
            title: f.title.trim(), description: f.description.trim(), duration: Number(f.duration),
            genre: normalizeCsv(f.genreCsv), language: f.language.trim(), releaseDate: f.releaseDate,
            rating: Number(f.rating) || 0, director: f.director.trim(), cast: normalizeCsv(f.castCsv),
            status: f.status, hallcode: f.hallcode.trim(), showingTimes,
            pricing: {
                currency: f.currency.trim().toUpperCase(),
                basePricing: [
                    { category: 'REGULAR', price: Number(f.regularPrice) },
                    { category: 'VIP', price: Number(f.vipPrice) },
                    { category: 'PREMIUM', price: Number(f.premiumPrice) },
                    { category: 'ACCESSIBLE', price: Number(f.accessiblePrice) }
                ],
                timeSlotPricing: [], hallOverrides: [], convenienceFee: Number(f.convenienceFee), tax: Number(f.tax)
            }
        };
    }

    async function submit() {
        setError("");
        try {
            const payload = buildPayload(form);
            if (editingId) {
                await api(`${MOVIES_PATH}/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
            } else {
                await api(`${MOVIES_PATH}`, { method: "POST", body: JSON.stringify(payload) });
            }
            clearForm(); await loadMovies();
        } catch (e) { setError(e instanceof Error ? e.message : "Request failed"); }
    }

    async function removeMovie(id: string) {
        setError("");
        try {
            await api(`${MOVIES_PATH}/${id}`, { method: "DELETE" });
            await loadMovies();
        } catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    }

    function addShowingTime() {
        if (!showingTimeForm.startDate || !showingTimeForm.endDate || !showingTimeForm.time) {
            setError("Dates and time are required"); return;
        }
        const startDate = new Date(showingTimeForm.startDate);
        const endDate = new Date(showingTimeForm.endDate);
        if (endDate < startDate) { setError("End date cannot be before start date"); return; }
        const newShowingTimes: ShowingTime[] = [];
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            newShowingTimes.push({
                date: currentDate.toISOString().split('T')[0],
                time: showingTimeForm.time, hallId: showingTimeForm.hallId, isAvailable: showingTimeForm.isAvailable,
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        setShowingTimes([...showingTimes, ...newShowingTimes]);
        setShowingTimeForm({ startDate: "", endDate: "", time: "", hallId: "", isAvailable: true });
        setError("");
    }

    function removeShowingTime(index: number) {
        setShowingTimes(showingTimes.filter((_, i) => i !== index));
    }

    // ✅ Search Logic එකතු කළා
    const filteredMovies = items.filter((m) =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.genre.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())) ||
        m.hallcode.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const canSubmit = useMemo(() => {
        const p = buildPayload(form);
        return Boolean(p.title && p.description && p.duration > 0 && p.genre.length > 0 && p.language && p.releaseDate && p.director && p.cast.length > 0 && p.hallcode);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form, showingTimes]);

    return (
        <div className="w-full min-h-screen bg-background p-4 md:p-10 flex flex-col font-sans">
            <div className="max-w-7xl mx-auto w-full flex flex-col space-y-8 text-left">
                
                {/* Header */}
                <div className="border-b pb-4 flex items-end justify-between gap-4 shrink-0">
                    <div className="text-left">
                        <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-primary flex items-center gap-3">
                            <Clapperboard className="size-8 md:size-10 text-primary" /> Movie Management
                        </h1>
                        <p className="text-muted-foreground text-sm md:text-lg mt-1 font-medium text-left">
                            Register movies, set pricing, and schedule showing times.
                        </p>
                    </div>
                    <Badge variant="secondary" className="h-9 px-5 text-sm font-bold bg-white border border-border text-primary shadow-sm rounded-full mb-1">
                        {items.length} Total Movies
                    </Badge>
                </div>

                {/* ✅ Search Bar - දැන් වැඩ කරනවා */}
                <div className="flex justify-center w-full">
                    <div className="relative w-full max-w-lg">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by title, genre or hall code..." 
                            className="pl-11 h-12 rounded-2xl border-border bg-white shadow-sm focus:ring-primary transition-all w-full"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Top Section: Form */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full bg-white rounded-2xl md:rounded-3xl shadow-sm border border-border overflow-hidden">
                    <div className="p-6 md:p-8">
                        <h2 className="text-lg md:text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                            {isEditing ? <Settings2 className="size-5 md:size-6" /> : <Plus className="size-5 md:size-6" />}
                            {isEditing ? "Edit Movie Details" : "Add New Movie"}
                        </h2>
                        
                        {error && (
                            <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                                <AlertTriangle className="size-4"/> {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Field label="Movie Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded-xl h-11" /></Field>
                                    <Field label="Director"><Input value={form.director} onChange={(e) => setForm({ ...form, director: e.target.value })} placeholder="Director" className="rounded-xl h-11" /></Field>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Field label="Language"><Input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} placeholder="English" className="rounded-xl h-11" /></Field>
                                    <Field label="Hall Code">
                                        <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.hallcode} onChange={(e) => setForm({ ...form, hallcode: e.target.value })}>
                                            <option value="">Select Hall</option>
                                            {hallCodes.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </Field>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <Field label="Duration (min)"><Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="rounded-xl h-11" /></Field>
                                    <Field label="Rating"><Input type="number" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="rounded-xl h-11" /></Field>
                                    <Field label="Status">
                                        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as MovieStatus })}>
                                            <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                            <SelectContent><SelectItem value="upcoming">Upcoming</SelectItem><SelectItem value="now-showing">Now Showing</SelectItem><SelectItem value="ended">Ended</SelectItem></SelectContent>
                                        </Select>
                                    </Field>
                                </div>
                                <Field label="Release Date"><Input type="date" value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} className="rounded-xl h-11" /></Field>
                                <Field label="Genres (CSV)"><Input value={form.genreCsv} onChange={(e) => setForm({ ...form, genreCsv: e.target.value })} placeholder="Action, Sci-Fi" className="rounded-xl h-11" /></Field>
                                <Field label="Cast (CSV)"><Input value={form.castCsv} onChange={(e) => setForm({ ...form, castCsv: e.target.value })} placeholder="Actor name" className="rounded-xl h-11" /></Field>
                                <Field label="Description"><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief summary" className="rounded-xl h-11" /></Field>
                            </div>

                            <div className="space-y-6">
                                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                                    <h3 className="text-sm font-bold flex items-center gap-2 text-slate-700 uppercase tracking-wider"><DollarSign className="size-4" /> Pricing ({form.currency})</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Field label="Regular"><Input type="number" value={form.regularPrice} onChange={(e) => setForm({ ...form, regularPrice: Number(e.target.value) })} className="bg-white h-10 rounded-lg" /></Field>
                                        <Field label="VIP"><Input type="number" value={form.vipPrice} onChange={(e) => setForm({ ...form, vipPrice: Number(e.target.value) })} className="bg-white h-10 rounded-lg" /></Field>
                                        <Field label="Premium"><Input type="number" value={form.premiumPrice} onChange={(e) => setForm({ ...form, premiumPrice: Number(e.target.value) })} className="bg-white h-10 rounded-lg" /></Field>
                                        <Field label="Convenience"><Input type="number" value={form.convenienceFee} onChange={(e) => setForm({ ...form, convenienceFee: Number(e.target.value) })} className="bg-white h-10 rounded-lg" /></Field>
                                    </div>
                                </div>

                                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                                    <h3 className="text-sm font-bold flex items-center gap-2 text-slate-700 uppercase tracking-wider"><CalendarDays className="size-4" /> Schedule Times</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Start</Label><Input type="date" value={showingTimeForm.startDate} onChange={(e) => setShowingTimeForm({ ...showingTimeForm, startDate: e.target.value })} className="bg-white h-9 text-xs" /></div>
                                        <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">End</Label><Input type="date" value={showingTimeForm.endDate} onChange={(e) => setShowingTimeForm({ ...showingTimeForm, endDate: e.target.value })} className="bg-white h-9 text-xs" /></div>
                                        <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Time</Label><Input type="time" value={showingTimeForm.time} onChange={(e) => setShowingTimeForm({ ...showingTimeForm, time: e.target.value })} className="bg-white h-9 text-xs" /></div>
                                        <div className="flex items-end"><Button type="button" onClick={addShowingTime} size="sm" className="w-full h-9 bg-slate-800 text-white">+ Add Range</Button></div>
                                    </div>
                                    {showingTimes.length > 0 && (
                                        <div className="max-h-32 overflow-y-auto border rounded-xl bg-white p-2 space-y-1 mt-3">
                                            {showingTimes.map((st, i) => (
                                                <div key={i} className="flex items-center justify-between text-[11px] p-2 bg-slate-50 rounded-lg border border-slate-100">
                                                    <span>{st.date} • {st.time}</span>
                                                    <button onClick={() => removeShowingTime(i)} className="text-red-500 hover:text-red-700"><Trash2 className="size-3" /></button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end border-t pt-6 mt-8">
                            <Button variant="outline" onClick={clearForm} className="h-12 px-8 rounded-xl border-slate-300">Clear</Button>
                            <Button onClick={submit} disabled={!canSubmit} className="h-12 px-12 font-bold rounded-xl bg-primary hover:bg-slate-800 text-white transition-colors">
                                {loading ? "Saving..." : isEditing ? "Update Movie" : "Create Movie"}
                            </Button>
                        </div>
                    </div>
                </motion.div>

                {/* Bottom Section: List */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full bg-white rounded-2xl md:rounded-3xl shadow-sm border border-border overflow-hidden">
                    <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Film className="size-5 text-slate-800" /> Movie Directory</h2>
                        <Badge variant="outline" className="font-semibold">{filteredMovies.length} Found</Badge>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <Table className="w-full border-collapse">
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead className="pl-8">Movie Info</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Hall</TableHead>
                                    <TableHead>Release</TableHead>
                                    <TableHead className="text-right pr-8">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredMovies.length === 0 ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-20 text-slate-400 italic">No movies found matching your search.</TableCell></TableRow>
                                ) : (
                                    filteredMovies.map((m) => {
                                        const id = m.id || m._id || "";
                                        return (
                                            <TableRow key={id} className="group border-b border-border hover:bg-muted/40 transition-all duration-200">
                                                <TableCell className="py-5 px-8">
                                                    <div className="flex flex-col text-left">
                                                        <span className="font-bold text-sm md:text-base text-primary">{m.title}</span>
                                                        <span className="text-xs text-muted-foreground mt-1">{m.genre.join(", ")} • {m.duration} min</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-5"><Badge variant="secondary" className="capitalize text-[10px]">{m.status}</Badge></TableCell>
                                                <TableCell className="py-5 text-sm font-medium">{m.hallcode}</TableCell>
                                                <TableCell className="py-5 text-sm text-muted-foreground">{m.releaseDate.slice(0, 10)}</TableCell>
                                                <TableCell className="text-right py-5 px-8">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" size="icon" onClick={() => startEdit(m)} className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Pencil className="size-4" /></Button>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-slate-400 hover:text-destructive hover:bg-danger-bg rounded-xl"><Trash2 className="size-4" /></Button></AlertDialogTrigger>
                                                            <AlertDialogContent className="rounded-[28px] p-8 border-none shadow-2xl bg-white text-center">
                                                                <AlertDialogHeader className="flex flex-col items-center justify-center space-y-4">
                                                                    <div className="p-4 bg-danger-bg rounded-full ring-8 ring-red-50/50"><AlertTriangle className="size-8 text-destructive" /></div>
                                                                    <div className="space-y-2"><AlertDialogTitle className="text-2xl font-bold text-primary text-center">Confirm Deletion</AlertDialogTitle><AlertDialogDescription className="text-muted-foreground text-center">Remove <span className="font-bold text-primary">{m.title}</span>? This cannot be undone.</AlertDialogDescription></div>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter className="mt-8 flex gap-3">
                                                                    <AlertDialogCancel className="flex-1 h-12 rounded-2xl border-border bg-white text-slate-600 font-semibold m-0 transition-all">Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => removeMovie(id)} className="flex-1 h-12 rounded-2xl bg-destructive hover:bg-red-700 text-white font-semibold m-0 transition-all">Yes, Delete</AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-2 text-left">
            <Label className="text-slate-700 font-bold text-xs uppercase tracking-tight pl-1 text-left">{label}</Label>
            {children}
        </div>
    );
}