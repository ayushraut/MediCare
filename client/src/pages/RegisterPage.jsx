import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { useAuth } from "../context/AuthContext";
import useAuthApi from "../hooks/useAuthApi";
import useTranslation from "../hooks/useTranslation";

const RegisterPage = () => {
  const { user } = useAuth();
  const { register, registerError } = useAuthApi();
  const { t } = useTranslation("auth");
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().trim().required(t("register.nameRequired")),
      email: Yup.string().trim().email(t("register.emailInvalid")).required(t("register.emailRequired")),
      password: Yup.string().min(6, t("register.passwordMin")).required(t("register.passwordRequired")),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], t("register.passwordsMismatch"))
        .required(t("register.confirmPasswordRequired")),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const { name, email, password } = values;
        await register({ name, email, password });
        navigate("/login", { state: { registered: true } });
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
              <i className="bi bi-person-plus"></i>
            </div>
            <h3 className="mb-1">{t("register.title")}</h3>
            <p className="text-muted mb-0">{t("register.subtitle")}</p>
          </div>

          {registerError && <div className="alert alert-danger py-2">{registerError}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label={t("register.fullName")}
              name="name"
              type="text"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.name}
              touched={formik.touched.name}
              required
            />
            <InputField
              label={t("register.email")}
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
              label={t("register.password")}
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.password}
              touched={formik.touched.password}
              required
            />
            <InputField
              label={t("register.confirmPassword")}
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
              {t("register.submit")}
            </button>
          </form>

          <p className="text-center mt-4 mb-0 small">
            <Link to="/login">{t("register.login")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
