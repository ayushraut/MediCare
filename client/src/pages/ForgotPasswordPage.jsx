import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import useAuthApi from "../hooks/useAuthApi";
import useTranslation from "../hooks/useTranslation";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { requestPasswordReset, passwordResetRequestError } = useAuthApi();
  const { t } = useTranslation("auth");

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      await requestPasswordReset(values.email);
      navigate("/reset-password", { state: { email: values.email.trim() } });
    } catch {
      // The API hook stores the request error for display.
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().trim().email(t("forgot.emailInvalid")).required(t("forgot.emailRequired")),
    }),
    onSubmit: handleSubmit,
  });

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="icon-circle mx-auto mb-3">
              <i className="bi bi-key"></i>
            </div>
            <h3 className="mb-1">{t("forgot.title")}</h3>
            <p className="text-muted mb-0">{t("forgot.subtitle")}</p>
          </div>

          {passwordResetRequestError && <div className="alert alert-danger py-2">{passwordResetRequestError}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label={t("forgot.email")}
              name="email"
              type="email"
              placeholder={t("forgot.emailPlaceholder")}
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.email}
              touched={formik.touched.email}
              required
            />

            <button type="submit" className="btn btn-brand w-100 mt-2" disabled={formik.isSubmitting}>
              {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              {t("forgot.submit")}
            </button>
          </form>

          <p className="text-center mt-4 mb-0 small">
            <Link to="/login">{t("forgot.backToLogin")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
