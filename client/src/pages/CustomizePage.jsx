import { useState } from "react";
import { Link } from "react-router-dom";
import { FORM_FIELDS } from "../config/fieldConfig";
import { useFieldConfig } from "../context/FieldConfigContext";
import AppModal from "../components/common/AppModal";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const CustomizePage = () => {
  const { isVisible, resetAll } = useFieldConfig();
  const { t } = useTranslation("customize");
  const { showSnackbar } = useSnackbar();
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3 className="mb-1">
            {t("pageTitle")}
          </h3>
          <p className="text-muted mb-0">{t("pageDescription")}</p>
        </div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => setShowResetConfirmation(true)}
        >
          <i className="bi bi-arrow-counterclockwise me-1"></i>{t("pageResetAll")}
        </button>
      </div>

      <div className="row g-4">
        {Object.entries(FORM_FIELDS).map(([formKey, form]) => {
          const visible = form.fields.filter((f) => isVisible(formKey, f.name)).length;

          return (
            <div className="col-md-6" key={formKey}>
              <Link to={`/customize/${formKey}`} className="text-decoration-none text-reset">
                <div className="card hover-lift h-100">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="icon-circle">
                        <i className={`bi ${form.icon}`}></i>
                      </div>
                      <div className="flex-grow-1">
                        <h5 className="mb-0">{t(form.titleKey)}</h5>
                        <small className="text-muted">{t(form.descriptionKey)}</small>
                      </div>
                      <i className="bi bi-chevron-right text-primary fs-5"></i>
                    </div>

                    <div className="d-flex flex-wrap gap-1">
                      {form.fields.map((f) => (
                        <span
                          key={f.name}
                          className={`badge ${
                            isVisible(formKey, f.name) ? "text-bg-info" : "text-bg-light border text-muted"
                          }`}
                        >
                          {t(f.labelKey)}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 small text-muted">
                      {t("pageVisibleFields", { visible, total: form.fields.length })}
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
      {showResetConfirmation && (
        <AppModal
          title={t("pageResetTitle")}
          message={t("pageResetMessage")}
          tone="warning"
          confirmText={t("pageResetConfirm")}
          onConfirm={() => {
            resetAll();
            setShowResetConfirmation(false);
            showSnackbar(t("fieldsReset"));
          }}
          onCancel={() => setShowResetConfirmation(false)}
        />
      )}
    </div>
  );
}

export default CustomizePage;
