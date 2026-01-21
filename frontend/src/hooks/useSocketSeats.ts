// src/hooks/useSocketSeats.ts
'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const BOOKING_SERVICE_URL = process.env.NEXT_PUBLIC_BOOKING_SERVICE_URL || 'http://localhost:4005';

interface UseSocketSeatsParams {
  movieId: string;
  cinemaHall: string;
  showDate: string;
  showTime: string;
  enabled?: boolean;
}

interface SeatsUpdateData {
  movieId: string;
  cinemaHall: string;
  showDate: string;
  showTime: string;
  bookedSeats: string[];
  count: number;
  timestamp: string;
}

interface UseSocketSeatsReturn {
  bookedSeats: string[];
  isConnected: boolean;
  error: string | null;
  refreshSeats: () => void;
}

/**
 * Custom hook to manage real-time seat availability via Socket.IO
 */
export function useSocketSeats({
  movieId,
  cinemaHall,
  showDate,
  showTime,
  enabled = true
}: UseSocketSeatsParams): UseSocketSeatsReturn {
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const refreshSeats = useCallback(() => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('request-seats', {
        movieId,
        cinemaHall,
        showDate,
        showTime
      });
    }
  }, [movieId, cinemaHall, showDate, showTime, isConnected]);

  useEffect(() => {
    // Don't connect if not enabled or missing required params
    if (!enabled || !movieId || !cinemaHall || !showDate || !showTime) {
      return;
    }

    // Create socket connection
    const socket = io(BOOKING_SERVICE_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current = socket;

    // Connection handlers
    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      setIsConnected(true);
      setError(null);

      // Join the show room
      socket.emit('join-show', {
        movieId,
        cinemaHall,
        showDate,
        showTime
      });
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
      setError('Failed to connect to booking service');
      setIsConnected(false);
    });

    // Seat update handler
    socket.on('seats-update', (data: SeatsUpdateData) => {
      console.log('📢 Received seat update:', {
        count: data.count,
        timestamp: data.timestamp
      });
      setBookedSeats(data.bookedSeats || []);
      setError(null);
    });

    // Error handler
    socket.on('error', (data: { message: string }) => {
      console.error('❌ Socket error:', data.message);
      setError(data.message);
    });

    // Cleanup on unmount or when params change
    return () => {
      if (socket) {
        socket.emit('leave-show');
        socket.disconnect();
        socketRef.current = null;
      }
    };
  }, [movieId, cinemaHall, showDate, showTime, enabled]);

  return {
    bookedSeats,
    isConnected,
    error,
    refreshSeats
  };
}
