import { useCallback, useState } from "react";
import useSnackbar from "./useSnackbar";

const useApiRequest = (request, fallbackMessage = "Request failed") => {
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError("");

    try {
      return await request(...args);
    } catch (requestError) {
      const message = requestError.response?.data?.message || fallbackMessage;
      setError(message);
      showSnackbar(message, "warning");
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [fallbackMessage, request, showSnackbar]);

  return { execute, loading, error, clearError };
};

export default useApiRequest;
