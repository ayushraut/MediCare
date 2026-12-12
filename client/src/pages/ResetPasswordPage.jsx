import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { onlyNumbers } from "../utils/inputFilters";
import useAuthApi from "../hooks/useAuthApi";
import useTranslation from "../hooks/useTranslation";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    requestPasswordReset,
    passwordResetRequestError,
    clearPasswordResetRequestError,
    resetPassword,
    resetPasswordError,
    clearResetPasswordError,
  } = useAuthApi();
  const { t } = useTranslation("auth");
  const [infoKey, setInfoKey] = useState("reset.codeSent");
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async (email) => {
    try {
      clearResetPasswordError();
      await requestPasswordReset(email);
      setInfoKey("reset.codeSentAgain");
      setCooldown(60);
    } catch {
      // The API hook stores the request error for display.
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      clearPasswordResetRequestError();
      await resetPassword({
        email: values.email,
        code: values.code,
        newPassword: values.newPassword,
      });
      navigate("/login", { state: { passwordReset: true } });
    } catch {
      // The API hook stores the request error for display.
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      email: location.state?.email || "",
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().trim().email(t("reset.emailInvalid")).required(t("reset.emailRequired")),
      code: Yup.string()
        .matches(/^[0-9]{6}$/, t("reset.codeInvalid"))
        .required(t("reset.codeRequired")),
      newPassword: Yup.string().min(6, t("reset.passwordMin")).required(t("reset.newPasswordRequired")),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], t("reset.passwordsMismatch"))
        .required(t("reset.confirmPasswordRequired")),
    }),
    onSubmit: handleSubmit,
  });
  const error = resetPasswordError || passwordResetRequestError;

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="icon-circle mx-auto mb-3">
              <i className="bi bi-shield-lock"></i>
            </div>
            <h3 className="mb-1">{t("reset.title")}</h3>
            <p className="text-muted mb-0">{t("reset.subtitle")}</p>
          </div>

          {infoKey && !error && <div className="alert alert-info py-2">{t(infoKey)}</div>}
          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label={t("reset.email")}
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.email}
              touched={formik.touched.email}
              required
            />
            <InputField
              label={t("reset.code")}
              name="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder={t("reset.codePlaceholder")}
              value={formik.values.code}
              onChange={(event) => formik.setFieldValue("code", onlyNumbers(event.target.value))}
              onBlur={formik.handleBlur}
              error={formik.errors.code}
              touched={formik.touched.code}
              required
            />
            <InputField
              label={t("reset.newPassword")}
              name="newPassword"
              type="password"
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.newPassword}
              touched={formik.touched.newPassword}
              required
            />
            <InputField
              label={t("reset.confirmPassword")}
              name="confirmPassword"
              type="password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.confirmPassword}
              touched={formik.touched.confirmPassword}
              required
            />

            <button type="submit" className="btn btn-brand w-100 mt-2" disabled={formik.isSubmitting}>
              {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              {t("reset.submit")}
            </button>

            <button
              type="button"
              className="btn btn-link w-100 mt-2"
              disabled={cooldown > 0 || !formik.values.email}
              onClick={() => handleResend(formik.values.email)}
            >
              {cooldown > 0 ? t("reset.resendIn", { seconds: cooldown }) : t("reset.resend")}
            </button>
          </form>

          <p className="text-center mt-3 mb-0 small">
            <Link to="/login">{t("reset.backToLogin")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
