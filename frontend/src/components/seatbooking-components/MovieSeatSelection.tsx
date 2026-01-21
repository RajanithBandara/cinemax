'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Monitor, Check, X, Crown, Star, Accessibility } from 'lucide-react';

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'VIP' | 'ACCESSIBLE';
type SeatStatus = 'available' | 'reserved' | 'booked' | 'blocked';

type Seat = {
    row: number;
    col: number;
    label: string;
    category: SeatCategory;
    isAccessible: boolean;
    status?: SeatStatus;
};

type SeatLayout = {
    rows: number;
    cols: number;
    seats: Seat[];
};

type MovieSeatSelectionProps = {
    isOpen: boolean;
    onClose: () => void;
    seatLayout: SeatLayout;
    selectedSeats: Set<string>;
    reservedSeats: Set<string>;
    onSeatToggle: (seatLabel: string, status?: SeatStatus) => void;
    getSeatPrice: (category: SeatCategory) => number;
    currency: string;
    capacity: number;
    hallName: string;
};

export default function MovieSeatSelection({
                                               isOpen,
                                               onClose,
                                               seatLayout,
                                               selectedSeats,
                                               reservedSeats,
                                               onSeatToggle,
                                               getSeatPrice,
                                               currency,
                                               capacity,
                                               hallName
                                           }: MovieSeatSelectionProps) {
    const createSeatGrid = () => {
        const grid: (Seat | null)[][] = Array(seatLayout.rows)
            .fill(null)
            .map(() => Array(seatLayout.cols).fill(null));

        seatLayout.seats.forEach(seat => {
            if (seat.row > 0 && seat.col > 0 && seat.row <= seatLayout.rows && seat.col <= seatLayout.cols) {
                grid[seat.row - 1][seat.col - 1] = seat;
            }
        });

        return grid;
    };

    const getSeatClassName = (seat: Seat, isSelected: boolean, isReserved: boolean): string => {
        const baseClass = 'w-9 h-9 text-[10px] font-semibold rounded transition-all duration-150 flex items-center justify-center relative will-change-transform';

        if (seat.status === 'booked' || seat.status === 'blocked') {
            return `${baseClass} bg-neutral-200 text-neutral-400 cursor-not-allowed opacity-50`;
        }
        if (seat.status === 'reserved' || isReserved) {
            return `${baseClass} bg-neutral-300 text-neutral-500 cursor-not-allowed`;
        }
        if (isSelected) {
            return `${baseClass} bg-emerald-600 text-white shadow-md ring-2 ring-emerald-500 ring-offset-2`;
        }

        switch (seat.category) {
            case 'VIP':
                return `${baseClass} bg-gradient-to-br from-amber-50 to-amber-100 text-amber-900 border-2 border-amber-300 hover:border-amber-500 hover:shadow-md cursor-pointer`;
            case 'PREMIUM':
                return `${baseClass} bg-gradient-to-br from-violet-50 to-violet-100 text-violet-900 border-2 border-violet-300 hover:border-violet-500 hover:shadow-md cursor-pointer`;
            case 'ACCESSIBLE':
                return `${baseClass} bg-gradient-to-br from-blue-50 to-blue-100 text-blue-900 border-2 border-blue-300 hover:border-blue-500 hover:shadow-md cursor-pointer`;
            default:
                return `${baseClass} bg-white text-neutral-700 border-2 border-neutral-200 hover:border-emerald-400 hover:shadow-sm cursor-pointer`;
        }
    };

    const getCategoryIcon = (category: SeatCategory) => {
        const iconClass = "w-3 h-3 absolute -top-1 -right-1";
        switch (category) {
            case 'VIP':
                return <Crown className={`${iconClass} text-amber-600`} />;
            case 'PREMIUM':
                return <Star className={`${iconClass} text-violet-600`} />;
            case 'ACCESSIBLE':
                return <Accessibility className={`${iconClass} text-blue-600`} />;
            default:
                return null;
        }
    };

    const seatGrid = createSeatGrid();
    const totalPrice = Array.from(selectedSeats).reduce((sum, seatLabel) => {
        const seat = seatLayout.seats.find(s => s.label === seatLabel);
        return sum + (seat ? getSeatPrice(seat.category) : 0);
    }, 0);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.01, delayChildren: 0 }
        }
    };

    const rowVariants = {
        hidden: { opacity: 0, x: -10 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.2 }
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-[90vw] h-[95vh] bg-white border-emerald-200 p-0 flex flex-col data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-90 data-[state=closed]:duration-200">
                <DialogHeader className="border-b border-emerald-100 pb-4 px-6 pt-6 shrink-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-xl font-semibold text-slate-900">
                                Select Seats
                            </DialogTitle>
                            <DialogDescription className="text-sm text-slate-600 mt-1">
                                {hallName} • {capacity} seats
                            </DialogDescription>
                        </div>
                        <Badge variant="outline" className="text-sm font-medium border-emerald-300 text-emerald-700 bg-emerald-50">
                            {selectedSeats.size} Selected
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4 overflow-y-auto flex-1">
                    {/* Screen */}
                    <div className="relative px-8">
                        <div className="w-full bg-gradient-to-b from-emerald-800 to-emerald-900 text-white text-center py-3 rounded-t-2xl shadow-lg">
                            <div className="flex items-center justify-center gap-2">
                                <Monitor className="w-4 h-4" />
                                <span className="text-xs font-semibold tracking-wider uppercase">Screen</span>
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent"></div>
                    </div>

                    {/* Seat Grid */}
                    <div className="overflow-x-auto">
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="inline-block min-w-full px-8"
                        >
                            <div className="space-y-2">
                                {seatGrid.map((row, rowIndex) => (
                                    <motion.div
                                        key={rowIndex}
                                        variants={rowVariants}
                                        className="flex gap-2 justify-center items-center"
                                    >
                                        {/* Row Label */}
                                        <div className="w-7 h-9 flex items-center justify-center text-xs font-bold text-neutral-400">
                                            {String.fromCharCode(65 + rowIndex)}
                                        </div>

                                        {/* Seats */}
                                        {row.map((seat, colIndex) => (
                                            <div key={colIndex}>
                                                {seat ? (
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.98 }}
                                                        transition={{ duration: 0.15 }}
                                                        onClick={() => onSeatToggle(seat.label, seat.status)}
                                                        className={getSeatClassName(
                                                            seat,
                                                            selectedSeats.has(seat.label),
                                                            reservedSeats.has(seat.label)
                                                        )}
                                                        disabled={
                                                            (seat.status !== 'available' && seat.status !== undefined) ||
                                                            reservedSeats.has(seat.label)
                                                        }
                                                        title={`${seat.label} - ${seat.category} - ${currency}${getSeatPrice(seat.category)}`}
                                                    >
                                                        {!selectedSeats.has(seat.label) && getCategoryIcon(seat.category)}
                                                        {selectedSeats.has(seat.label) && (
                                                            <Check className="w-4 h-4 absolute font-bold" />
                                                        )}
                                                        {!selectedSeats.has(seat.label) && (
                                                            <span className="font-bold">{seat.col}</span>
                                                        )}
                                                    </motion.button>
                                                ) : (
                                                    <div className="w-9 h-9" />
                                                )}
                                            </div>
                                        ))}

                                        {/* Row Label (Right) */}
                                        <div className="w-7 h-9 flex items-center justify-center text-xs font-bold text-neutral-400">
                                            {String.fromCharCode(65 + rowIndex)}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Legend */}
                    <div className="px-8">
                        <Separator className="bg-neutral-200 mb-4" />
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-white border-2 border-neutral-200 rounded flex-shrink-0"></div>
                                <div className="text-xs">
                                    <div className="font-semibold text-neutral-900">Regular</div>
                                    <div className="text-neutral-500">{currency}{getSeatPrice('REGULAR')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-violet-50 to-violet-100 border-2 border-violet-300 rounded flex-shrink-0 relative">
                                    <Star className="w-3 h-3 absolute -top-1 -right-1 text-violet-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-neutral-900">Premium</div>
                                    <div className="text-neutral-500">{currency}{getSeatPrice('PREMIUM')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300 rounded flex-shrink-0 relative">
                                    <Crown className="w-3 h-3 absolute -top-1 -right-1 text-amber-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-neutral-900">VIP</div>
                                    <div className="text-neutral-500">{currency}{getSeatPrice('VIP')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded flex-shrink-0 relative">
                                    <Accessibility className="w-3 h-3 absolute -top-1 -right-1 text-blue-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-neutral-900">Accessible</div>
                                    <div className="text-neutral-500">{currency}{getSeatPrice('ACCESSIBLE')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-emerald-600 rounded shrink-0 flex items-center justify-center">
                                    <Check className="w-4 h-4 text-white" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-neutral-900">Selected</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Selected Seats Summary */}
                    <AnimatePresence>
                        {selectedSeats.size > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                className="px-8"
                            >
                                <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-lg p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-semibold text-emerald-900">
                                                {selectedSeats.size} Seat{selectedSeats.size !== 1 ? 's' : ''} Selected
                                            </div>
                                            <div className="text-xs text-emerald-700 mt-1 font-medium">
                                                {Array.from(selectedSeats).join(', ')}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-emerald-900">
                                                {currency}{totalPrice.toFixed(2)}
                                            </div>
                                            <div className="text-xs text-emerald-700 font-medium">Total</div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="border-t border-emerald-100 pt-4 flex gap-3 px-6 pb-6 shrink-0">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="flex-1 border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-semibold"
                    >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                    </Button>
                    <Button
                        onClick={onClose}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm"
                        disabled={selectedSeats.size === 0}
                    >
                        <Check className="w-4 h-4 mr-2" />
                        Confirm ({selectedSeats.size})
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
