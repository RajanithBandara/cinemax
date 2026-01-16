"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';


interface SuccessInfoProps {
    orderId: string | null;
    amount: string | null;
}

const SuccessContent: React.FC = () => {
    const searchParams = useSearchParams();
    
    
    const orderId = searchParams.get('order_id');
    const amount = searchParams.get('payhere_amount');

    const handleDownload = (): void => {
   
    const backendURL = "http://localhost:4006"; 
    
  
    if (orderId && amount) {
        const downloadUrl = `${backendURL}/api/invoices/download?bookingId=${orderId}&amount=${amount}`;
        
        
        window.location.href = downloadUrl;
    } else {
        alert("Transaction details missing!");
    }
};

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center border border-gray-100">
                {/* Success Icon */}
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>

                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Payment Confirmed!</h1>
                <p className="text-gray-500 mb-8">Enjoy your movie! Your tickets are successfully booked.</p>

                {/* Transaction Info Card */}
                <div className="bg-blue-50 rounded-xl p-6 mb-8 text-left border border-blue-100">
                    <div className="flex justify-between mb-3">
                        <span className="text-blue-600 font-medium text-sm">Booking Reference</span>
                        <span className="text-gray-900 font-bold">{orderId || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-blue-600 font-medium text-sm">Total Paid</span>
                        <span className="text-gray-900 font-bold">LKR {amount || "0.00"}</span>
                    </div>
                </div>

                {/* Interactive Buttons */}
                <div className="space-y-4">
                    <button
                        onClick={handleDownload}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12 a2 2 0 002-2v-1M7 10l5 5m0 0l5-5m-5 5V3"></path>
                        </svg>
                        Download Invoice PDF
                    </button>

                    <Link 
                        href="/" 
                        className="block w-full text-gray-400 hover:text-blue-600 font-semibold py-2 transition-colors duration-200"
                    >
                        ← Back to CinemaHome
                    </Link>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 text-[10px] text-gray-400 uppercase tracking-widest">
                    CinemaX Ticketing System • Automated Receipt
                </div>
            </div>
        </div>
    );
}


export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}