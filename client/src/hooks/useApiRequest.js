import { useCallback, useState } from "react";

const useApiRequest = (request, fallbackMessage = "Request failed") => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError("");

    try {
      return await request(...args);
    } catch (requestError) {
      setError(requestError.response?.data?.message || fallbackMessage);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [request, fallbackMessage]);

  return { execute, loading, error, clearError };
};

export default useApiRequest;
