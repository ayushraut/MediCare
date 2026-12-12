import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { onlyNumbers } from "../utils/inputFilters";
import useAuthApi from "../hooks/useAuthApi";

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
  const [info, setInfo] = useState("A 6-digit code has been sent to your email.");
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
      setInfo("A new code has been sent.");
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
      email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
      code: Yup.string()
        .matches(/^[0-9]{6}$/, "Enter the 6-digit code")
        .required("Code is required"),
      newPassword: Yup.string().min(6, "Minimum 6 characters").required("New password is required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords do not match")
        .required("Confirm your password"),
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
            <h3 className="mb-1">Reset password</h3>
            <p className="text-muted mb-0">Enter the code and set your new password.</p>
          </div>

          {info && !error && <div className="alert alert-info py-2">{info}</div>}
          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label="Email"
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
              label="6-digit Code"
              name="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={formik.values.code}
              onChange={(event) => formik.setFieldValue("code", onlyNumbers(event.target.value))}
              onBlur={formik.handleBlur}
              error={formik.errors.code}
              touched={formik.touched.code}
              required
            />
            <InputField
              label="New Password"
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
              label="Confirm Password"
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
              Reset Password
            </button>

            <button
              type="button"
              className="btn btn-link w-100 mt-2"
              disabled={cooldown > 0 || !formik.values.email}
              onClick={() => handleResend(formik.values.email)}
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
            </button>
          </form>

          <p className="text-center mt-3 mb-0 small">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
