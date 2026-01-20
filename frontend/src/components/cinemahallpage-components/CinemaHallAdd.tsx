"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator"; 
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Armchair, Trash2, Plus, AlertTriangle, Pencil, MonitorPlay, Settings2, Search } from "lucide-react"; 

const API_BASE = "http://localhost:4003";
const HALLS_PATH = "/api/halls";

type SeatCategory = "REGULAR" | "PREMIUM" | "VIP";
type ScreenType = "STANDARD" | "IMAX" | "DOLBY" | "THREE_D" | "FOUR_D";
type AudioSystem = "STANDARD" | "DOLBY_ATMOS" | "DTS_X";

type CategoryRule = {
    category: SeatCategory;
    rowFrom: number;
    rowTo: number;
    colFrom: number;
    colTo: number;
};

type Hall = {
    _id?: string;
    id?: string;
    hallId: string;
    hallNumber: number;
    hallName: string;
    screenType?: ScreenType;
    audioSystem?: AudioSystem;
    capacity: number;
    seatLayout?: { rows: number; cols: number };
};

type HallForm = {
    hallNumber: number;
    hallName: string;
    screenType: ScreenType;
    audioSystem: AudioSystem;
    capacity: number;
    rows: number;
    cols: number;
    defaultCategory: SeatCategory;
    categoryRules: CategoryRule[];
    accessibleSeats: string;
};

