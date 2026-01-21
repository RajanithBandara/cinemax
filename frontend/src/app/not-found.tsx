import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Film, Home, Ticket, ArrowLeft, Popcorn } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-red-900 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-red-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl"></div>
            </div>

            {/* Main Content */}
            <div className="relative z-10 max-w-4xl w-full">
                <Card className="bg-slate-900/80 backdrop-blur-xl border-slate-700/50 shadow-2xl overflow-hidden">
                    <CardContent className="p-0">
                        <div className="grid md:grid-cols-2 gap-0">
                            {/* Left Column - Visual */}
                            <div className="bg-linear-to-br from-red-600 to-red-800 p-12 flex flex-col items-center justify-center text-white relative overflow-hidden">
                                {/* Film Strip Decoration */}
                                <div className="absolute top-0 left-0 right-0 h-8 bg-black/20 flex items-center justify-around px-2">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="w-4 h-4 bg-black/40 rounded-sm"></div>
                                    ))}
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/20 flex items-center justify-around px-2">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="w-4 h-4 bg-black/40 rounded-sm"></div>
                                    ))}
                                </div>

                                {/* 404 Display */}
                                <div className="text-center space-y-6 py-8">
                                    <div className="relative">
                                        <div className="absolute inset-0 blur-2xl opacity-50">
                                            <div className="text-[180px] font-black text-white">404</div>
                                        </div>
                                        <div className="relative text-[180px] font-black leading-none tracking-tighter text-white drop-shadow-2xl">
                                            404
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <div className="flex justify-center gap-3 text-white/80">
                                            <Film className="w-8 h-8 animate-pulse" />
                                            <Popcorn className="w-8 h-8 animate-bounce delay-100" />
                                            <Ticket className="w-8 h-8 animate-pulse delay-200" />
                                        </div>
                                        <p className="text-sm uppercase tracking-[0.3em] text-white/60 font-bold">
                                            Screen Not Found
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Content */}
                            <div className="p-12 flex flex-col justify-center space-y-8 bg-slate-900/60">
                                <div className="space-y-4">
                                    <h1 className="text-4xl font-bold text-white leading-tight">
                                        Oops!
                                    </h1>
                                    <p className="text-slate-400 text-lg leading-relaxed">
                                        The page you&#39;re looking for seems to have left the theater. 
                                        It might have been moved, deleted, or never existed in the first place.
                                    </p>
                                </div>

                                <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-6 space-y-3">
                                    <h3 className="text-white font-semibold flex items-center gap-2">
                                        <Ticket className="w-5 h-5 text-red-500" />
                                        What You Can Do:
                                    </h3>
                                    <ul className="space-y-2 text-slate-300 text-sm">
                                        <li className="flex items-start gap-2">
                                            <span className="text-red-500 mt-1">•</span>
                                            <span>Check the URL for typos or errors</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-red-500 mt-1">•</span>
                                            <span>Return to the homepage and start fresh</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-red-500 mt-1">•</span>
                                            <span>Browse our current movie selections</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-red-500 mt-1">•</span>
                                            <span>Contact support if you think this is a mistake</span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="space-y-3">
                                    <Button 
                                        asChild 
                                        className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg shadow-red-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-red-500/30"
                                    >
                                        <Link href="/">
                                            <Home className="mr-2 h-5 w-5" />
                                            Back to Home
                                        </Link>
                                    </Button>

                                    <div className="grid grid-cols-2 gap-3">
                                        <Button 
                                            asChild 
                                            variant="outline" 
                                            className="h-12 border-slate-600 bg-slate-800/50 hover:bg-slate-700/50 text-white hover:text-white"
                                        >
                                            <Link href="/movies">
                                                <Film className="mr-2 h-4 w-4" />
                                                Browse Movies
                                            </Link>
                                        </Button>

                                        <Button 
                                            asChild 
                                            variant="outline" 
                                            className="h-12 border-slate-600 bg-slate-800/50 hover:bg-slate-700/50 text-white hover:text-white"
                                        >
                                            <Link href="/movies">
                                                <ArrowLeft className="mr-2 h-4 w-4" />
                                                Go Back
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-700/50">
                                    <p className="text-xs text-slate-500 text-center uppercase tracking-widest font-semibold">
                                        CinemaX Premium Entertainment • Error Code: 404
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Bottom Tagline */}
                <div className="text-center mt-8">
                    <p className="text-slate-400 text-sm">
                        Need help? Contact our support team at{' '}
                        <a href="mailto:support@cinemax.com" className="text-red-400 hover:text-red-300 underline">
                            support@cinemax.com
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}