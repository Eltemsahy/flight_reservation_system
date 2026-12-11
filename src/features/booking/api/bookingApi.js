import { api, handleApiError } from '../../../shared/api/client';

export const getPassengers = () =>
  api.get('/passengers', {
    params: { select: 'id,name', order: 'name.asc' },
  }).catch(handleApiError);

export const createPassenger = (passenger) =>
  api.post('/passengers', passenger, {
    headers: { Prefer: 'return=representation' },
  }).catch(handleApiError);

export const createReservation = (reservation) =>
  api.post('/rpc/create_reservation', reservation).catch(handleApiError);
