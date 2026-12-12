import { Link, useParams, Navigate } from "react-router-dom";
import { FORM_FIELDS } from "../config/fieldConfig";
import { useFieldConfig } from "../context/FieldConfigContext";
import BackButton from "../components/common/BackButton";
import useTranslation from "../hooks/useTranslation";

// kuthe preview karaycha
const PREVIEW = {
    search: { to: "/patients", labelKey: "form.search.preview" },
    medication: { to: "/patients", labelKey: "form.medication.preview" },
};

const CustomizeFormPage = () => {
    const { formKey } = useParams();
    const { isVisible, toggle, setAll } = useFieldConfig();
    const { t } = useTranslation("customize");

    const form = FORM_FIELDS[formKey];
    if (!form) return <Navigate to="/customize" replace />;

    const otherKeys = Object.keys(FORM_FIELDS).filter((k) => k !== formKey);
    const visibleCount = form.fields.filter((f) => isVisible(formKey, f.name)).length;

    return (
        <div className="row justify-content-center">
            <div className="col-lg-8">
                <div className="mb-3">
                    <BackButton to="/customize">{t("form.back")}</BackButton>
                </div>

                <div className="card">
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div className="icon-circle">
                                <i className={`bi ${form.icon}`}></i>
                            </div>
                            <div className="flex-grow-1">
                                <h4 className="mb-0">{t(form.titleKey)}</h4>
                                <small className="text-muted">{t(form.descriptionKey)}</small>
                            </div>
                            <span className="badge text-bg-info fs-6">
                                {visibleCount}/{form.fields.length}
                            </span>
                        </div>

                        <div className="d-flex gap-2 mb-3">
                            <button className="btn btn-sm btn-outline-brand" onClick={() => setAll(formKey, true)}>
                                {t("form.showAll")}
                            </button>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setAll(formKey, false)}>
                                {t("form.hideAll")}
                            </button>
                        </div>

                        <ul className="list-group list-group-flush">
                            {form.fields.map((f) => {
                                const on = isVisible(formKey, f.name);
                                return (
                                    <li
                                        key={f.name}
                                        className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 bg-transparent"
                                    >
                                        <span className={on ? "" : "text-muted text-decoration-line-through"}>
                                            {t(f.labelKey)}
                                            {f.locked && (
                                                <span className="badge text-bg-light border ms-2">
                                                    <i className="bi bi-lock-fill me-1"></i>{t("form.required")}
                                                </span>
                                            )}
                                        </span>

                                        <div className="form-check form-switch m-0">
                                            <input
                                                className="form-check-input switch-lg"
                                                type="checkbox"
                                                role="switch"
                                                checked={on}
                                                disabled={f.locked}
                                                onChange={() => toggle(formKey, f.name)}
                                            />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="card-footer bg-white border-0 px-4 pb-4 d-flex flex-wrap gap-2">
                        <Link to={PREVIEW[formKey].to} className="btn btn-brand">
                            <i className="bi bi-eye me-1"></i>{t(PREVIEW[formKey].labelKey)}
                        </Link>

                        {otherKeys.map((k) => (
                            <Link key={k} to={`/customize/${k}`} className="btn btn-outline-brand">
                                <i className={`bi ${FORM_FIELDS[k].icon} me-1`}></i>
                                {t("form.customize", { name: t(FORM_FIELDS[k].titleKey) })}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CustomizeFormPage;
