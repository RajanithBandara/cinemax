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
        <Card className="border border-gray-800 shadow-xl bg-gray-900 sticky top-6">
            <CardHeader className="pb-4 border-b border-gray-800">
                <CardTitle className="text-xl flex items-center gap-2 text-white">
                    <CreditCard className="w-5 h-5 text-yellow-500" />
                    Booking Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
                {/* Movie & Show Details */}
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-start">
                        <span className="text-gray-400 font-medium">Movie</span>
                        <span className="text-white font-semibold text-right">{movieTitle}</span>
                    </div>
                    {selectedDate && selectedTimeSlot && (
                        <>
                            <div className="flex justify-between items-start">
                                <span className="text-gray-400 font-medium">Cinema</span>
                                <span className="text-white font-semibold text-right">{hallName}</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-gray-400 font-medium">Date & Time</span>
                                <div className="text-right">
                                    <div className="text-white font-semibold">
                                        {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                    <div className="text-gray-400 text-xs">{selectedTimeSlot}</div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <Separator className="bg-gray-800" />

                {/* Selected Seats */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-gray-300">Selected Seats</h4>
                        {selectedSeats.size > 0 && (
                            <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border border-yellow-700">
                                {selectedSeats.size} {selectedSeats.size === 1 ? 'seat' : 'seats'}
                            </Badge>
                        )}
                    </div>
                    {selectedSeats.size === 0 ? (
                        <div className="text-center py-6 bg-gray-800 rounded-lg border-2 border-dashed border-gray-700">
                            <Users className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">No seats selected</p>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {Array.from(selectedSeats).sort().map(seatLabel => {
                                const seat = seats.find(s => s.label === seatLabel);
                                return (
                                    <Badge
                                        key={seatLabel}
                                        className="bg-yellow-500 hover:bg-yellow-600 text-black px-3 py-1.5 border-none"
                                    >
                                        {seatLabel}
                                        {seat && (
                                            <span className="ml-1 text-xs opacity-80">
                                                ({seat.category})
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
                        <Separator className="bg-gray-800" />

                        {/* Price Breakdown */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-gray-300">Price Details</h4>
                            <div className="space-y-2.5 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Tickets ({selectedSeats.size}x)
                                    </span>
                                    <span className="font-medium text-white">
                                        {currency} {baseAmount.toFixed(2)}
                                    </span>
                                </div>
                                {convenienceFee > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Convenience Fee</span>
                                        <span className="font-medium text-white">
                                            {currency} {(convenienceFee * selectedSeats.size).toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                {tax > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Tax ({tax}%)</span>
                                        <span className="font-medium text-white">
                                            {currency} {taxAmount.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <Separator className="my-3 bg-gray-800" />

                            <div className="flex justify-between items-center bg-yellow-500/10 border border-yellow-700 rounded-lg p-4">
                                <span className="font-bold text-white">Total Amount</span>
                                <span className="font-bold text-2xl text-yellow-500">
                                    {currency} {total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </>
                )}

                {/* Error Message */}
                {error && (
                    <Alert variant="destructive" className="text-sm bg-red-950/30 border-red-900 text-red-400">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {/* Action Button */}
                <Button
                    className="w-full h-12 text-base font-semibold bg-yellow-500 hover:bg-yellow-600 text-black shadow-lg hover:shadow-xl transition-all duration-200"
                    size="lg"
                    onClick={onProceedToPayment}
                    disabled={selectedSeats.size === 0 || !selectedDate || !selectedTimeSlot}
                >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Proceed to Payment
                </Button>

                {selectedSeats.size === 0 && (
                    <p className="text-xs text-center text-gray-500 -mt-2">
                        Please select at least one seat to continue
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
