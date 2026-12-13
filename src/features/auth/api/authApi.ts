import { api, handleApiError } from '../../../shared/api/client';
import type { LoginResponse, UserProfile } from '../../../types';

interface RegistrationData {
  username: string;
  email: string;
  password: string;
}

export const registerUser = (userData: RegistrationData) =>
  api.post('/rpc/register', userData).catch(handleApiError);

export const loginUser = async (
  username: string,
  password: string,
): Promise<LoginResponse> => {
  try {
    const response = await api.post<LoginResponse>('/rpc/login', { username, password });
    localStorage.setItem('authToken', response.data.access_token);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const logoutUser = () => {
  localStorage.removeItem('authToken');
};

export const getUserProfile = () =>
  api.get<UserProfile>('/rpc/me').catch(handleApiError);

export const checkAuth = async () => {
  if (!localStorage.getItem('authToken')) return false;
  try {
    await getUserProfile();
    return true;
  } catch {
    return false;
  }
};
