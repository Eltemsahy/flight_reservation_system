import { api, handleApiError } from '../../../shared/api/client';
import type { Airport, Flight, Seat } from '../../../types';

type FlightFilters = Record<string, string | number>;

export const getFlights = (params: FlightFilters = {}, signal?: AbortSignal) =>
  api.get<Flight[]>('/flight_details', { params, signal }).catch(handleApiError);

export const getAirports = () =>
  api.get<Airport[]>('/airports', {
    params: { select: '*,country:countries(*)', order: 'name.asc' },
  }).catch(handleApiError);

export const getAvailableSeats = (flightId: number) =>
  api.get<Seat[]>('/seats', {
    params: {
      select: 'seat_number,class_type',
      flight_id: `eq.${flightId}`,
      is_available: 'eq.true',
      order: 'seat_number.asc',
    },
  }).catch(handleApiError);
