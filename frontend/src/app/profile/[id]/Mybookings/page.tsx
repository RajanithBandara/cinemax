'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
    CalendarDays,
    Clock,
    Film,
    Ticket,
    Armchair,
    RefreshCcw,
    Search,
    Filter,
    Download,
    Eye,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

type BookingStatus = string;

type Booking = {
    bookingNumber: string;
    movieTitle: string;
    showDate: string;
    showTime: string;
    seats: string[];
    totalAmount: number;
    bookingStatus: BookingStatus;
};

const PAYMENT_BASE = process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || 'http://localhost:4006';

function decodeJwtPayload(token: string): any | null {
    try {
        const part = token.split('.')[1];
        if (!part) return null;

        const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');

        const json = atob(padded);
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function formatMoney(amount: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

function formatTime(timeStr: string) {
    const parts = timeStr?.split(':');
    if (!parts?.length) return timeStr;
    const h = Number(parts[0]);
    const m = parts[1] ?? '00';
    if (!Number.isFinite(h)) return timeStr;

    const ampm = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 || 12;
    return `${hh}:${m} ${ampm}`;
}

function statusBadgeClass(status: string) {
    const s = (status || '').toLowerCase();

    if (s.includes('confirm') || s.includes('paid') || s.includes('success') || s.includes('completed')) {
        return 'bg-emerald-600 text-white hover:bg-emerald-600';
    }
    if (s.includes('pending') || s.includes('hold') || s.includes('processing')) {
        return 'bg-amber-500 text-white hover:bg-amber-500';
    }
    if (s.includes('cancel') || s.includes('fail') || s.includes('expire')) {
        return 'bg-rose-600 text-white hover:bg-rose-600';
    }
    return 'bg-slate-700 text-white hover:bg-slate-700';
}

export default function MyBookingsPage() {
    const router = useRouter();

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [downloadingTicket, setDownloadingTicket] = useState<string | null>(null);
    const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null);

    const [customerId, setCustomerId] = useState<string>('');

    // UI state
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'AMOUNT_DESC'>('NEWEST');

    useEffect(() => {
        const token = localStorage.getItem('auth-token');
        if (!token) {
            router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
            return;
        }

        const payload = decodeJwtPayload(token);
        if (!payload) {
            console.error('Failed to decode token');
            router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
            return;
        }

        const uid = payload.userId || payload.id || payload._id;
        if (!uid) {
            console.error('Token payload missing userId/id/_id:', payload);
            router.push('/signin?redirect=' + encodeURIComponent(window.location.pathname));
            return;
        }

        setCustomerId(String(uid));
    }, [router]);

    const BOOKING_SERVICE_URL = useMemo(
        () => process.env.NEXT_PUBLIC_BOOKING_SERVICE_URL || 'http://localhost:4005',
        []
    );

    const fetchBookings = async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            setError(null);

            if (!customerId) return;

            const response = await axios.get(`${BOOKING_SERVICE_URL}/api/simple-bookings/user/${customerId}`);

            if (response.data?.success) {
                setBookings(Array.isArray(response.data.data) ? response.data.data : []);
            } else {
                setError(response.data?.message || 'Failed to fetch bookings');
            }
        } catch (err: any) {
            console.error('Error fetching bookings:', err);
            setError(
                axios.isAxiosError(err)
                    ? err.response?.data?.message || err.message
                    : err instanceof Error
                        ? err.message
                        : 'An error occurred while fetching bookings'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBookings(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [customerId]);

    // Download Ticket Handler
    const handleDownloadTicket = async (bookingNumber: string) => {
        try {
            setDownloadingTicket(bookingNumber);
            console.log(`🎫 Downloading ticket for booking: ${bookingNumber}`);
            
            const response = await axios.get(
                `${PAYMENT_BASE}/api/tickets/download/${bookingNumber}`,
                { 
                    responseType: 'blob',
                    timeout: 30000
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CinemaX_Ticket_${bookingNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            console.log('✅ Ticket downloaded successfully');
        } catch (error: any) {
            console.error('❌ Error downloading ticket:', error);
            alert(
                error.response?.data?.message || 
                error.message || 
                'Failed to download ticket. Please try again.'
            );
        } finally {
            setDownloadingTicket(null);
        }
    };

    // Download Invoice Handler
    const handleDownloadInvoice = async (bookingNumber: string) => {
        try {
            setDownloadingInvoice(bookingNumber);
            console.log(`📄 Downloading invoice for booking: ${bookingNumber}`);
            
            const response = await axios.get(
                `${PAYMENT_BASE}/api/invoices/download/${bookingNumber}`,
                { 
                    responseType: 'blob',
                    timeout: 30000
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CinemaX_Invoice_${bookingNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            console.log('✅ Invoice downloaded successfully');
        } catch (error: any) {
            console.error('❌ Error downloading invoice:', error);
            alert(
                error.response?.data?.message || 
                error.message || 
                'Failed to download invoice. Please try again.'
            );
        } finally {
            setDownloadingInvoice(null);
        }
    };

    const statuses = useMemo(() => {
        const s = new Set<string>();
        bookings.forEach((b) => {
            if (b.bookingStatus) s.add(b.bookingStatus);
        });
        return Array.from(s).sort((a, b) => a.localeCompare(b));
    }, [bookings]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();

        const items = bookings.filter((b) => {
            const matchesQuery =
                !q ||
                `${b.movieTitle} ${b.bookingNumber} ${(b.seats || []).join(' ')} ${b.bookingStatus}`
                    .toLowerCase()
                    .includes(q);

            const matchesStatus = statusFilter === 'ALL' || (b.bookingStatus || '').toLowerCase() === statusFilter.toLowerCase();

            return matchesQuery && matchesStatus;
        });

        items.sort((a, b) => {
            const da = new Date(a.showDate).getTime();
            const db = new Date(b.showDate).getTime();

            if (sortBy === 'NEWEST') return (Number.isFinite(db) ? db : 0) - (Number.isFinite(da) ? da : 0);
            if (sortBy === 'OLDEST') return (Number.isFinite(da) ? da : 0) - (Number.isFinite(db) ? db : 0);
            if (sortBy === 'AMOUNT_DESC') return (b.totalAmount ?? 0) - (a.totalAmount ?? 0);
            return 0;
        });

        return items;
    }, [bookings, query, statusFilter, sortBy]);

    const totalSpent = useMemo(() => filtered.reduce((sum, b) => sum + (b.totalAmount || 0), 0), [filtered]);

    if (loading) {
        return (
            <div className="min-h-[70vh] bg-background p-6">
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <div className="h-8 w-48 bg-slate-200 rounded-full animate-pulse mb-2" />
                            <div className="h-4 w-72 bg-slate-200 rounded-full animate-pulse" />
                        </div>
                        <div className="h-10 w-28 bg-slate-200 rounded-2xl animate-pulse" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white border border-border rounded-2xl p-4 shadow-sm">
                                <div className="h-5 w-3/4 bg-slate-200 rounded-full animate-pulse mb-3" />
                                <div className="h-4 w-1/2 bg-slate-200 rounded-full animate-pulse mb-2" />
                                <div className="h-4 w-2/3 bg-slate-200 rounded-full animate-pulse mb-2" />
                                <div className="h-10 w-full bg-slate-200 rounded-xl animate-pulse mt-4" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[70vh] bg-background p-6">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Card className="rounded-2xl border border-rose-200 bg-rose-50">
                        <CardHeader>
                            <CardTitle className="text-rose-800">Couldn't load your bookings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-rose-700 text-sm">{error}</p>
                            <div className="flex gap-2">
                                <Button onClick={() => fetchBookings(true)} className="rounded-xl">
                                    Try Again
                                </Button>
                                <Button variant="outline" className="rounded-xl" onClick={() => router.push('/movies')}>
                                    Browse Movies
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
                            <Ticket className="w-7 h-7 md:w-9 md:h-9 text-slate-900" />
                            My Bookings
                        </h1>
                        <p className="text-slate-600 mt-1 font-medium">
                            View and download your tickets, invoices, and booking details.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="px-4 h-10 rounded-2xl bg-white border border-border shadow-sm flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-800">{filtered.length}</span>
                            <span className="text-sm text-slate-500">Bookings</span>
                            <span className="mx-2 h-4 w-px bg-slate-200" />
                            <span className="text-sm text-slate-500">Total</span>
                            <span className="text-sm font-bold text-slate-800">{formatMoney(totalSpent)}</span>
                        </div>

                        <Button
                            onClick={() => fetchBookings(true)}
                            className="h-10 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-sm"
                            disabled={refreshing}
                        >
                            <RefreshCcw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                            {refreshing ? 'Refreshing' : 'Refresh'}
                        </Button>
                    </div>
                </div>

                {/* Controls */}
                <Card className="rounded-2xl border border-border bg-white shadow-sm">
                    <CardContent className="p-4 md:p-5">
                        <div className="flex flex-col md:flex-row gap-3 md:items-center">
                            {/* Search */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <Input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search by movie, booking number, seats, status..."
                                    className="pl-9 rounded-2xl bg-white"
                                />
                            </div>

                            {/* Status filter */}
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Filter className="w-4 h-4" />
                                    <span className="text-sm font-semibold">Status</span>
                                </div>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="h-10 rounded-2xl bg-white border border-border px-3 text-sm font-semibold text-slate-700 shadow-sm"
                                >
                                    <option value="ALL">All</option>
                                    {statuses.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Sort */}
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-600">Sort</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    className="h-10 rounded-2xl bg-white border border-border px-3 text-sm font-semibold text-slate-700 shadow-sm"
                                >
                                    <option value="NEWEST">Newest</option>
                                    <option value="OLDEST">Oldest</option>
                                    <option value="AMOUNT_DESC">Amount (High → Low)</option>
                                </select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Empty state */}
                {filtered.length === 0 ? (
                    <Card className="rounded-3xl border border-dashed border-slate-300 bg-white">
                        <CardContent className="p-10 text-center space-y-4">
                            <Film className="w-12 h-12 mx-auto text-slate-300" />
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">No bookings found</h2>
                                <p className="text-slate-600 mt-1">
                                    Try clearing filters or book a movie to see tickets here.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2 justify-center">
                                <Button className="rounded-2xl bg-slate-900 hover:bg-slate-800" onClick={() => router.push('/movies')}>
                                    Browse Movies
                                </Button>
                                <Button
                                    variant="outline"
                                    className="rounded-2xl"
                                    onClick={() => {
                                        setQuery('');
                                        setStatusFilter('ALL');
                                        setSortBy('NEWEST');
                                    }}
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    // Cards grid
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filtered.map((b) => (
                            <Card
                                key={b.bookingNumber}
                                className="rounded-2xl border border-border bg-white shadow-sm hover:shadow-md transition-shadow"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <CardTitle className="text-base md:text-lg font-extrabold text-slate-900 line-clamp-2 flex items-center gap-2">
                                                <Film className="w-4 h-4 text-slate-700" />
                                                {b.movieTitle}
                                            </CardTitle>
                                            <p className="text-xs text-slate-500 mt-1">
                                                Booking No: <span className="font-semibold text-slate-700">{b.bookingNumber}</span>
                                            </p>
                                        </div>

                                        <Badge className={`rounded-xl px-3 py-1 text-xs font-bold ${statusBadgeClass(b.bookingStatus)}`}>
                                            {b.bookingStatus}
                                        </Badge>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <CalendarDays className="w-4 h-4 text-slate-500" />
                                            <span className="font-medium">{formatDate(b.showDate)}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-700 justify-end">
                                            <Clock className="w-4 h-4 text-slate-500" />
                                            <span className="font-medium">{formatTime(b.showTime)}</span>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-2 text-slate-700">
                                            <Armchair className="w-4 h-4 text-slate-500 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-slate-500 font-semibold">Seats</p>
                                                <p className="text-sm font-bold text-slate-900 break-words">
                                                    {(b.seats || []).join(', ')}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-xs text-slate-500 font-semibold">Total</p>
                                            <p className="text-lg font-extrabold text-slate-900">
                                                {formatMoney(b.totalAmount || 0)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Download Buttons */}
                                    <div className="pt-2 space-y-2">
                                        <Button
                                            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white w-full"
                                            onClick={() => handleDownloadTicket(b.bookingNumber)}
                                            disabled={downloadingTicket === b.bookingNumber}
                                        >
                                            {downloadingTicket === b.bookingNumber ? (
                                                <>
                                                    <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                                                    Downloading...
                                                </>
                                            ) : (
                                                <>
                                                    <Ticket className="w-4 h-4 mr-2" />
                                                    Download Ticket
                                                </>
                                            )}
                                        </Button>

                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                variant="outline"
                                                className="rounded-xl"
                                                onClick={() => handleDownloadInvoice(b.bookingNumber)}
                                                disabled={downloadingInvoice === b.bookingNumber}
                                            >
                                                {downloadingInvoice === b.bookingNumber ? (
                                                    <RefreshCcw className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <>
                                                        <Download className="w-4 h-4 mr-1" />
                                                        Invoice
                                                    </>
                                                )}
                                            </Button>

                                            <Button
                                                variant="outline"
                                                className="rounded-xl"
                                                onClick={() => {
                                                    navigator.clipboard?.writeText(b.bookingNumber).catch(() => {});
                                                }}
                                            >
                                                Copy No
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}