export interface Country {
  code: string;
  name: string;
  continent?: string;
  official_language?: string;
  is_schengen_zone_member?: boolean;
}

export interface Airport {
  code: string;
  name: string;
  location?: string;
  country_code?: string;
  country?: Country;
}

export interface Airline {
  id: number;
  name: string;
}

export interface Passenger {
  id: number;
  name: string;
  email?: string;
  phone_number?: string;
  nationality?: string;
}

export interface Seat {
  seat_number: string;
  class_type: string;
}

export interface Flight {
  id?: number;
  flight_number?: string;
  departure_code?: string;
  destination_code?: string;
  departure_time?: string;
  arrival_time?: string;
  available_seats?: number | string;
  gate?: string;
  terminal?: string;
  airline?: Airline;
  departure_airport?: Airport;
  destination_airport?: Airport;
}

export interface ReservedFlight extends Flight {
  id: number;
  reservation_id: number;
  seats?: Seat[];
}

export interface PassengerInput {
  name: string;
  email: string;
  phone_number: string;
  nationality: string;
}

export interface AdminResource {
  [key: string]: unknown;
  id?: string | number;
  code?: string;
  promo_id?: string;
}

export type AdminEntityKey =
  | 'countries'
  | 'airports'
  | 'airlines'
  | 'flights'
  | 'passengers'
  | 'promotions'
  | 'users';

export interface EntityConfiguration {
  fields: readonly string[];
  required: readonly string[];
  endpoint: string;
}

export interface LoginResponse {
  access_token: string;
  username: string;
}

export interface UserProfile {
  username: string;
}
