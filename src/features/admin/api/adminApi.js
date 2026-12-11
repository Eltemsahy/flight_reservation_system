import { api, handleApiError } from '../../../shared/api/client';

export const listAdminResource = (endpoint, params) =>
  api.get(endpoint, { params }).catch(handleApiError);

export const createAdminResource = (endpoint, data) =>
  api.post(endpoint, data, {
    headers: { Prefer: 'return=representation' },
  }).catch(handleApiError);

export const updateAdminResource = (endpoint, identifierField, identifier, data) =>
  api.patch(endpoint, data, {
    params: { [identifierField]: `eq.${identifier}` },
  }).catch(handleApiError);

export const deleteAdminResource = (endpoint, identifierField, identifier) =>
  api.delete(endpoint, {
    params: { [identifierField]: `eq.${identifier}` },
  }).catch(handleApiError);

export const createAdminUser = (data) =>
  api.post('/rpc/admin_create_user', data).catch(handleApiError);
