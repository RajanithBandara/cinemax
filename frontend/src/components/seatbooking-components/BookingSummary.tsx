'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CreditCard, Users } from 'lucide-react';

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';

type BookingSummaryProps = {
    movieTitle: string;
    hallName: string;
    selectedDate: string;
    selectedTimeSlot: string;
    selectedSeats: Set<string>;
    seats: Array<{ label: string; category: SeatCategory }>;
    currency: string;
    getSeatPrice: (category: SeatCategory) => number;
    calculateTotal: () => number;
    convenienceFee?: number;
    tax?: number;
    error?: string;
    onProceedToPayment: () => void;
};

export default function BookingSummary({
    movieTitle,
    hallName,
    selectedDate,
    selectedTimeSlot,
    selectedSeats,
    seats,
    currency,
    getSeatPrice,
    calculateTotal,
    convenienceFee = 0,
    tax = 0,
    error,
    onProceedToPayment
}: BookingSummaryProps) {
    const total = calculateTotal();
    const baseAmount = total / (1 + tax / 100) - convenienceFee * selectedSeats.size;
    const taxAmount = (total - convenienceFee * selectedSeats.size) * tax / 100;

    return (
        <Card className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden sticky top-6">
            <CardHeader className="pb-4 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xl flex items-center gap-2 text-slate-800 font-bold">
                    <CreditCard className="w-5 h-5 text-slate-900" />
                    Booking Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
                {/* Movie & Show Details */}
                <div className="space-y-4 text-sm">
                    <div className="flex justify-between items-start">
                        <span className="text-slate-500 font-medium">Movie</span>
                        <span className="text-slate-900 font-bold text-right">{movieTitle}</span>
                    </div>
                    {selectedDate && selectedTimeSlot && (
                        <>
                            <div className="flex justify-between items-start">
                                <span className="text-slate-500 font-medium">Cinema</span>
                                <span className="text-slate-900 font-bold text-right">{hallName}</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-slate-500 font-medium">Date & Time</span>
                                <div className="text-right">
                                    <div className="text-slate-900 font-bold">
                                        {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                    <div className="text-slate-500 text-xs font-semibold">{selectedTimeSlot}</div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <Separator className="bg-slate-100" />

                {/* Selected Seats */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-700">Selected Seats</h4>
                        {selectedSeats.size > 0 && (
                            <Badge variant="secondary" className="bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                                {selectedSeats.size} {selectedSeats.size === 1 ? 'seat' : 'seats'}
                            </Badge>
                        )}
                    </div>
                    {selectedSeats.size === 0 ? (
                        <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm text-slate-400 font-medium">No seats selected</p>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {Array.from(selectedSeats).sort().map(seatLabel => {
                                const seat = seats.find(s => s.label === seatLabel);
                                return (
                                    <Badge
                                        key={seatLabel}
                                        className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 border-none shadow-sm"
                                    >
                                        {seatLabel}
                                        {seat && (
                                            <span className="ml-1.5 text-[10px] opacity-70 font-normal uppercase tracking-wider border-l border-white/20 pl-1.5">
                                                {seat.category}
                                            </span>
                                        )}
                                    </Badge>
                                );
                            })}
                        </div>
                    )}
                </div>

                {selectedSeats.size > 0 && (
                    <>
                        <Separator className="bg-slate-100" />

                        {/* Price Breakdown */}
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-slate-700">Price Details</h4>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium">
                                        Tickets ({selectedSeats.size}x)
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {currency} {baseAmount.toFixed(2)}
                                    </span>
                                </div>
                                {convenienceFee > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-500 font-medium">Convenience Fee</span>
                                        <span className="font-bold text-slate-900">
                                            {currency} {(convenienceFee * selectedSeats.size).toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                {tax > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-500 font-medium">Tax ({tax}%)</span>
                                        <span className="font-bold text-slate-900">
                                            {currency} {taxAmount.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <Separator className="my-2 bg-slate-100" />

                            <div className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
                                <span className="font-bold text-slate-700 text-sm uppercase tracking-wide">Total Amount</span>
                                <span className="font-black text-3xl text-slate-900">
                                    <span className="text-lg align-top mr-1 font-bold text-slate-500">{currency}</span>
                                    {total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </>
                )}

                {/* Error Message */}
                {error && (
                    <Alert variant="destructive" className="text-sm bg-red-50 border-red-100 text-red-600 rounded-xl">
                        <AlertDescription className="font-medium">{error}</AlertDescription>
                    </Alert>
                )}

                {/* Action Button */}
                <div className="pt-2">
                    <Button
                        className="w-full h-14 text-base font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/20 transition-all duration-300 rounded-xl"
                        size="lg"
                        onClick={onProceedToPayment}
                        disabled={selectedSeats.size === 0 || !selectedDate || !selectedTimeSlot}
                    >
                        <CreditCard className="w-5 h-5 mr-2" />
                        Proceed to Payment
                    </Button>

                    {selectedSeats.size === 0 && (
                        <p className="text-xs text-center text-slate-400 mt-3 font-medium">
                            Please select at least one seat to continue
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}