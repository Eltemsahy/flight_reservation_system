import { api, handleApiError } from '../../../shared/api/client';
import type { ReservedFlight } from '../../../types';

export const getMyFlights = () =>
  api.get<ReservedFlight[]>('/rpc/my_flights').catch(handleApiError);

export const cancelReservation = (reservationId: number) =>
  api.post('/rpc/cancel_reservation', { reservation_id: reservationId }).catch(handleApiError);
