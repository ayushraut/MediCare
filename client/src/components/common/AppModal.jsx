import { useId } from "react";
import useTranslation from "../../hooks/useTranslation";

const AppModal = ({
  variant = "confirm",
  tone = "danger",
  title,
  message,
  details,
  confirmText,
  cancelText,
  loading = false,
  onConfirm,
  onCancel,
  onClose,
}) => {
  const { t } = useTranslation("common");
  const titleId = useId();
  const isConfirmation = variant === "confirm";
  const close = onCancel || onClose;
  const confirmLabel = confirmText || t("confirm");
  const cancelLabel = cancelText || t("cancel");
  const icon = {
    danger: "bi-exclamation-triangle-fill",
    info: "bi-info-circle-fill",
    primary: "bi-question-circle-fill",
    success: "bi-check-circle-fill",
    warning: "bi-exclamation-circle-fill",
  }[tone] || "bi-info-circle-fill";

  return (
    <div>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0" style={{ borderRadius: 16 }}>
            <div className="modal-body p-4 text-center">
              <div
                className={`mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-${tone}-subtle text-${tone}`}
                style={{ width: 64, height: 64, fontSize: "1.8rem" }}
              >
                <i className={`bi ${icon}`}></i>
              </div>

              <h5 className="mb-2" id={titleId}>{title}</h5>
              {message && <p className="mb-1 fw-semibold">{message}</p>}
              {details && <p className="text-muted small mb-4">{details}</p>}

              <div className="d-flex justify-content-center gap-2">
                {isConfirmation && (
                  <button className="btn btn-outline-secondary" onClick={close} disabled={loading}>
                    {cancelLabel}
                  </button>
                )}
                <button
                  className={`btn ${tone === "danger" ? "btn-danger" : `btn-${tone}`}`}
                  onClick={isConfirmation ? onConfirm : onClose}
                  disabled={loading}
                  autoFocus
                >
                  {loading && <span className="spinner-border spinner-border-sm me-2" />}
                  {isConfirmation ? confirmLabel : t("close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </div>
  );
}

export default AppModal;
