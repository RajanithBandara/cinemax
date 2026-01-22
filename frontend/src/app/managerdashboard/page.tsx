'use client';

import {useState, useEffect} from 'react';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import {Line, Bar, Doughnut, Pie} from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const ANALYTICS_SERVICE_URL = process.env.NEXT_PUBLIC_ANALYTICS_SERVICE_URL || 'http://localhost:4008';

interface AnalyticsData {
    overview: {
        movieCount: number;
        userCount: number;
        bookingCount: number;
        totalRevenue: number;
    };
    topMovies: Array<{
        movieId: string;
        movieTitle: string;
        bookingCount: number;
        totalSeats: number;
        totalRevenue: number;
    }>;
    topGenres: Array<{
        genre: string;
        bookingCount: number;
        totalSeats: number;
        totalRevenue: number;
    }>;
    topSeats: Array<{
        seat: string;
        hall: string;
        bookingCount: number;
    }>;
    bookingsTrend: Array<{
        date: string;
        bookingCount: number;
        confirmedCount: number;
        cancelledCount: number;
        totalRevenue: number;
        totalSeats: number;
    }>;
    hallOccupancy: Array<{
        hallName: string;
        totalBookings: number;
        totalSeatsBooked: number;
        capacity: number;
        occupancyRate: string;
    }>;
    period: string;
}

