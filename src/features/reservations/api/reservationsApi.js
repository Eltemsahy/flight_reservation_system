import { api, handleApiError } from '../../../shared/api/client';

export const getMyFlights = () =>
  api.get('/rpc/my_flights').catch(handleApiError);

export const cancelReservation = (reservationId) =>
  api.post('/rpc/cancel_reservation', { reservation_id: reservationId }).catch(handleApiError);
