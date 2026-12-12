import api from "./axios";
import {
  FORGOT_PASSWORD_API,
  LOGIN_API,
  REGISTER_API,
  RESET_PASSWORD_API,
} from "./apiEndpoints";

export const login = async (credentials) => {
  const response = await api.post(LOGIN_API, credentials);
  return response.data;
};

export const register = async (user) => {
  const response = await api.post(REGISTER_API, user);
  return response.data;
};

export const requestPasswordReset = async (email) => {
  const response = await api.post(FORGOT_PASSWORD_API, { email });
  return response.data;
};

export const resetPassword = async (passwordReset) => {
  const response = await api.post(RESET_PASSWORD_API, passwordReset);
  return response.data;
};
