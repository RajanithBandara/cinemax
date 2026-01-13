import React from 'react';
import { Seat as SeatType } from '@/types';
import { cn } from '@/lib/utils';

interface SeatProps {
  seat: SeatType;
  isSelected: boolean;
  onSelect: (seat: SeatType) => void;
}

export const SeatComponent: React.FC<SeatProps> = ({ seat, isSelected, onSelect }) => {
  // Backend Status එක අනුව පාට තීරණය කිරීම
  const isUnavailable = seat.status === 'booked' || seat.status === 'reserved' || seat.status === 'blocked';
  
  // Seat Type එක අනුව පාට වෙනස් කිරීම (VIP/Premium)
  const getSeatColorClass = () => {
    if (isUnavailable) return "bg-muted text-muted-foreground cursor-not-allowed border-transparent opacity-50";
    if (isSelected) return "bg-primary text-primary-foreground border-primary shadow-md ring-2 ring-primary ring-offset-1 scale-110 z-10";
    
    // Available Seats styling based on type
    switch (seat.type) {
      case 'vip':
        return "border-yellow-500/50 bg-yellow-50/50 text-yellow-700 hover:bg-yellow-100 hover:border-yellow-600";
      case 'premium':
        return "border-purple-500/50 bg-purple-50/50 text-purple-700 hover:bg-purple-100 hover:border-purple-600";
      default: // standard
        return "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary";
    }
  };

  return (
    <button
      disabled={isUnavailable}
      onClick={() => onSelect(seat)}
      className={cn(
        "h-8 w-8 m-[2px] rounded-t-lg rounded-b-sm flex items-center justify-center text-[10px] font-bold transition-all duration-200 border",
        getSeatColorClass()
      )}
      title={`${seat.type.toUpperCase()} - ${seat.seatNumber} (Rs. ${seat.price})`}
    >
      {/* Show only column number for cleaner look */}
      {seat.column}
    </button>
  );
};