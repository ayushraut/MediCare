import api from "./axios";
import { GET_USERS_API } from "./apiEndpoints";

export const getUsers = async () => {
  const response = await api.get(GET_USERS_API);
  return response.data;
};
