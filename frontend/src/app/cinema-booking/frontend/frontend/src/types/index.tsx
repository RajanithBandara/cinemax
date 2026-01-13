export type SeatType = 'standard' | 'premium' | 'vip';
export type SeatStatus = 'available' | 'reserved' | 'booked' | 'blocked';

export interface Seat {
  _id: string;
  seatNumber: string; // e.g., "A1"
  row: string;
  column: number;
  type: SeatType;
  status: SeatStatus;
  price: number; // Frontend calculated
}

export interface Show {
  _id: string;
  movieTitle: string;
  showTime: string;
  showDate: string;
  screenNumber: number;
  pricing: {
    standard: number;
    premium: number;
    vip: number;
    [key: string]: number; // Index signature to allow dynamic access
  };
  seatLayout: {
    totalRows: number;
    totalColumns: number;
  };
}