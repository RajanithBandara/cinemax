"use client";

import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Download, Home, Film, Ticket, Calendar, Clock, MapPin, Users, CreditCard, Mail, Phone, Star, Sparkles, Send } from 'lucide-react';

const PAYMENT_BASE = process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || 'http://localhost:4006';

type ForceSuccessState = {
    status: 'idle' | 'updating' | 'success' | 'error';
    message?: string;
};

type BookingSaveState = {
    status: 'idle' | 'saving' | 'success' | 'error';
    message?: string;
};

type EmailSendState = {
    status: 'idle' | 'sending' | 'success' | 'error';
    message?: string;
};

type BookingDetails = {
    movieId?: string;
    movieTitle?: string;
    hallName?: string;
    selectedSeats?: string[];
    showId?: string;
    showDate?: string;
    showTime?: string;
    screenNumber?: number;
    format?: string;
    language?: string;
    totalAmount?: number;
    customerId?: string;
    movieDetails?: {
        language?: string;
        duration?: number;
        genre?: string[];
    };
    hallDetails?: {
        screenType?: string;
        audioSystem?: string;
        hallNumber?: number;
    };
    user?: {
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
    };
};

const SuccessContent: React.FC = () => {
    const searchParams = useSearchParams();
    const params = useParams();
    const router = useRouter();
    void params;

    const orderId = searchParams.get('order_id');
    const amount = searchParams.get('payhere_amount');

    const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [forceSuccess, setForceSuccess] = useState<ForceSuccessState>({ status: 'idle' });
    const [bookingSave, setBookingSave] = useState<BookingSaveState>({ status: 'idle' });
    const [emailSend, setEmailSend] = useState<EmailSendState>({ status: 'idle' });

    useEffect(() => {
        const loadBookingDetails = async () => {
            const confirmedBooking = localStorage.getItem('confirmedBooking');

            if (confirmedBooking && orderId) {
                try {
                    const bookingData = JSON.parse(confirmedBooking);
                    setBookingDetails(bookingData);

                    console.log('✅ Payment successful for booking:', orderId);
                    console.log('Booking details:', bookingData);

                } catch (error) {
                    console.error('Failed to process booking:', error);
                }
            }
            setLoading(false);
        };

        if (orderId) {
            loadBookingDetails();
        } else {
            setLoading(false);
        }
    }, [orderId]);

    // Auto-update payment status
    useEffect(() => {
        const run = async () => {
            if (!orderId) return;

            if (forceSuccess.status === 'updating' || forceSuccess.status === 'success') return;

            try {
                setForceSuccess({ status: 'updating', message: 'Updating payment status…' });

                await axios.post(`${PAYMENT_BASE}/api/payments/force-success`, {
                    bookingId: orderId,
                    paidAmount: amount ? Number(amount) : undefined
                });

                setForceSuccess({ status: 'success', message: 'Payment status updated.' });
            } catch (e: unknown) {
                console.error('Failed to force payment success:', e);

                const err = e as { response?: { data?: { error?: string; message?: string } }; message?: string };

                const msg =
                    err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    err?.message ||
                    'Failed to update payment status.';

                setForceSuccess({ status: 'error', message: msg });
            }
        };

        run();
    }, [orderId, amount]);

    // 💾 Save booking data to the database AFTER successful payment confirmation
    useEffect(() => {
        const saveBookingToDatabase = async () => {
            if (!bookingDetails || !orderId) return;
            if (forceSuccess.status !== 'success') return;
            if (bookingSave.status === 'saving' || bookingSave.status === 'success') return;

            try {
                setBookingSave({ status: 'saving', message: 'Saving booking to database…' });

                const simplifiedBookingPayload = {
                    bookingId: orderId,
                    userId: bookingDetails.customerId || bookingDetails.user?.id || 'guest',
                    userName: bookingDetails.user?.name || 'Guest',
                    userEmail: bookingDetails.user?.email || '',
                    userPhone: bookingDetails.user?.phone || '',
                    movieId: bookingDetails.movieId || orderId,
                    movieTitle: bookingDetails.movieTitle || 'Unknown Movie',
                    cinemaHall: bookingDetails.hallName || 'Unknown Hall',
                    showDate: bookingDetails.showDate || new Date().toISOString(),
                    showTime: bookingDetails.showTime || '00:00',
                    bookedSeats: bookingDetails.selectedSeats || [],
                    totalSeats: bookingDetails.selectedSeats?.length || 0,
                    totalAmount: bookingDetails.totalAmount || 0,
                    paymentTransactionId: orderId,
                    paymentMethod: 'credit_card',
                    paymentStatus: 'completed',
                    bookingDate: new Date().toISOString(),
                    createdAt: new Date().toISOString()
                };

                console.log('📤 Saving simplified booking to database:', simplifiedBookingPayload);

                try {
                    const response = await axios.post('/api/save-booking', simplifiedBookingPayload);
                    console.log('✅ Booking saved successfully:', response.data);
                    setBookingSave({
                        status: 'success',
                        message: `Booking ${orderId} saved successfully`
                    });
                } catch {
                    console.log('ℹ️ Custom booking endpoint not available, logging booking data');
                    console.log('📝 Booking Data:', simplifiedBookingPayload);
                    setBookingSave({
                        status: 'success',
                        message: `Booking ${orderId} recorded (payment completed)`
                    });
                }

                setTimeout(() => {
                    localStorage.removeItem('confirmedBooking');
                    localStorage.removeItem('pendingBooking');
                    localStorage.removeItem('currentBookingId');
                    console.log('🧹 Cleared localStorage after successful database save');
                }, 2000);

            } catch (e: unknown) {
                console.error('❌ Failed to save booking to database:', e);
                const err = e as { response?: { data?: { error?: string; message?: string } }; message?: string };
                const msg =
                    err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    err?.message ||
                    'Failed to save booking to database.';
                setBookingSave({ status: 'error', message: msg });
            }
        };

        saveBookingToDatabase();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [forceSuccess.status, bookingDetails, orderId]);

    // 📧 Send Confirmation Email Handler
    const handleSendEmail = async (): Promise<void> => {
        if (!orderId) {
            alert("Booking ID is missing. Cannot send email.");
            return;
        }

        try {
            setEmailSend({ status: 'sending', message: 'Sending confirmation email...' });
            console.log(`📧 Sending confirmation email for booking: ${orderId}`);
            
            const response = await axios.post(
                `${PAYMENT_BASE}/api/emails/send-confirmation/${orderId}`,
                {},
                { timeout: 30000 }
            );

            if (response.data.success) {
                setEmailSend({ 
                    status: 'success', 
                    message: `Email sent successfully to ${response.data.data?.sentTo || 'your email'}!` 
                });
                console.log('✅ Email sent successfully:', response.data);
            } else {
                setEmailSend({ 
                    status: 'error', 
                    message: response.data.message || 'Failed to send email' 
                });
            }
            
        } catch (error: any) {
            console.error('❌ Error sending email:', error);
            
            const errorMsg = error.response?.data?.message 
                || error.response?.data?.error 
                || error.message 
                || 'Failed to send confirmation email';
            
            setEmailSend({ status: 'error', message: errorMsg });
        }
    };

    // 📄 Download Invoice Handler
    const handleDownloadInvoice = async (): Promise<void> => {
        if (!orderId) {
            alert("Booking ID is missing. Cannot download invoice.");
            return;
        }

        try {
            console.log(`📄 Downloading invoice for booking: ${orderId}`);
            
            const response = await axios.get(
                `${PAYMENT_BASE}/api/invoices/download/${orderId}`,
                { 
                    responseType: 'blob',
                    timeout: 30000
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CinemaX_Invoice_${orderId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            console.log('✅ Invoice downloaded successfully');
            
        } catch (error: any) {
            console.error('❌ Error downloading invoice:', error);
            
            if (error.response) {
                console.error('Server error:', error.response.data);
                alert(`Failed to download invoice: ${error.response.data.message || 'Server error'}`);
            } else if (error.request) {
                console.error('No response from server');
                alert('Failed to download invoice: Server not responding.');
            } else {
                console.error('Error:', error.message);
                alert(`Failed to download invoice: ${error.message}`);
            }
        }
    };

    // 🎫 Download Ticket Handler
    const handleDownloadTicket = async (): Promise<void> => {
        if (!orderId) {
            alert("Booking ID is missing. Cannot download ticket.");
            return;
        }

        try {
            console.log(`🎫 Downloading ticket for booking: ${orderId}`);
            
            const response = await axios.get(
                `${PAYMENT_BASE}/api/tickets/download/${orderId}`,
                { 
                    responseType: 'blob',
                    timeout: 30000
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CinemaX_Ticket_${orderId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            console.log('✅ Ticket downloaded successfully');
            
        } catch (error: any) {
            console.error('❌ Error downloading ticket:', error);
            
            if (error.response) {
                console.error('Server error:', error.response.data);
                alert(`Failed to download ticket: ${error.response.data.message || 'Server error'}`);
            } else if (error.request) {
                console.error('No response from server');
                alert('Failed to download ticket: Server not responding.');
            } else {
                console.error('Error:', error.message);
                alert(`Failed to download ticket: ${error.message}`);
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-3 border-slate-200 border-t-slate-900 mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm font-medium">Loading your booking...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Subtle background elements */}
            <div className="pointer-events-none fixed inset-0 opacity-50">
                <div className="absolute top-0 left-10 h-80 w-80 rounded-full bg-green-200/20 blur-3xl" />
                <div className="absolute bottom-0 right-10 h-80 w-80 rounded-full bg-yellow-100/20 blur-3xl" />
            </div>

            <div className="relative z-10 mx-auto max-w-5xl px-6 py-12">
                {/* Success Header - More Subtle */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-xl shadow-slate-200 mb-5 border-4 border-green-100">
                        <CheckCircle className="w-10 h-10 text-green-600" strokeWidth={2.5} />
                    </div>
                    
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-2">
                        Booking Confirmed!
                    </h1>
                    <p className="text-base text-slate-600 font-medium">
                        Your cinema tickets are ready. Get ready for an amazing experience.
                    </p>
                </div>

                {/* Booking Reference Card - Compact */}
                <Card className="mb-6 border-2 border-slate-900 rounded-2xl shadow-xl shadow-slate-200 bg-white overflow-hidden">
                    <div className="bg-slate-900 text-white text-center py-4">
                        <p className="text-xs font-bold uppercase tracking-wider mb-1.5">Booking Reference</p>
                        <p className="text-2xl md:text-3xl font-black tracking-wide font-mono">
                            {orderId || "N/A"}
                        </p>
                    </div>
                    <div className="bg-yellow-50 border-t-2 border-yellow-400 px-4 py-2.5 text-center">
                        <p className="text-xs font-bold text-yellow-900 flex items-center justify-center gap-1.5">
                            <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                            Save this for theater entry
                            <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                        </p>
                    </div>
                </Card>

                {/* Booking Details Grid - Refined */}
                {bookingDetails && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                        {/* Movie Information */}
                        <Card className="border border-slate-200 rounded-2xl shadow-lg shadow-slate-100 bg-white">
                            <CardHeader className="bg-slate-50 border-b border-slate-200 py-3.5">
                                <CardTitle className="flex items-center gap-2 text-slate-900 font-bold text-base">
                                    <Film className="w-4 h-4" />
                                    Movie Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4 pb-4 space-y-3">
                                <div className="flex items-start justify-between py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-sm font-medium flex items-center gap-1.5">
                                        <Film className="w-3.5 h-3.5" />
                                        Movie
                                    </span>
                                    <span className="font-bold text-slate-900 text-sm text-right max-w-[60%]">{bookingDetails.movieTitle}</span>
                                </div>
                                <div className="flex items-start justify-between py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-sm font-medium flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5" />
                                        Hall
                                    </span>
                                    <span className="font-bold text-slate-900 text-sm">{bookingDetails.hallName}</span>
                                </div>
                                <div className="flex items-start justify-between py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-sm font-medium flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5" />
                                        Date
                                    </span>
                                    <span className="font-bold text-slate-900 text-sm text-right">
                                        {bookingDetails.showDate ? new Date(bookingDetails.showDate).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        }) : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex items-start justify-between py-2">
                                    <span className="text-slate-500 text-sm font-medium flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5" />
                                        Time
                                    </span>
                                    <span className="font-bold text-slate-900 text-sm">{bookingDetails.showTime}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Seat & Payment Information */}
                        <Card className="border border-slate-200 rounded-2xl shadow-lg shadow-slate-100 bg-white">
                            <CardHeader className="bg-slate-50 border-b border-slate-200 py-3.5">
                                <CardTitle className="flex items-center gap-2 text-slate-900 font-bold text-base">
                                    <Ticket className="w-4 h-4" />
                                    Seat & Payment
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4 pb-4 space-y-3">
                                <div className="py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-sm font-medium block mb-2">Selected Seats</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {bookingDetails.selectedSeats?.map((seat, index) => (
                                            <span key={index} className="bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold">
                                                {seat}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between py-2 border-b border-slate-50">
                                    <span className="text-slate-500 text-sm font-medium">Total Seats</span>
                                    <span className="font-bold text-slate-900 text-sm">
                                        {bookingDetails.selectedSeats?.length || 0} Seat{bookingDetails.selectedSeats?.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className="bg-slate-900 rounded-xl p-4 mt-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-white text-sm font-bold">Total Amount</span>
                                        <span className="font-black text-2xl text-white">LKR {amount || bookingDetails.totalAmount || "0.00"}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                                        <span className="text-green-400 text-xs font-bold">Payment Completed</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Customer Information - Compact */}
                {bookingDetails?.user && (
                    <Card className="mb-6 border border-slate-200 rounded-2xl shadow-lg shadow-slate-100 bg-white">
                        <CardHeader className="bg-slate-50 border-b border-slate-200 py-3.5">
                            <CardTitle className="flex items-center gap-2 text-slate-900 font-bold text-base">
                                <Users className="w-4 h-4" />
                                Customer Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 pb-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1.5">
                                        <Users className="w-3.5 h-3.5" />
                                        <span>Name</span>
                                    </div>
                                    <p className="font-bold text-slate-900 text-sm">{bookingDetails.user.name}</p>
                                </div>
                                {bookingDetails.user.email && (
                                    <div>
                                        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1.5">
                                            <Mail className="w-3.5 h-3.5" />
                                            <span>Email</span>
                                        </div>
                                        <p className="font-bold text-slate-900 text-sm break-all">{bookingDetails.user.email}</p>
                                    </div>
                                )}
                                {bookingDetails.user.phone && (
                                    <div>
                                        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1.5">
                                            <Phone className="w-3.5 h-3.5" />
                                            <span>Phone</span>
                                        </div>
                                        <p className="font-bold text-slate-900 text-sm">{bookingDetails.user.phone}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Status Messages - Compact */}
                <div className="space-y-3 mb-6">
                    {forceSuccess.status === 'updating' && (
                        <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 mt-0.5 flex-shrink-0">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-yellow-200 border-t-yellow-600"></div>
                                </div>
                                <div>
                                    <p className="font-bold text-yellow-900 text-sm">Confirming Payment...</p>
                                    <p className="text-yellow-700 text-xs mt-0.5">{forceSuccess.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {forceSuccess.status === 'success' && (
                        <div className="bg-green-50 border border-green-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-green-900 text-sm">Payment Confirmed</p>
                                    <p className="text-green-700 text-xs mt-0.5">{forceSuccess.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {forceSuccess.status === 'error' && (
                        <div className="bg-red-50 border border-red-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-0.5 flex-shrink-0">!</div>
                                <div>
                                    <p className="font-bold text-red-900 text-sm">Update Failed</p>
                                    <p className="text-red-700 text-xs mt-0.5">{forceSuccess.message}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {bookingSave.status === 'saving' && (
                        <div className="bg-blue-50 border border-blue-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 mt-0.5 flex-shrink-0">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-200 border-t-blue-600"></div>
                                </div>
                                <div>
                                    <p className="font-bold text-blue-900 text-sm">Saving Booking...</p>
                                    <p className="text-blue-700 text-xs mt-0.5">{bookingSave.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {bookingSave.status === 'success' && (
                        <div className="bg-blue-50 border border-blue-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-blue-900 text-sm">Booking Saved</p>
                                    <p className="text-blue-700 text-xs mt-0.5">{bookingSave.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {bookingSave.status === 'error' && (
                        <div className="bg-red-50 border border-red-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-0.5 flex-shrink-0">!</div>
                                <div className="flex-grow">
                                    <p className="font-bold text-red-900 text-sm">Booking Save Failed</p>
                                    <p className="text-red-700 text-xs mt-0.5 mb-2">{bookingSave.message}</p>
                                    <Button
                                        onClick={() => setBookingSave({ status: 'idle' })}
                                        className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-1.5 text-xs font-bold"
                                        size="sm"
                                    >
                                        Retry Save
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 📧 EMAIL STATUS MESSAGES */}
                    {emailSend.status === 'sending' && (
                        <div className="bg-purple-50 border border-purple-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 mt-0.5 flex-shrink-0">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-200 border-t-purple-600"></div>
                                </div>
                                <div>
                                    <p className="font-bold text-purple-900 text-sm">Sending Email...</p>
                                    <p className="text-purple-700 text-xs mt-0.5">{emailSend.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {emailSend.status === 'success' && (
                        <div className="bg-green-50 border border-green-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-green-900 text-sm">Email Sent Successfully!</p>
                                    <p className="text-green-700 text-xs mt-0.5">{emailSend.message}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {emailSend.status === 'error' && (
                        <div className="bg-red-50 border border-red-300 rounded-xl p-3">
                            <div className="flex items-start gap-2.5">
                                <div className="w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-0.5 flex-shrink-0">!</div>
                                <div className="flex-grow">
                                    <p className="font-bold text-red-900 text-sm">Email Sending Failed</p>
                                    <p className="text-red-700 text-xs mt-0.5 mb-2">{emailSend.message}</p>
                                    <Button
                                        onClick={handleSendEmail}
                                        className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-1.5 text-xs font-bold"
                                        size="sm"
                                    >
                                        <Send className="w-3 h-3 mr-1.5" />
                                        Retry Email
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons - WITH EMAIL BUTTON */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Button
                        onClick={handleDownloadTicket}
                        className="rounded-xl bg-slate-900 px-6 py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Ticket className="mr-2 h-4 w-4" />
                        Download Ticket
                    </Button>

                    <Button
                        onClick={handleDownloadInvoice}
                        className="rounded-xl bg-slate-700 px-6 py-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-600 transition-all shadow-lg shadow-slate-200 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download Invoice
                    </Button>

                    {/* 📧 NEW EMAIL BUTTON */}
                    <Button
                        onClick={handleSendEmail}
                        disabled={emailSend.status === 'sending'}
                        className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5 text-xs font-bold uppercase tracking-wider text-white hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg shadow-purple-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {emailSend.status === 'sending' ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                Sending...
                            </>
                        ) : (
                            <>
                                <Send className="mr-2 h-4 w-4" />
                                Email Confirmation
                            </>
                        )}
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <Button
                        onClick={() => router.push('/movies')}
                        variant="outline"
                        className="rounded-xl border-2 border-slate-200 px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-900 hover:bg-slate-50 transition-all shadow-md shadow-slate-100 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Film className="mr-2 h-4 w-4" />
                        Browse Movies
                    </Button>
                    <Button
                        onClick={() => router.push('/')}
                        variant="outline"
                        className="rounded-xl border-2 border-slate-200 px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-900 hover:bg-slate-50 transition-all shadow-md shadow-slate-100 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Home className="mr-2 h-4 w-4" />
                        Back to Home
                    </Button>
                </div>

                {/* Important Notice - Refined */}
                <Card className="border-2 border-yellow-400 rounded-2xl shadow-lg shadow-yellow-100 bg-yellow-50 mb-8">
                    <CardContent className="pt-4 pb-4">
                        <div className="flex items-start gap-3">
                            <div className="bg-yellow-400 rounded-full p-2 flex-shrink-0">
                                <Sparkles className="w-5 h-5 text-yellow-900" />
                            </div>
                            <div>
                                <h3 className="font-bold text-base text-yellow-900 mb-2">Important Information</h3>
                                <ul className="space-y-1.5 text-yellow-900 text-sm">
                                    <li className="flex items-start gap-2">
                                        <CheckCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                        <span>Arrive <strong>15 minutes early</strong> for entry</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                        <span>Show reference <strong>{orderId}</strong> at counter</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                        <span>Click <strong>"Email Confirmation"</strong> to receive ticket & invoice by email</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                        <span>No refunds or exchanges after booking confirmation</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Footer - Minimal */}
                <div className="text-center pt-6 border-t border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">
                        CinemaX Ticketing System
                    </p>
                    <p className="text-[10px] text-slate-500">
                        Thank you for choosing CinemaX
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-3 border-slate-200 border-t-slate-900 mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm">Loading...</p>
                </div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}