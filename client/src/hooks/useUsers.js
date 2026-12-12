import { useState } from "react";
import { getUsers } from "../api/userApi";
import useTranslation from "./useTranslation";
import useSnackbar from "./useSnackbar";

const useUsers = () => {
  const { t } = useTranslation("users");
  const { showSnackbar } = useSnackbar();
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
      const message = requestError.response?.data?.message || t("listFailed");
      setError(message);
      showSnackbar(message, "warning");
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, error, fetchUsers };
};

export default useUsers;
