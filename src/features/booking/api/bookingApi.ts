import { api, handleApiError } from '../../../shared/api/client';
import type { Passenger, PassengerInput } from '../../../types';

export const getPassengers = () =>
  api.get<Passenger[]>('/passengers', {
    params: { select: 'id,name', order: 'name.asc' },
  }).catch(handleApiError);

export const createPassenger = (passenger: PassengerInput) =>
  api.post<Passenger[]>('/passengers', passenger, {
    headers: { Prefer: 'return=representation' },
  }).catch(handleApiError);

export const createReservation = (reservation: {
  passenger_id: number;
  flight_id: number;
  seat_number: string;
}) =>
  api.post('/rpc/create_reservation', reservation).catch(handleApiError);
