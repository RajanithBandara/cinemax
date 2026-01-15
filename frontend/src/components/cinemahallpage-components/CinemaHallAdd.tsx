"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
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
    hallId: string;
    hallNumber: number;
    hallName: string;
    screenType: ScreenType;
    audioSystem: AudioSystem;
    capacity: number; // if 0 => auto rows*cols
    rows: number;
    cols: number;
    defaultCategory: SeatCategory;
    categoryRules: CategoryRule[];
    accessibleSeats: string; // "A1,A2"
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

async function api(path: string, options: RequestInit = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : await res.text();

    if (!res.ok) {
        const msg =
            typeof data === "string"
                ? data
                : data?.message || data?.error || (Array.isArray(data?.details) ? data.details.join(", ") : "Request failed");
        throw new Error(msg);
    }

    return data;
}

// --------- unknown-safe parsing ----------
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

    // seatLayout may be nested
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

    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState<HallForm>({
        hallId: "",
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
            hallId: f.hallId,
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
        setError("");
        try {
            const method = editingId ? "PUT" : "POST";
            const url = editingId ? `${HALLS_PATH}/${editingId}` : HALLS_PATH;

            await api(url, { method, body: JSON.stringify(buildPayload(form)) });

            setEditingId(null);
            setForm((p) => ({ ...p, hallName: "", capacity: 0 })); // keep other values
            await loadHalls();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Request failed");
        }
    }

    function startEdit(h: Hall) {
        const id = h.id || h._id || null;
        if (!id) return;

        setEditingId(id);
        setForm((p) => ({
            ...p,
            hallId: h.hallId,
            hallNumber: h.hallNumber,
            hallName: h.hallName,
            screenType: (h.screenType || "STANDARD") as ScreenType,
            audioSystem: (h.audioSystem || "STANDARD") as AudioSystem,
            capacity: h.capacity,
            rows: h.seatLayout?.rows ?? p.rows,
            cols: h.seatLayout?.cols ?? p.cols,
            // If your API doesn't return saved rules, we keep current rules as editable defaults.
        }));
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

    const isEditing = Boolean(editingId);

    return (
        <div className="min-h-screen bg-black text-white">
            <div className="mx-auto max-w-5xl p-6 space-y-6">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold">Hall Manager</h1>
                    <p className="text-sm text-zinc-300">
                        Black & white UI • Create halls with VIP/PREMIUM/REGULAR zones.
                    </p>
                </div>

                {error && (
                    <Card className="border-zinc-800 bg-zinc-950">
                        <CardContent className="pt-6 text-sm text-red-300">
                            <b className="text-red-200">Error:</b> {error}
                        </CardContent>
                    </Card>
                )}

                {/* FORM */}
                <Card className="border-zinc-800 bg-zinc-950">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                            {isEditing ? "Edit Hall" : "Add Hall"}
                            {isEditing && <Badge className="ml-3 bg-white text-black">Editing</Badge>}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field label="Cinema ID">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    value={form.hallId}
                                    onChange={(e) => setForm((p) => ({ ...p, hallId: e.target.value }))}
                                    placeholder="ObjectId"
                                />
                            </Field>

                            <Field label="Hall Number">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    type="number"
                                    min={1}
                                    value={form.hallNumber}
                                    onChange={(e) => setForm((p) => ({ ...p, hallNumber: toInt(e.target.value, 1) }))}
                                />
                            </Field>

                            <Field label="Hall Name">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    value={form.hallName}
                                    onChange={(e) => setForm((p) => ({ ...p, hallName: e.target.value }))}
                                    placeholder="Hall A"
                                />
                            </Field>

                            <Field label="Capacity (optional)">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    type="number"
                                    min={0}
                                    value={form.capacity}
                                    onChange={(e) => setForm((p) => ({ ...p, capacity: toInt(e.target.value, 0) }))}
                                    placeholder={`Auto: ${autoCapacity}`}
                                />
                            </Field>

                            <Field label="Rows">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    type="number"
                                    min={1}
                                    value={form.rows}
                                    onChange={(e) => setForm((p) => ({ ...p, rows: toInt(e.target.value, 1) }))}
                                />
                            </Field>

                            <Field label="Cols">
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    type="number"
                                    min={1}
                                    value={form.cols}
                                    onChange={(e) => setForm((p) => ({ ...p, cols: toInt(e.target.value, 1) }))}
                                />
                            </Field>

                            <Field label="Screen Type">
                                <Select value={form.screenType} onValueChange={(v) => setForm((p) => ({ ...p, screenType: v as ScreenType }))}>
                                    <SelectTrigger className="bg-black border-zinc-800 text-white">
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black border-zinc-800 text-white">
                                        {["STANDARD", "IMAX", "DOLBY", "THREE_D", "FOUR_D"].map((x) => (
                                            <SelectItem key={x} value={x} className="focus:bg-zinc-900">
                                                {x}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field label="Audio System">
                                <Select value={form.audioSystem} onValueChange={(v) => setForm((p) => ({ ...p, audioSystem: v as AudioSystem }))}>
                                    <SelectTrigger className="bg-black border-zinc-800 text-white">
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black border-zinc-800 text-white">
                                        {["STANDARD", "DOLBY_ATMOS", "DTS_X"].map((x) => (
                                            <SelectItem key={x} value={x} className="focus:bg-zinc-900">
                                                {x}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field label="Default Category" full>
                                <Select
                                    value={form.defaultCategory}
                                    onValueChange={(v) => setForm((p) => ({ ...p, defaultCategory: v as SeatCategory }))}
                                >
                                    <SelectTrigger className="bg-black border-zinc-800 text-white">
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black border-zinc-800 text-white">
                                        {["REGULAR", "PREMIUM", "VIP"].map((x) => (
                                            <SelectItem key={x} value={x} className="focus:bg-zinc-900">
                                                {x}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field label="Accessible Seats (A1,A2,...)" full>
                                <Input
                                    className="bg-black border-zinc-800 text-white"
                                    value={form.accessibleSeats}
                                    onChange={(e) => setForm((p) => ({ ...p, accessibleSeats: e.target.value }))}
                                    placeholder="A1,A2"
                                />
                            </Field>
                        </div>

                        <Separator className="bg-zinc-800" />

                        {/* RULES */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-medium">Category Rules</div>
                                    <div className="text-xs text-zinc-400">First matching rule wins.</div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        className="bg-white text-black hover:bg-zinc-200"
                                        type="button"
                                        onClick={() => setForm((p) => ({ ...p, categoryRules: [...p.categoryRules, emptyRule("VIP", p.rows, p.cols)] }))}
                                    >
                                        + VIP
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        className="bg-white text-black hover:bg-zinc-200"
                                        type="button"
                                        onClick={() =>
                                            setForm((p) => ({ ...p, categoryRules: [...p.categoryRules, emptyRule("PREMIUM", p.rows, p.cols)] }))
                                        }
                                    >
                                        + PREMIUM
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {form.categoryRules.map((r, idx) => (
                                    <Card key={idx} className="border-zinc-800 bg-black">
                                        <CardContent className="pt-4 space-y-3">
                                            <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
                                                <MiniSelect
                                                    label="Category"
                                                    value={r.category}
                                                    onChange={(v) =>
                                                        setForm((p) => {
                                                            const next = [...p.categoryRules];
                                                            next[idx] = { ...next[idx], category: v as SeatCategory };
                                                            return { ...p, categoryRules: next };
                                                        })
                                                    }
                                                    options={["VIP", "PREMIUM", "REGULAR"]}
                                                />

                                                <MiniNum
                                                    label="Row From"
                                                    value={r.rowFrom}
                                                    min={1}
                                                    max={form.rows}
                                                    onChange={(v) => updateRule(idx, { rowFrom: v })}
                                                />
                                                <MiniNum
                                                    label="Row To"
                                                    value={r.rowTo}
                                                    min={1}
                                                    max={form.rows}
                                                    onChange={(v) => updateRule(idx, { rowTo: v })}
                                                />
                                                <MiniNum
                                                    label="Col From"
                                                    value={r.colFrom}
                                                    min={1}
                                                    max={form.cols}
                                                    onChange={(v) => updateRule(idx, { colFrom: v })}
                                                />
                                                <MiniNum
                                                    label="Col To"
                                                    value={r.colTo}
                                                    min={1}
                                                    max={form.cols}
                                                    onChange={(v) => updateRule(idx, { colTo: v })}
                                                />

                                                <div className="flex items-end">
                                                    <Button
                                                        type="button"
                                                        className="w-full bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                                                        onClick={() => setForm((p) => ({ ...p, categoryRules: p.categoryRules.filter((_, i) => i !== idx) }))}
                                                    >
                                                        Remove
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="text-xs text-zinc-400">
                                                Applies rows <b className="text-white">{r.rowFrom}-{r.rowTo}</b> and cols{" "}
                                                <b className="text-white">{r.colFrom}-{r.colTo}</b>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            <div className="text-sm text-zinc-300">
                                Seats: <b className="text-white">{autoCapacity}</b>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    className="bg-white text-black hover:bg-zinc-200"
                                    onClick={submit}
                                    disabled={!form.hallId || !form.hallName}
                                >
                                    {isEditing ? "Save" : "Create"}
                                </Button>

                                <Button
                                    type="button"
                                    className="bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                                    onClick={() => {
                                        setEditingId(null);
                                        setError("");
                                        setForm((p) => ({ ...p, hallName: "", capacity: 0 }));
                                    }}
                                >
                                    Clear
                                </Button>

                                <Button
                                    type="button"
                                    className="bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                                    onClick={loadHalls}
                                >
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* LIST */}
                <Card className="border-zinc-800 bg-zinc-950">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Existing Halls</CardTitle>
                        <div className="text-xs text-zinc-400">{loading ? "Loading..." : `${items.length} halls`}</div>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border border-zinc-800 overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-zinc-800">
                                        <TableHead className="text-zinc-300">Hall</TableHead>
                                        <TableHead className="text-zinc-300">Cinema</TableHead>
                                        <TableHead className="text-zinc-300">Layout</TableHead>
                                        <TableHead className="text-zinc-300">Capacity</TableHead>
                                        <TableHead className="text-zinc-300 text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.length === 0 ? (
                                        <TableRow className="border-zinc-800">
                                            <TableCell colSpan={5} className="text-zinc-400">
                                                No halls found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        items.map((h) => {
                                            const id = h.id || h._id || "";
                                            return (
                                                <TableRow key={id} className="border-zinc-800">
                                                    <TableCell>
                                                        <div className="font-medium">{h.hallName}</div>
                                                        <div className="text-xs text-zinc-400">#{h.hallNumber}</div>
                                                    </TableCell>
                                                    <TableCell className="text-xs text-zinc-300">{h.hallId}</TableCell>
                                                    <TableCell className="text-xs text-zinc-300">
                                                        {h.seatLayout?.rows ?? "-"} x {h.seatLayout?.cols ?? "-"}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-zinc-300">{h.capacity}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="inline-flex gap-2">
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="bg-white text-black hover:bg-zinc-200"
                                                                onClick={() => startEdit(h)}
                                                            >
                                                                Edit
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                                                                onClick={() => removeHall(id)}
                                                            >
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
            <Label className="text-zinc-200">{label}</Label>
            {children}
        </div>
    );
}

function MiniNum({
    label,
        value,
        min,
        max,
        onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (n: number) => void;
}) {
    return (
        <div className="space-y-2">
            <Label className="text-xs text-zinc-300">{label}</Label>
            <Input
                className="bg-black border-zinc-800 text-white h-9"
                type="number"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(toInt(e.target.value, min))}
            />
        </div>
    );
}

function MiniSelect({
    label,
        value,
        onChange,
        options,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: string[];
}) {
    return (
        <div className="space-y-2">
            <Label className="text-xs text-zinc-300">{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="bg-black border-zinc-800 text-white h-9">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black border-zinc-800 text-white">
                    {options.map((o) => (
                        <SelectItem key={o} value={o} className="focus:bg-zinc-900">
                            {o}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
