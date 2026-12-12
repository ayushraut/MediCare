import api from "./axios";

export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const register = async (user) => {
  const response = await api.post("/auth/register", user);
  return response.data;
};

export const requestPasswordReset = async (email) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async (passwordReset) => {
  const response = await api.post("/auth/reset-password", passwordReset);
  return response.data;
};
