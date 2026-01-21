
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
            return `${baseClass} bg-gray-800 text-gray-600 cursor-not-allowed opacity-50`;
        }
        if (seat.status === 'reserved' || isReserved) {
            return `${baseClass} bg-gray-700 text-gray-500 cursor-not-allowed`;
        }
        if (isSelected) {
            return `${baseClass} bg-yellow-500 text-black shadow-md ring-2 ring-yellow-400 ring-offset-2 ring-offset-gray-900`;
        }

        switch (seat.category) {
            case 'VIP':
                return `${baseClass} bg-gradient-to-br from-amber-900/40 to-amber-800/40 text-amber-300 border-2 border-amber-700 hover:border-amber-500 hover:shadow-md cursor-pointer`;
            case 'PREMIUM':
                return `${baseClass} bg-gradient-to-br from-violet-900/40 to-violet-800/40 text-violet-300 border-2 border-violet-700 hover:border-violet-500 hover:shadow-md cursor-pointer`;
            case 'ACCESSIBLE':
                return `${baseClass} bg-gradient-to-br from-blue-900/40 to-blue-800/40 text-blue-300 border-2 border-blue-700 hover:border-blue-500 hover:shadow-md cursor-pointer`;
            default:
                return `${baseClass} bg-gray-800 text-gray-300 border-2 border-gray-700 hover:border-yellow-500 hover:shadow-sm cursor-pointer`;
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
            <DialogContent className="max-w-[90vw] h-[95vh] bg-gray-900 border-gray-800 p-0 flex flex-col data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-90 data-[state=closed]:duration-200">
                <DialogHeader className="border-b border-gray-800 pb-4 px-6 pt-6 shrink-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-xl font-semibold text-white">
                                Select Seats
                            </DialogTitle>
                            <DialogDescription className="text-sm text-gray-400 mt-1">
                                {hallName} • {capacity} seats
                            </DialogDescription>
                        </div>
                        <Badge variant="outline" className="text-sm font-medium border-yellow-700 text-yellow-400 bg-yellow-500/20">
                            {selectedSeats.size} Selected
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4 overflow-y-auto flex-1">
                    {/* Screen */}
                    <div className="relative px-8">
                        <div className="w-full bg-gradient-to-b from-gray-700 to-gray-800 text-white text-center py-3 rounded-t-2xl shadow-lg">
                            <div className="flex items-center justify-center gap-2">
                                <Monitor className="w-4 h-4 text-yellow-500" />
                                <span className="text-xs font-semibold tracking-wider uppercase">Screen</span>
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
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
                                        <div className="w-7 h-9 flex items-center justify-center text-xs font-bold text-gray-500">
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
                                        <div className="w-7 h-9 flex items-center justify-center text-xs font-bold text-gray-500">
                                            {String.fromCharCode(65 + rowIndex)}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Legend */}
                    <div className="px-8">
                        <Separator className="bg-gray-800 mb-4" />
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gray-800 border-2 border-gray-700 rounded flex-shrink-0"></div>
                                <div className="text-xs">
                                    <div className="font-semibold text-white">Regular</div>
                                    <div className="text-gray-400">{currency}{getSeatPrice('REGULAR')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-violet-900/40 to-violet-800/40 border-2 border-violet-700 rounded flex-shrink-0 relative">
                                    <Star className="w-3 h-3 absolute -top-1 -right-1 text-violet-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-white">Premium</div>
                                    <div className="text-gray-400">{currency}{getSeatPrice('PREMIUM')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-amber-900/40 to-amber-800/40 border-2 border-amber-700 rounded flex-shrink-0 relative">
                                    <Crown className="w-3 h-3 absolute -top-1 -right-1 text-amber-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-white">VIP</div>
                                    <div className="text-gray-400">{currency}{getSeatPrice('VIP')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-gradient-to-br from-blue-900/40 to-blue-800/40 border-2 border-blue-700 rounded flex-shrink-0 relative">
                                    <Accessibility className="w-3 h-3 absolute -top-1 -right-1 text-blue-600" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-white">Accessible</div>
                                    <div className="text-gray-400">{currency}{getSeatPrice('ACCESSIBLE')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-yellow-500 rounded shrink-0 flex items-center justify-center">
                                    <Check className="w-4 h-4 text-black" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-semibold text-white">Selected</div>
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
                                <div className="bg-yellow-500/10 border-2 border-yellow-700 rounded-lg p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-semibold text-white">
                                                {selectedSeats.size} Seat{selectedSeats.size !== 1 ? 's' : ''} Selected
                                            </div>
                                            <div className="text-xs text-yellow-400 mt-1 font-medium">
                                                {Array.from(selectedSeats).join(', ')}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-yellow-500">
                                                {currency}{totalPrice.toFixed(2)}
                                            </div>
                                            <div className="text-xs text-yellow-400 font-medium">Total</div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="border-t border-gray-800 pt-4 flex gap-3 px-6 pb-6 shrink-0">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800 font-semibold bg-transparent"
                    >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                    </Button>
                    <Button
                        onClick={onClose}
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold shadow-sm"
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