import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { useAuth } from "../context/AuthContext";
import useAuthApi from "../hooks/useAuthApi";
import useTranslation from "../hooks/useTranslation";

const LoginPage = () => {
  const { user, login } = useAuth();
  const { login: loginRequest, loginError } = useAuthApi();
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);

  const from = location.state?.from?.pathname || "/";
  const registered = location.state?.registered;
  const passwordReset = location.state?.passwordReset;

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().trim().email(t("loginEmailInvalid")).required(t("loginEmailRequired")),
      password: Yup.string().required(t("loginPasswordRequired")),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const userData = await loginRequest(values);
        login(userData);
        navigate(from, { replace: true });
      } catch {
        // The API hook stores the request error for display.
      } finally {
        setSubmitting(false);
      }
    },
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="icon-circle mx-auto mb-3">
              <i className="bi bi-heart-pulse-fill"></i>
            </div>
            <h3 className="mb-1">{t("loginWelcome")}</h3>
            <p className="text-muted mb-0">{t("loginSubtitle")}</p>
          </div>

          {registered && (
            <div className="alert alert-success py-2 mb-0 text-nowrap">
              {t("loginRegistered")}
            </div>
          )}
          {passwordReset && (
            <div className="alert alert-success py-2">
              {t("loginPasswordReset")}
            </div>
          )}
          {loginError && <div className="alert alert-danger py-2">{loginError}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label={t("loginEmailAddress")}
              name="email"
              type="email"
              placeholder={t("loginEmailPlaceholder")}
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.email}
              touched={formik.touched.email}
              required
            />

            <div className="position-relative">
              <InputField
                label={t("loginPassword")}
                name="password"
                type={show ? "text" : "password"}
                placeholder={t("loginPasswordPlaceholder")}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.password}
                touched={formik.touched.password}
                required
              />
              <button
                type="button"
                className="btn btn-sm position-absolute eye-btn"
                onClick={() => setShow(!show)}
                tabIndex={-1}
              >
                <i className={`bi ${show ? "bi-eye-slash" : "bi-eye"}`}></i>
              </button>
            </div>

            <div className="text-end mb-2">
              <Link to="/forgot-password" className="small">{t("loginForgotPassword")}</Link>
            </div>

            <button type="submit" className="btn btn-brand w-100 mt-2" disabled={formik.isSubmitting}>
              {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              {t("loginSubmit")}
            </button>
          </form>

          <p className="text-center mt-4 mb-0 small">
            {t("loginNoAccount")} <Link to="/register">{t("loginCreateAccount")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
