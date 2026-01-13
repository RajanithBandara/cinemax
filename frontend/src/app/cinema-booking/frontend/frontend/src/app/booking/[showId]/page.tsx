"use client";

import React, { useState, useEffect, use } from 'react';
import { SeatComponent } from '@/components/cinema/seat';
import { Seat, Show } from '@/types';
import { Loader2, Armchair, Monitor, Calendar, Clock, AlertCircle } from 'lucide-react';

const API_BASE_URL = "http://localhost:3000/api";

export default function BookingPage({ params }: { params: Promise<{ showId: string }> }) {
  const resolvedParams = use(params);
  const showId = resolvedParams.showId;

  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState<Show | null>(null);
  const [seatsByRow, setSeatsByRow] = useState<Record<string, Seat[]>>({});
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const showRes = await fetch(`${API_BASE_URL}/shows/${showId}`);
        const showData = await showRes.json();
        
        if(showData.success) {
            const showDetails: Show = showData.data;
            setShow(showDetails);
            
            const seatsRes = await fetch(`${API_BASE_URL}/seats/${showId}/available`);
            const seatsData = await seatsRes.json();

            if (seatsData.success) {
                const grouped = seatsData.data.reduce((acc: Record<string, Seat[]>, seat: Omit<Seat, 'price'>) => {
                    const seatWithPrice: Seat = {
                        ...seat,
                        price: showDetails.pricing[seat.type] || 0
                    };
                    
                    if (!acc[seat.row]) acc[seat.row] = [];
                    acc[seat.row].push(seatWithPrice);
                    return acc;
                }, {} as Record<string, Seat[]>);
                
                setSeatsByRow(grouped);
            }
        } else {
            console.error("Show data fetch failed:", showData);
            setShow(null);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (showId) {
        fetchData();
    }
  }, [showId]);

  const handleSeatClick = (seat: Seat) => {
    const isSelected = selectedSeats.find(s => s._id === seat._id);
    if (isSelected) {
      setSelectedSeats(prev => prev.filter(s => s._id !== seat._id));
    } else {
        if (selectedSeats.length >= 6) {
            alert("You can only select up to 6 seats.");
            return;
        }
        setSelectedSeats(prev => [...prev, seat]);
    }
  };

  const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const handleReserve = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/seats/${showId}/reserve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                seatNumbers: selectedSeats.map(s => s.seatNumber),
                userId: "user_6590a", 
            })
        });
        
        const data = await res.json();
        
        if(data.success) {
            alert("Seats Reserved Successfully! Proceeding to payment...");
        } else {
            alert(data.message || "Booking Failed");
        }
    } catch (error) {
        console.error("Reservation Error:", error);
        alert("Network error occurred. Please try again.");
    }
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-background text-foreground">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading Cinema Hall...</p>
    </div>
  );
  
  if (!show) return (
    <div className="h-screen flex flex-col items-center justify-center p-10 text-center bg-background">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Show Not Found</h1>
        <p className="text-muted-foreground">ID: {showId}</p>
        <p className="text-sm mt-4 text-muted-foreground">Please check if the backend is running and the Show ID is correct.</p>
    </div>
  );

  return (
    // Main Container: h-screen (Fixed Height), No Window Scroll
    <div className="h-screen flex flex-col bg-background text-foreground font-sans overflow-hidden">
      
      {/* 1. Fixed Header Section */}
      <div className="shrink-0 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10 px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{show.movieTitle}</h1>
                <div className="flex flex-wrap gap-4 text-muted-foreground text-sm font-medium mt-1">
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(show.showDate).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {show.showTime}</span>
                    <span className="bg-secondary px-2 py-0.5 rounded text-foreground text-xs">Screen {show.screenNumber}</span>
                </div>
            </div>
            
            <div className="flex flex-wrap gap-3 text-xs">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-card shadow-sm">
                    <div className="w-2.5 h-2.5 bg-card border border-border rounded-sm"></div> 
                    Standard <span className="font-bold">Rs.{show.pricing.standard}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-purple-50/10 border-purple-200/20 shadow-sm">
                    <div className="w-2.5 h-2.5 bg-purple-100 border border-purple-300 rounded-sm"></div> 
                    Premium <span className="font-bold text-purple-600">Rs.{show.pricing.premium}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-yellow-50/10 border-yellow-200/20 shadow-sm">
                    <div className="w-2.5 h-2.5 bg-yellow-100 border border-yellow-300 rounded-sm"></div> 
                    VIP <span className="font-bold text-yellow-600">Rs.{show.pricing.vip}</span>
                </div>
            </div>
        </div>
      </div>

      {/* 2. Main Content Area (Takes remaining height) */}
      <div className="flex-1 overflow-hidden p-4 md:p-6 bg-secondary/10">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            
            {/* Left Side: Seat Map (Scrollable inside) */}
            <div className="lg:col-span-8 h-full flex flex-col bg-card rounded-xl border shadow-sm overflow-hidden">
                {/* Visual Screen Indicator */}
                <div className="shrink-0 pt-8 pb-4 flex flex-col items-center justify-center relative z-10 px-4">
                    <div className="w-2/3 max-w-md h-1.5 bg-gradient-to-r from-transparent via-primary/40 to-transparent rounded-full blur-[1px]"></div>
                    <div className="flex items-center gap-2 text-muted-foreground/40 text-[9px] uppercase tracking-[0.4em] font-bold mt-2">
                        <Monitor size={12} /> Screen
                    </div>
                    <div className="absolute top-0 w-1/2 h-16 bg-primary/5 rounded-[50%] blur-3xl -z-10 pointer-events-none"></div>
                </div>

                {/* Scrollable Seat Grid Area */}
                <div className="flex-1 overflow-auto flex items-center justify-center p-4 min-h-0">
                    <div className="flex flex-col gap-3">
                        {Object.keys(seatsByRow).sort().map((rowLabel) => (
                            <div key={rowLabel} className="flex items-center gap-4 md:gap-8">
                                <span className="w-4 text-xs font-bold text-muted-foreground/50 text-center">{rowLabel}</span>
                                <div className="flex gap-1.5">
                                    {seatsByRow[rowLabel].map((seat) => (
                                        <SeatComponent
                                            key={seat._id}
                                            seat={seat}
                                            isSelected={!!selectedSeats.find(s => s._id === seat._id)}
                                            onSelect={handleSeatClick}
                                        />
                                    ))}
                                </div>
                                <span className="w-4 text-xs font-bold text-muted-foreground/50 text-center">{rowLabel}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Legend Footer */}
                <div className="shrink-0 p-4 border-t bg-secondary/5 flex flex-wrap justify-center gap-6 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm border bg-card"></div> Available</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-primary shadow-sm text-primary-foreground flex items-center justify-center text-[8px]">✓</div> Selected</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-muted opacity-50 cursor-not-allowed"></div> Booked</div>
                </div>
            </div>

            {/* Right Side: Booking Summary (Fixed Height with internal scroll) */}
            <div className="lg:col-span-4 h-full flex flex-col bg-card rounded-xl border shadow-sm overflow-hidden">
                <div className="shrink-0 p-5 border-b bg-secondary/5">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Armchair className="text-primary w-5 h-5" /> Booking Summary
                    </h2>
                </div>

                {/* Scrollable List */}
                <div className="flex-1 overflow-y-auto p-5 space-y-3 min-h-0">
                    {selectedSeats.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground/60 border-2 border-dashed border-secondary rounded-lg m-2">
                            <Armchair className="w-10 h-10 mb-2 opacity-20" />
                            <p className="text-sm font-medium">No seats selected</p>
                            <p className="text-xs">Click on the seats to proceed</p>
                        </div>
                    ) : (
                        selectedSeats.map((seat) => (
                            <div key={seat._id} className="flex justify-between items-center p-3 bg-background hover:bg-secondary/40 transition-colors rounded-lg border border-border group animate-in slide-in-from-left-2 duration-300">
                                <div>
                                    <p className="font-bold text-sm text-foreground flex items-center gap-2">
                                        <span className="bg-primary/10 text-primary px-1.5 rounded text-xs w-6 h-6 flex items-center justify-center">{seat.row}</span>
                                        <span>Seat {seat.column}</span>
                                    </p>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 capitalize ml-8">{seat.type} Class</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium text-sm">Rs. {seat.price}</p>
                                    <button 
                                        onClick={() => handleSeatClick(seat)}
                                        className="text-[10px] text-destructive hover:underline opacity-60 hover:opacity-100 transition-opacity"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Fixed Bottom Checkout */}
                <div className="shrink-0 p-5 bg-secondary/10 border-t space-y-4">
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                            <span>Selected ({selectedSeats.length})</span>
                            <span>Subtotal</span>
                        </div>
                        <div className="flex justify-between items-center text-xl font-bold">
                            <span>Total</span>
                            <span className="text-primary">Rs. {totalAmount.toFixed(2)}</span>
                        </div>
                    </div>

                    <button
                        onClick={handleReserve}
                        disabled={selectedSeats.length === 0}
                        className="w-full bg-primary text-primary-foreground h-12 rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20 active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        Proceed to Checkout
                    </button>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}