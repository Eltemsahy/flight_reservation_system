import { api, handleApiError } from '../../../shared/api/client';

export const getFlights = (params = {}, signal) =>
  api.get('/flight_details', { params, signal }).catch(handleApiError);

export const getAirports = () =>
  api.get('/airports', {
    params: { select: '*,country:countries(*)', order: 'name.asc' },
  }).catch(handleApiError);

export const getAvailableSeats = (flightId) =>
  api.get('/seats', {
    params: {
      select: 'seat_number,class_type',
      flight_id: `eq.${flightId}`,
      is_available: 'eq.true',
      order: 'seat_number.asc',
    },
  }).catch(handleApiError);
