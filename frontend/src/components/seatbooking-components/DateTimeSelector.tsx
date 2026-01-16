'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Clock, Info } from 'lucide-react';

type ShowingTime = {
    _id?: string;
    date: string;
    time: string;
    hallId?: string;
    isAvailable?: boolean;
};

type DateTimeSelectorProps = {
    availableDates: string[];
    selectedDate: string;
    selectedTimeSlot: string;
    showingTimes?: ShowingTime[];
    onDateSelect: (date: string) => void;
    onTimeSelect: (time: string) => void;
};

export default function DateTimeSelector({
         availableDates,
         selectedDate,
         selectedTimeSlot,
         showingTimes,
         onDateSelect,
         onTimeSelect
     }: DateTimeSelectorProps) {
    const getTimeSlots = (): string[] => {
        if (!showingTimes || !selectedDate) return [];

        return showingTimes
            .filter(st => st.date === selectedDate && st.isAvailable !== false)
            .map(st => st.time)
            .sort();
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <Card className="border-none shadow-lg bg-white">
            <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <CardTitle className="text-base font-semibold">Select Date & Time</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4">
                {/* Date Selection */}
                <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-neutral-600 uppercase tracking-wide">
                        Date
                    </label>
                    {availableDates.length > 0 ? (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-1.5"
                        >
                            {availableDates.map((date) => {
                                const dateObj = new Date(date);
                                const isSelected = selectedDate === date;
                                const isPast = dateObj < new Date(new Date().setHours(0, 0, 0, 0));

                                return (
                                    <motion.div key={date} variants={itemVariants}>
                                        <Button
                                            variant={isSelected ? "default" : "outline"}
                                            size="sm"
                                            disabled={isPast}
                                            onClick={() => onDateSelect(date)}
                                            className={`w-full h-auto py-1.5 px-1 transition-all ${
                                                isSelected
                                                    ? 'bg-emerald-600 hover:bg-emerald-700 scale-105 shadow-sm'
                                                    : 'hover:bg-emerald-50 hover:border-emerald-400 border-neutral-200'
                                            } ${isPast ? 'opacity-40' : ''}`}
                                        >
                                            <div className="flex flex-col items-center gap-0">
                                                <span className="text-[9px] font-medium opacity-70">
                                                    {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                                                </span>
                                                <span className="text-base font-bold leading-none my-0.5">
                                                    {dateObj.getDate()}
                                                </span>
                                                <span className="text-[9px] font-medium opacity-70">
                                                    {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                                                </span>
                                            </div>
                                        </Button>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    ) : (
                        <Alert className="py-2">
                            <Info className="h-4 w-4" />
                            <AlertDescription className="text-sm">No dates available</AlertDescription>
                        </Alert>
                    )}
                </div>

                {/* Time Slot Selection */}
                <AnimatePresence mode="wait">
                    {selectedDate && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Separator className="my-2" />
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-neutral-600 uppercase tracking-wide">
                                    Showtime
                                </label>
                                {getTimeSlots().length > 0 ? (
                                    <motion.div
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="visible"
                                        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-1.5"
                                    >
                                        {getTimeSlots().map((time) => {
                                            const isSelected = selectedTimeSlot === time;
                                            return (
                                                <motion.div key={time} variants={itemVariants}>
                                                    <Button
                                                        variant={isSelected ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => onTimeSelect(time)}
                                                        className={`w-full font-semibold text-xs py-2 transition-all ${
                                                            isSelected
                                                                ? 'bg-emerald-600 hover:bg-emerald-700 scale-105 shadow-sm'
                                                                : 'hover:bg-emerald-50 hover:border-emerald-400 border-neutral-200'
                                                        }`}
                                                    >
                                                        {time}
                                                    </Button>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                ) : (
                                    <Alert className="py-2">
                                        <Info className="h-4 w-4" />
                                        <AlertDescription className="text-sm">No showtimes available</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Selected Show Info */}
                <AnimatePresence mode="wait">
                    {selectedDate && selectedTimeSlot && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-lg p-2.5"
                        >
                            <div className="flex items-center justify-center gap-2.5 text-emerald-800 text-xs">
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span className="font-semibold">
                                        {new Date(selectedDate).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </span></div>
                                <span className="text-neutral-400">•</span>
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="font-semibold">{selectedTimeSlot}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </CardContent>
        </Card>
    );
}
