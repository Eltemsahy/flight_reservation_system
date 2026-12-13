import { api, handleApiError } from '../../../shared/api/client';
import type { AdminResource } from '../../../types';

export const listAdminResource = (
  endpoint: string,
  params: Record<string, string | number>,
) => api.get<AdminResource[]>(endpoint, { params }).catch(handleApiError);

export const createAdminResource = (endpoint: string, data: Record<string, unknown>) =>
  api.post(endpoint, data, {
    headers: { Prefer: 'return=representation' },
  }).catch(handleApiError);

export const updateAdminResource = (
  endpoint: string,
  identifierField: string,
  identifier: string | number,
  data: Record<string, unknown>,
) =>
  api.patch(endpoint, data, {
    params: { [identifierField]: `eq.${identifier}` },
  }).catch(handleApiError);

export const deleteAdminResource = (
  endpoint: string,
  identifierField: string,
  identifier: string | number,
) =>
  api.delete(endpoint, {
    params: { [identifierField]: `eq.${identifier}` },
  }).catch(handleApiError);

export const createAdminUser = (data: {
  username: unknown;
  email: unknown;
  password: unknown;
  role: unknown;
}) =>
  api.post('/rpc/admin_create_user', data).catch(handleApiError);
