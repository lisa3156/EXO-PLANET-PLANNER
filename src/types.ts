export type BookingStatus = 'Pending' | 'Booked';

export interface TicketItem {
  id: string;
  date: string;
  seat: string;
  price: number;
  status: BookingStatus;
}

export interface FlightSegment {
  id: string;
  flightNo: string;
  seatNumber?: string;
  depAirport: string;
  arrAirport: string;
  depTime: string;
  arrTime: string;
  price: number;
  status: BookingStatus;
}

export interface HotelItem {
  id: string;
  name: string;
  checkIn: string;
  checkOut: string;
  price: number;
  status: BookingStatus;
}

export interface ConcertPlan {
  id: string;
  concertName: string;
  city: string;
  tickets: TicketItem[];
  departureFlights: FlightSegment[];
  returnFlights: FlightSegment[];
  hotels: HotelItem[];
  otherExpenses?: number;
  flightStatus: BookingStatus;
  hotelStatus: BookingStatus;
  remarks: string;
  createdAt: number;
}

export interface LedgerState {
  plans: ConcertPlan[];
  updatedAt: number;
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error' | 'offline';

export const CATEGORY_COLORS = {
  ticket: '#d98b9b',
  flight: '#7fb8d4',
  hotel: '#8fb8a8',
  other: '#c2aec0',
} as const;

export const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
