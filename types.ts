
export enum BusType {
  ORDINARY = 'Ordinary',
  FAST_PASSENGER = 'Fast Passenger',
  SUPER_FAST = 'Super Fast',
  MINNAL = 'Minnal',
  SWIFT_GARUDA = 'Swift Garuda',
  SWIFT_SUPER_FAST = 'Swift Super Fast'
}

export interface Stop {
  name: string;
  time: string;
  isReached: boolean;
}

export interface Bus {
  id: string;
  routeNumber: string;
  type: BusType;
  source: string;
  destination: string;
  departureTime: string; // Scheduled
  arrivalTime: string;   // Scheduled
  expectedDepartureTime: string; // Real-time
  expectedArrivalTime: string;   // Real-time
  totalDuration: string;
  delayMinutes: number;
  countdownMinutes: number;
  currentStatus: string;
  description: string;
  stops: Stop[];
  capacity: number;
  availableSeats: number;
  latitude: number;
  longitude: number;
  fare: number; // Added for price filtering
}

export interface Filters {
  busTypes: BusType[];
  timeRange: 'all' | 'morning' | 'afternoon' | 'evening' | 'night';
  maxPrice: number;
}

export interface SearchQuery {
  from: string;
  to: string;
  date: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}