export default function AnalyticsPage() {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDays, setSelectedDays] = useState(7);

    useEffect(() => {
        fetchAnalytics();
    }, [selectedDays]);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${ANALYTICS_SERVICE_URL}/api/analytics/dashboard?days=${selectedDays}`);
            setAnalytics(response.data.data);
            setError('');
        } catch (err: unknown) {
            setError('Failed to fetch analytics data');
            console.error('Analytics error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-20 w-20 border-4 border-slate-200 mx-auto"></div>
                        <div
                            className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-1/2 transform -translate-x-1/2"></div>
                    </div>
                    <p className="mt-6 text-slate-600 font-semibold text-lg">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (error || !analytics) {
        return (
            <div
                className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
                <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
                    <div className="text-6xl mb-4">⚠️</div>
                    <p className="text-red-600 mb-6 text-lg font-semibold">{error}</p>
                    <button
                        onClick={fetchAnalytics}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg font-semibold"
                    >
                        🔄 Retry
                    </button>
                </div>
            </div>
        );
    }

    // Prepare chart data
    const bookingsTrendData = {
        labels: analytics.bookingsTrend.map(day => new Date(day.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        })),
        datasets: [
            {
                label: 'Total Bookings',
                data: analytics.bookingsTrend.map(day => day.bookingCount),
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Confirmed',
                data: analytics.bookingsTrend.map(day => day.confirmedCount),
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Cancelled',
                data: analytics.bookingsTrend.map(day => day.cancelledCount),
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4,
            }
        ]
    };

    const revenueData = {
        labels: analytics.bookingsTrend.map(day => new Date(day.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        })),
        datasets: [{
            label: 'Revenue (LKR)',
            data: analytics.bookingsTrend.map(day => day.totalRevenue),
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderColor: 'rgb(99, 102, 241)',
            borderWidth: 2,
            borderRadius: 8,
        }]
    };

    const genreData = {
        labels: analytics.topGenres.map(g => g.genre),
        datasets: [{
            label: 'Bookings by Genre',
            data: analytics.topGenres.map(g => g.bookingCount),
            backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(168, 85, 247, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(251, 146, 60, 0.8)',
                'rgba(34, 197, 94, 0.8)',
            ],
            borderWidth: 0,
        }]
    };

    const topMoviesData = {
        labels: analytics.topMovies.slice(0, 8).map(m => m.movieTitle),
        datasets: [{
            label: 'Revenue',
            data: analytics.topMovies.slice(0, 8).map(m => m.totalRevenue),
            backgroundColor: 'rgba(147, 51, 234, 0.8)',
            borderRadius: 6,
        }]
    };

    const hallOccupancyData = {
        labels: analytics.hallOccupancy.map(h => h.hallName),
        datasets: [{
            label: 'Occupancy Rate (%)',
            data: analytics.hallOccupancy.map(h => parseFloat(h.occupancyRate)),
            backgroundColor: analytics.hallOccupancy.map(h => {
                const rate = parseFloat(h.occupancyRate);
                if (rate > 80) return 'rgba(239, 68, 68, 0.8)';
                if (rate > 50) return 'rgba(251, 191, 36, 0.8)';
                return 'rgba(34, 197, 94, 0.8)';
            }),
            borderRadius: 6,
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    font: {size: 12, weight: 600},
                    padding: 15,
                    usePointStyle: true,
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: {size: 14, weight: 'bold' as const},
                bodyFont: {size: 13},
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                ticks: {
                    font: {size: 11}
                }
            },
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    font: {size: 11}
                }
            }
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-slate-100 p-4 md:p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <div
                    className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white rounded-2xl shadow-lg p-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                            📊 Analytics Dashboard
                        </h1>
                        <p className="text-slate-600 mt-2 font-medium">CinemaX Performance Overview
                            • {analytics.period}</p>
                    </div>
                    <div className="flex gap-2">
                        {[7, 14, 30].map((days) => (
                            <button
                                key={days}
                                onClick={() => setSelectedDays(days)}
                                className={`px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md ${
                                    selectedDays === days
                                        ? 'bg-linear-to-r from-blue-600 to-blue-700 text-white scale-105'
                                        : 'bg-white text-slate-700 hover:bg-slate-50 hover:shadow-lg'
                                }`}
                            >
                                {days} Days
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Movies"
                        value={analytics.overview.movieCount}
                        icon="🎬"
                        gradient="from-blue-500 to-blue-600"
                        change="+12%"
                    />
                    <StatCard
                        title="Total Users"
                        value={analytics.overview.userCount}
                        icon="👥"
                        gradient="from-green-500 to-emerald-600"
                        change="+23%"
                    />
                    <StatCard
                        title="Total Bookings"
                        value={analytics.overview.bookingCount}
                        icon="🎟️"
                        gradient="from-purple-500 to-purple-600"
                        change="+8%"
                    />
                    <StatCard
                        title="Total Revenue"
                        value={`LKR ${analytics.overview.totalRevenue.toLocaleString()}`}
                        icon="💰"
                        gradient="from-yellow-500 to-orange-600"
                        change="+18%"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ChartCard title="📈 Bookings Trend" subtitle="Daily booking statistics">
                        <Line data={bookingsTrendData} options={chartOptions}/>
                    </ChartCard>

                    <ChartCard title="💵 Revenue Trend" subtitle="Daily revenue breakdown">
                        <Bar data={revenueData} options={chartOptions}/>
                    </ChartCard>
                </div>

                {/* Charts Row 2: Top Movies & Genre Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ChartCard title="🏆 Top Movies Performance" subtitle="Revenue by movie">
                        <Bar data={topMoviesData} options={chartOptions}/>
                    </ChartCard>

                    <ChartCard title="🎭 Genre Distribution" subtitle="Bookings by genre">
                        <Doughnut
                            data={genreData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'right' as const,
                                        labels: {
                                            font: {size: 12, weight: 600},
                                            padding: 15,
                                            usePointStyle: true,
                                        }
                                    },
                                    tooltip: {
                                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                        padding: 12,
                                        titleFont: {size: 14, weight: 'bold' as const},
                                        bodyFont: {size: 13},
                                        borderColor: 'rgba(255, 255, 255, 0.1)',
                                        borderWidth: 1,
                                    }
                                }
                            }}
                        />
                    </ChartCard>
                </div>

                {/* Hall Occupancy Chart */}
                <ChartCard title="🏛️ Hall Occupancy Statistics" subtitle="Occupancy rate by hall">
                    <Bar data={hallOccupancyData} options={chartOptions}/>
                </ChartCard>

                {/* Top Movies Table */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                🏆 Top Movies
                            </h2>
                            <p className="text-slate-600 text-sm mt-1">Complete performance breakdown</p>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                            <tr className="border-b-2 border-slate-200">
                                <th className="text-left py-4 px-4 text-sm font-bold text-slate-600">RANK</th>
                                <th className="text-left py-4 px-4 text-sm font-bold text-slate-600">MOVIE</th>
                                <th className="text-right py-4 px-4 text-sm font-bold text-slate-600">BOOKINGS</th>
                                <th className="text-right py-4 px-4 text-sm font-bold text-slate-600">SEATS</th>
                                <th className="text-right py-4 px-4 text-sm font-bold text-slate-600">REVENUE</th>
                            </tr>
                            </thead>
                            <tbody>
                            {analytics.topMovies.map((movie, index) => (
                                <tr key={movie.movieId}
                                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-4">
                                        <span className={`font-bold text-lg ${
                                            index === 0 ? 'text-yellow-500' :
                                                index === 1 ? 'text-slate-400' :
                                                    index === 2 ? 'text-orange-600' : 'text-slate-600'
                                        }`}>
                                            #{index + 1}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 font-semibold text-slate-900">{movie.movieTitle}</td>
                                    <td className="py-4 px-4 text-right font-semibold text-blue-600">{movie.bookingCount}</td>
                                    <td className="py-4 px-4 text-right font-semibold text-purple-600">{movie.totalSeats}</td>
                                    <td className="py-4 px-4 text-right font-bold text-green-600">
                                        LKR {movie.totalRevenue.toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Seats Grid */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            💺 Most Popular Seats
                        </h2>
                        <p className="text-slate-600 text-sm mt-1">Top booked seats across all halls</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {analytics.topSeats.slice(0, 12).map((seat, index) => (
                            <div
                                key={`${seat.hall}-${seat.seat}`}
                                className="relative p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all hover:scale-105"
                            >
                                {index < 3 && (
                                    <div
                                        className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow">
                                        {index + 1}
                                    </div>
                                )}
                                <p className="font-black text-blue-900 text-lg">{seat.seat}</p>
                                <p className="text-xs text-slate-700 font-semibold mt-1">{seat.hall}</p>
                                <p className="text-xs text-blue-600 font-bold mt-2">{seat.bookingCount} bookings</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

interface StatCardProps {
    title: string;
    value: string | number;
    icon: string;
    gradient: string;
    change?: string;
}

function StatCard({title, value, icon, gradient, change}: StatCardProps) {
    return (
        <div
            className={`bg-gradient-to-br ${gradient} rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all`}>
            <div className="flex items-start justify-between mb-4">
                <span className="text-5xl">{icon}</span>
                {change && (
                    <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
                        {change}
                    </span>
                )}
            </div>
            <div>
                <p className="text-sm opacity-90 font-medium mb-1">{title}</p>
                <p className="text-3xl font-black">{value}</p>
            </div>
        </div>
    );
}

interface ChartCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}

function ChartCard({title, subtitle, children}: ChartCardProps) {
    return (
        <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-900">{title}</h2>
                {subtitle && <p className="text-slate-600 text-sm mt-1">{subtitle}</p>}
            </div>
            <div className="h-[300px]">
                {children}
            </div>
        </div>
    );
}