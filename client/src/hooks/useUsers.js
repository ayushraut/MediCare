import { useState } from "react";
import { getUsers } from "../api/userApi";

const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getUsers();
      setUsers(result);
      return result;
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to fetch users");
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, error, fetchUsers };
};

export default useUsers;
