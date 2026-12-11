import { api, handleApiError } from '../../../shared/api/client';

export const registerUser = (userData) =>
  api.post('/rpc/register', userData).catch(handleApiError);

export const loginUser = async (username, password) => {
  try {
    const response = await api.post('/rpc/login', { username, password });
    localStorage.setItem('authToken', response.data.access_token);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const logoutUser = () => {
  localStorage.removeItem('authToken');
};

export const getUserProfile = () =>
  api.get('/rpc/me').catch(handleApiError);

export const checkAuth = async () => {
  if (!localStorage.getItem('authToken')) return false;
  try {
    await getUserProfile();
    return true;
  } catch {
    return false;
  }
};