function toInt(v: unknown, fallback = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function normalizeSeatLabels(input: string) {
    return input
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
}

async function api(path: string, options: { method?: string; data?: unknown } = {}) {
    try {
        const response = await axios({
            url: `${API_BASE}${path}`,
            method: options.method || "GET",
            data: options.data,
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const msg =
                error.response?.data?.message ||
                error.response?.data?.error ||
                (Array.isArray(error.response?.data?.details)
                    ? error.response.data.details.join(", ")
                    : error.message || "Request failed");
            throw new Error(msg);
        }
        throw error;
    }
}

function isRecord(x: unknown): x is Record<string, unknown> {
    return typeof x === "object" && x !== null;
}
function getString(x: Record<string, unknown>, k: string) {
    return typeof x[k] === "string" ? (x[k] as string) : "";
}
function getNumber(x: Record<string, unknown>, k: string) {
    return typeof x[k] === "number" ? (x[k] as number) : toInt(x[k], 0);
}

function pickHall(u: unknown): Hall | null {
    if (!isRecord(u)) return null;
    const hallId = getString(u, "hallId");
    const hallName = getString(u, "hallName");
    const hallNumber = getNumber(u, "hallNumber");
    const capacity = getNumber(u, "capacity");
    const _id = getString(u, "_id");
    const id = getString(u, "id");

    let seatLayout: Hall["seatLayout"] | undefined = undefined;
    const sl = u["seatLayout"];
    if (isRecord(sl)) {
        const rows = getNumber(sl, "rows");
        const cols = getNumber(sl, "cols");
        if (rows > 0 && cols > 0) seatLayout = { rows, cols };
    }

    if (!hallId || !hallName || hallNumber < 1 || capacity < 1) return null;

    const screenType = getString(u, "screenType") as ScreenType;
    const audioSystem = getString(u, "audioSystem") as AudioSystem;

    return {
        _id: _id || undefined,
        id: id || undefined,
        hallId,
        hallNumber,
        hallName,
        screenType: screenType || undefined,
        audioSystem: audioSystem || undefined,
        capacity,
        seatLayout,
    };
}

function emptyRule(category: SeatCategory, rows: number, cols: number): CategoryRule {
    return { category, rowFrom: 1, rowTo: Math.min(2, rows), colFrom: 1, colTo: cols };
}

export default function HallManagerBW() {
    const [items, setItems] = useState<Hall[]>([]);
    const [loading, setLoading] = useState(false); 
    const [error, setError] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState(""); // ✅ Search State එකතු කළා

    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState<HallForm>({
        hallNumber: 1,
        hallName: "",
        screenType: "STANDARD",
        audioSystem: "STANDARD",
        capacity: 0,
        rows: 10,
        cols: 12,
        defaultCategory: "REGULAR",
        categoryRules: [
            { category: "VIP", rowFrom: 1, rowTo: 2, colFrom: 1, colTo: 12 },
            { category: "PREMIUM", rowFrom: 3, rowTo: 5, colFrom: 1, colTo: 12 },
        ],
        accessibleSeats: "A1,A2",
    });

    const autoCapacity = useMemo(() => Math.max(1, toInt(form.rows, 1) * toInt(form.cols, 1)), [form.rows, form.cols]);

    async function loadHalls() {
        setLoading(true);
        setError("");
        try {
            const result = await api(HALLS_PATH);
            const rawItems: unknown[] = Array.isArray(result?.items) ? result.items : Array.isArray(result) ? result : [];
            const parsed = rawItems.map(pickHall).filter(Boolean) as Hall[];
            setItems(parsed);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load halls");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadHalls();
    }, []);

    function buildPayload(f: HallForm) {
        const rows = toInt(f.rows, 1);
        const cols = toInt(f.cols, 1);
        const capacity = toInt(f.capacity, 0) || rows * cols;

        return {
            hallNumber: toInt(f.hallNumber, 1),
            hallName: f.hallName,
            screenType: f.screenType,
            audioSystem: f.audioSystem,
            capacity,
            seatLayout: {
                rows,
                cols,
                defaultCategory: f.defaultCategory,
                categoryRules: (f.categoryRules || []).map((r) => ({
                    category: r.category,
                    rowFrom: toInt(r.rowFrom, 1),
                    rowTo: toInt(r.rowTo, 1),
                    colFrom: toInt(r.colFrom, 1),
                    colTo: toInt(r.colTo, 1),
                })),
                accessibleSeats: normalizeSeatLabels(f.accessibleSeats),
            },
        };
    }

    async function submit() {
        setLoading(true);
        setError("");
        try {
            const method = editingId ? "PUT" : "POST";
            const url = editingId ? `${HALLS_PATH}/${editingId}` : HALLS_PATH;
            await api(url, { method, data: buildPayload(form) });
            setEditingId(null);
            setForm((p) => ({ ...p, hallName: "", capacity: 0 }));
            await loadHalls();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Request failed");
        } finally {
            setLoading(false);
        }
    }

    function startEdit(h: Hall) {
        const id = h.id || h._id || null;
        if (!id) return;
        setEditingId(id);
        setForm((p) => ({
            ...p,
            hallNumber: h.hallNumber,
            hallName: h.hallName,
            screenType: (h.screenType || "STANDARD") as ScreenType,
            audioSystem: (h.audioSystem || "STANDARD") as AudioSystem,
            capacity: h.capacity,
            rows: h.seatLayout?.rows ?? p.rows,
            cols: h.seatLayout?.cols ?? p.cols,
        }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function removeHall(id: string) {
        setError("");
        try {
            await api(`${HALLS_PATH}/${id}`, { method: "DELETE" });
            await loadHalls();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Delete failed");
        }
    }

    function updateRule(idx: number, patch: Partial<CategoryRule>) {
        setForm((p) => {
            const next = [...p.categoryRules];
            next[idx] = { ...next[idx], ...patch };
            return { ...p, categoryRules: next };
        });
    }

    // ✅ Search Logic - Hall Name හෝ Hall ID අනුව filter කිරීම
    const filteredHalls = items.filter((h) =>
        h.hallName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.hallId.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const isEditing = Boolean(editingId);

    return (
        <div className="w-full min-h-screen bg-background p-4 md:p-10 flex flex-col font-sans">
            <div className="max-w-7xl mx-auto w-full flex flex-col space-y-8 text-left">
                
                {/* Header */}
                <div className="border-b pb-4 flex items-end justify-between gap-4 shrink-0">
                    <div className="text-left">
                        <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-primary flex items-center gap-3">
                            <Armchair className="size-8 md:size-10 text-primary" /> Cinema Hall Manager
                        </h1>
                        <p className="text-muted-foreground text-sm md:text-lg mt-1 font-medium">
                            Create and manage cinema halls with customized layouts.
                        </p>
                    </div>
                    <Badge variant="secondary" className="h-9 px-5 text-sm font-bold bg-white border border-border text-primary shadow-sm rounded-full mb-1">
                        {items.length} Total Halls
                    </Badge>
                </div>

                {/* ✅ SEARCH BAR SECTION */}
                <div className="flex justify-center w-full">
                    <div className="relative w-full max-w-lg">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search by hall name or ID..." 
                            className="pl-11 h-12 rounded-2xl border-border bg-white shadow-sm focus:ring-primary transition-all w-full"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-col space-y-8">
                    
                    {/* ADD/EDIT FORM SECTION */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="w-full bg-white rounded-2xl md:rounded-3xl shadow-sm border border-border p-6 md:p-8 space-y-6"
                    >
                        <h2 className="text-lg md:text-xl font-bold text-slate-800 flex items-center gap-2">
                            {isEditing ? <Settings2 className="size-5" /> : <Plus className="size-5" />}
                            {isEditing ? "Edit Hall Configuration" : "Add New Cinema Hall"}
                        </h2>

                        {error && (
                            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                                <AlertTriangle className="size-4" /> <b>Error:</b> {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field label="Hall Number">
                                    <Input type="number" min={1} value={form.hallNumber} onChange={(e) => setForm((p) => ({ ...p, hallNumber: toInt(e.target.value, 1) }))} className="rounded-xl h-11" />
                                </Field>
                                <Field label="Hall Name">
                                    <Input value={form.hallName} onChange={(e) => setForm((p) => ({ ...p, hallName: e.target.value }))} placeholder="e.g. Hall Alpha" className="rounded-xl h-11" />
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <Field label="Rows">
                                    <Input type="number" min={1} value={form.rows} onChange={(e) => setForm((p) => ({ ...p, rows: toInt(e.target.value, 1) }))} className="rounded-xl h-11" />
                                </Field>
                                <Field label="Cols">
                                    <Input type="number" min={1} value={form.cols} onChange={(e) => setForm((p) => ({ ...p, cols: toInt(e.target.value, 1) }))} className="rounded-xl h-11" />
                                </Field>
                                <Field label="Capacity">
                                    <Input type="number" min={0} value={form.capacity} onChange={(e) => setForm((p) => ({ ...p, capacity: toInt(e.target.value, 0) }))} placeholder={`Auto: ${autoCapacity}`} className="rounded-xl h-11" />
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field label="Screen Type">
                                    <Select value={form.screenType} onValueChange={(v) => setForm((p) => ({ ...p, screenType: v as ScreenType }))}>
                                        <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {["STANDARD", "IMAX", "DOLBY", "THREE_D", "FOUR_D"].map((x) => (<SelectItem key={x} value={x}>{x}</SelectItem>))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                                <Field label="Audio System">
                                    <Select value={form.audioSystem} onValueChange={(v) => setForm((p) => ({ ...p, audioSystem: v as AudioSystem }))}>
                                        <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {["STANDARD", "DOLBY_ATMOS", "DTS_X"].map((x) => (<SelectItem key={x} value={x}>{x}</SelectItem>))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </div>
                        </div>

                        <Separator className="bg-slate-200" />

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label className="font-bold text-slate-700">Seating Category Rules</Label>
                                <div className="flex gap-2">
                                    <Button type="button" size="sm" variant="outline" onClick={() => setForm((p) => ({ ...p, categoryRules: [...p.categoryRules, emptyRule("VIP", p.rows, p.cols)] }))} className="h-8 text-xs">+ VIP</Button>
                                    <Button type="button" size="sm" variant="outline" onClick={() => setForm((p) => ({ ...p, categoryRules: [...p.categoryRules, emptyRule("PREMIUM", p.rows, p.cols)] }))} className="h-8 text-xs">+ PREMIUM</Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
                                {form.categoryRules.map((r, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Badge variant="outline" className="uppercase font-bold text-[10px]">{r.category}</Badge>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => setForm((p) => ({ ...p, categoryRules: p.categoryRules.filter((_, i) => i !== idx) }))} className="h-6 w-6 text-red-500 hover:bg-red-50"><Trash2 className="size-3" /></Button>
                                        </div>
                                        <div className="grid grid-cols-4 gap-2">
                                            <MiniNum label="R-From" value={r.rowFrom} min={1} max={form.rows} onChange={(v) => updateRule(idx, { rowFrom: v })} />
                                            <MiniNum label="R-To" value={r.rowTo} min={1} max={form.rows} onChange={(v) => updateRule(idx, { rowTo: v })} />
                                            <MiniNum label="C-From" value={r.colFrom} min={1} max={form.cols} onChange={(v) => updateRule(idx, { colFrom: v })} />
                                            <MiniNum label="C-To" value={r.colTo} min={1} max={form.cols} onChange={(v) => updateRule(idx, { colTo: v })} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator className="bg-slate-200" />

                        <div className="flex flex-col sm:flex-row gap-6">
                            <div className="flex-1">
                                <Field label="Accessible Seats (e.g. A1, A2)">
                                    <Input value={form.accessibleSeats} onChange={(e) => setForm((p) => ({ ...p, accessibleSeats: e.target.value }))} className="rounded-xl h-11" />
                                </Field>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t">
                            <Button onClick={submit} className="flex-1 h-12 font-bold rounded-xl bg-primary hover:bg-slate-800 transition-colors" disabled={loading || !form.hallName || form.hallNumber < 1}>
                                {loading ? "Processing..." : isEditing ? "Save Changes" : "Create Cinema Hall"}
                            </Button>
                            <Button variant="outline" onClick={() => { setEditingId(null); setError(""); setForm((p) => ({ ...p, hallName: "", capacity: 0 })); }} className="h-12 px-6 rounded-xl border-slate-300">
                                Clear
                            </Button>
                        </div>
                    </motion.div>

                    {/* REGISTERED HALLS SECTION - Uses filteredHalls */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="w-full bg-white rounded-2xl md:rounded-3xl shadow-sm border border-border overflow-hidden"
                    >
                        <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <MonitorPlay className="size-5" /> Registered Halls
                            </h2>
                            <div className="flex gap-2">
                                <Badge variant="outline" className="font-semibold">{filteredHalls.length} Found</Badge>
                                <Button variant="ghost" size="sm" onClick={loadHalls} className="text-primary font-bold hover:bg-slate-100">Refresh</Button>
                            </div>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow>
                                        <TableHead className="pl-8">Hall Details</TableHead>
                                        <TableHead>Seating Layout</TableHead>
                                        <TableHead>Technical Specs</TableHead>
                                        <TableHead className="text-right pr-8">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredHalls.length === 0 ? (
                                        <TableRow><TableCell colSpan={4} className="text-center py-20 text-slate-400 italic">No matching halls found.</TableCell></TableRow>
                                    ) : (
                                        filteredHalls.map((h) => (
                                            <TableRow key={h.id || h._id} className="group border-b border-border hover:bg-muted/40 transition-all duration-200">
                                                <TableCell className="py-5 pl-8">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-primary">{h.hallName}</span>
                                                        <span className="text-xs text-muted-foreground">Number: #{h.hallNumber} | ID: {h.hallId}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{h.capacity} Total Seats</span>
                                                        <span className="text-xs text-muted-foreground">{h.seatLayout?.rows} Rows x {h.seatLayout?.cols} Columns</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-1">
                                                        <Badge variant="secondary" className="w-fit text-[9px] px-1.5 py-0">{h.screenType}</Badge>
                                                        <span className="text-[10px] text-muted-foreground uppercase">{h.audioSystem}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right pr-8">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" size="icon" onClick={() => startEdit(h)} className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Pencil className="size-4" /></Button>
                                                        <Button variant="ghost" size="icon" onClick={() => removeHall(h.id || h._id || "")} className="text-slate-400 hover:text-destructive hover:bg-red-50 rounded-xl transition-all"><Trash2 className="size-4" /></Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </motion.div>

                </div>
            </div>
        </div>
    );
}

// --- Helper UI Components ---

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
    return (
        <div className={`${full ? "md:col-span-2" : ""} space-y-2 text-left`}>
            <Label className="text-slate-700 font-bold text-xs uppercase tracking-tight pl-1">{label}</Label>
            {children}
        </div>
    );
}

function MiniNum({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
    return (
        <div className="space-y-1">
            <Label className="text-[9px] font-bold uppercase text-slate-500 pl-0.5">{label}</Label>
            <Input type="number" min={min} max={max} value={value} onChange={(e) => onChange(toInt(e.target.value, min))} className="h-8 text-xs rounded-lg bg-white" />
        </div>
    );
}