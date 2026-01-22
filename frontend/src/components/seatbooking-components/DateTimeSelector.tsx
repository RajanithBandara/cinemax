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
        <div className="bg-transparent">
            {/* Header part is usually handled by the parent layout, so we just focus on content */}
            
            <div className="space-y-6">
                {/* Date Selection */}
                <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Select Date
                    </label>
                    {availableDates.length > 0 ? (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2"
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
                                            className={`w-full h-auto py-2 px-1 transition-all rounded-xl border flex flex-col items-center gap-0.5 ${
                                                isSelected
                                                    ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900 shadow-md ring-2 ring-slate-200'
                                                    : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300 shadow-sm'
                                            } ${isPast ? 'opacity-40 cursor-not-allowed' : ''}`}
                                        >
                                            <span className="text-[10px] font-bold uppercase opacity-80">
                                                {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                                            </span>
                                            <span className="text-lg font-black leading-none my-0.5">
                                                {dateObj.getDate()}
                                            </span>
                                            <span className="text-[10px] font-bold uppercase opacity-80">
                                                {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                                            </span>
                                        </Button>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    ) : (
                        <Alert className="bg-slate-50 border-slate-200 text-slate-600 rounded-xl">
                            <Info className="h-4 w-4 text-slate-400" />
                            <AlertDescription className="text-sm font-medium">No dates available</AlertDescription>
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
                            <Separator className="my-6 bg-slate-100" />
                            
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Clock className="w-3 h-3" /> Select Showtime
                                </label>
                                {getTimeSlots().length > 0 ? (
                                    <motion.div
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="visible"
                                        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-2"
                                    >
                                        {getTimeSlots().map((time) => {
                                            const isSelected = selectedTimeSlot === time;
                                            return (
                                                <motion.div key={time} variants={itemVariants}>
                                                    <Button
                                                        variant={isSelected ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => onTimeSelect(time)}
                                                        className={`w-full font-bold text-sm py-2.5 rounded-xl border transition-all ${
                                                            isSelected
                                                                ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900 shadow-md ring-2 ring-slate-200'
                                                                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300 shadow-sm'
                                                        }`}
                                                    >
                                                        {time}
                                                    </Button>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                ) : (
                                    <Alert className="bg-slate-50 border-slate-200 text-slate-600 rounded-xl">
                                        <Info className="h-4 w-4 text-slate-400" />
                                        <AlertDescription className="text-sm font-medium">No showtimes available</AlertDescription>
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
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2 }}
                            className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-3 shadow-sm"
                        >
                            <div className="flex items-center justify-center gap-3 text-sm">
                                <div className="flex items-center gap-1.5 text-slate-600">
                                    <Calendar className="w-4 h-4 text-slate-400" />
                                    <span className="font-bold text-slate-800">
                                        {new Date(selectedDate).toLocaleDateString('en-US', {
                                            weekday: 'short',
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className="h-4 w-px bg-slate-300"></div>
                                <div className="flex items-center gap-1.5 text-slate-600">
                                    <Clock className="w-4 h-4 text-slate-400" />
                                    <span className="font-bold text-slate-800">{selectedTimeSlot}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}