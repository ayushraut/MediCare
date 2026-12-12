import { useState } from "react";
import { getUsers } from "../api/userApi";
import useTranslation from "./useTranslation";

const useUsers = () => {
  const { t } = useTranslation("users");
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
      setError(requestError.response?.data?.message || t("list.failed"));
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, error, fetchUsers };
};

export default useUsers;
