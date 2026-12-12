import { useState } from "react";
import { Link } from "react-router-dom";
import { FORM_FIELDS } from "../config/fieldConfig";
import { useFieldConfig } from "../context/FieldConfigContext";
import AppModal from "../components/common/AppModal";

const CustomizePage = () => {
  const { isVisible, resetAll } = useFieldConfig();
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3 className="mb-1">
            Customize
          </h3>
          <p className="text-muted mb-0">Select which form you want to customize.</p>
        </div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => setShowResetConfirmation(true)}
        >
          <i className="bi bi-arrow-counterclockwise me-1"></i>Reset All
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
                        <h5 className="mb-0">{form.title}</h5>
                        <small className="text-muted">{form.description}</small>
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
                          {f.label}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 small text-muted">
                      {visible} / {form.fields.length} fields visible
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
          title="Reset form fields?"
          message="All customized fields will return to their defaults."
          tone="warning"
          confirmText="Reset Fields"
          onConfirm={() => {
            resetAll();
            setShowResetConfirmation(false);
          }}
          onCancel={() => setShowResetConfirmation(false)}
        />
      )}
    </div>
  );
}

export default CustomizePage;
