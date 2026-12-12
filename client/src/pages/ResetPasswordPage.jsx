import { useEffect, useState } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { Link, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import api from "../api/axios";
import { onlyNumbers } from "../utils/inputFilters";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("A 6-digit code has been sent to your email.");
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async (email) => {
    try {
      setError("");
      await api.post("/auth/forgot-password", { email });
      setInfo("A new code has been sent.");
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend code");
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError("");
      await api.post("/auth/reset-password", {
        email: values.email,
        code: values.code,
        newPassword: values.newPassword,
      });
      navigate("/login", { state: { passwordReset: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Server error, try again");
    } finally {
      setSubmitting(false);
    }
  };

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

          <Formik
            initialValues={{
              email: location.state?.email || "",
              code: "",
              newPassword: "",
              confirmPassword: "",
            }}
            validationSchema={Yup.object({
              email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
              code: Yup.string()
                .matches(/^[0-9]{6}$/, "Enter the 6-digit code")
                .required("Code is required"),
              newPassword: Yup.string().min(6, "Minimum 6 characters").required("New password is required"),
              confirmPassword: Yup.string()
                .oneOf([Yup.ref("newPassword")], "Passwords do not match")
                .required("Confirm your password"),
            })}
            onSubmit={handleSubmit}
          >
            {(formik) => (
              <form onSubmit={formik.handleSubmit} noValidate>
                <InputField label="Email" name="email" type="email" />
                <InputField
                  label="6-digit Code"
                  name="code"
                  type="text"
                  filter={onlyNumbers}
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                />
                <InputField label="New Password" name="newPassword" type="password" />
                <InputField label="Confirm Password" name="confirmPassword" type="password" />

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
            )}
          </Formik>

          <p className="text-center mt-3 mb-0 small">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
