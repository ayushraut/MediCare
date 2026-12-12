import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import useTranslation from "../hooks/useTranslation";

export const SnackbarContext = createContext(null);

const SnackbarProvider = ({ children }) => {
  const [snackbar, setSnackbar] = useState(null);
  const nextId = useRef(0);
  const { t } = useTranslation("common");

  const showSnackbar = useCallback((message, variant = "success") => {
    if (typeof message !== "string" || !message.trim()) {
      throw new Error("Snackbar messages must be non-empty strings.");
    }
    if (variant !== "success" && variant !== "warning") {
      throw new Error(`Unsupported snackbar variant: ${variant}`);
    }

    nextId.current += 1;
    setSnackbar({ id: nextId.current, message, variant });
  }, []);

  const dismissSnackbar = useCallback(() => setSnackbar(null), []);
  const contextValue = useMemo(() => ({ showSnackbar }), [showSnackbar]);

  useEffect(() => {
    if (!snackbar) return undefined;

    const timeoutId = setTimeout(dismissSnackbar, 4000);
    return () => clearTimeout(timeoutId);
  }, [dismissSnackbar, snackbar]);

  return (
    <SnackbarContext.Provider value={contextValue}>
      {children}
      {snackbar && (
        <div
          className={`app-snackbar alert alert-${snackbar.variant} shadow d-flex align-items-center gap-2`}
          role={snackbar.variant === "warning" ? "alert" : "status"}
          aria-live={snackbar.variant === "warning" ? "assertive" : "polite"}
          key={snackbar.id}
        >
          <i
            className={`bi ${snackbar.variant === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"}`}
            aria-hidden="true"
          />
          <span className="flex-grow-1">{snackbar.message}</span>
          <button
            type="button"
            className="btn-close"
            aria-label={t("close")}
            onClick={dismissSnackbar}
          />
        </div>
      )}
    </SnackbarContext.Provider>
  );
};

export default SnackbarProvider;
