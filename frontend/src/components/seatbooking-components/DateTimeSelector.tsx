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
        <Card className="border border-gray-800 shadow-xl bg-gray-900">
            <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-yellow-500" />
                    <CardTitle className="text-base font-semibold text-white">Select Date & Time</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4">
                {/* Date Selection */}
                <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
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
                                                    ? 'bg-yellow-500 hover:bg-yellow-600 text-black scale-105 shadow-sm border-yellow-500'
                                                    : 'hover:bg-gray-800 hover:border-yellow-500/50 border-gray-700 bg-transparent text-gray-300'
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
                        <Alert className="py-2 bg-gray-800 border-gray-700 text-gray-300">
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
                            <Separator className="my-2 bg-gray-800" />
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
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
                                                                ? 'bg-yellow-500 hover:bg-yellow-600 text-black scale-105 shadow-sm border-yellow-500'
                                                                : 'hover:bg-gray-800 hover:border-yellow-500/50 border-gray-700 bg-transparent text-gray-300'
                                                        }`}
                                                    >
                                                        {time}
                                                    </Button>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                ) : (
                                    <Alert className="py-2 bg-gray-800 border-gray-700 text-gray-300">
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
                            className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-2.5"
                        >
                            <div className="flex items-center justify-center gap-2.5 text-yellow-400 text-xs">
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span className="font-semibold">
                                        {new Date(selectedDate).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </span></div>
                                <span className="text-gray-600">•</span>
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
