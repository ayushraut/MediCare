import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import api from "../api/axios";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError("");
      await api.post("/auth/forgot-password", values);
      navigate("/reset-password", { state: { email: values.email.trim() } });
    } catch (err) {
      setError(err.response?.data?.message || "Server error, try again");
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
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
            <h3 className="mb-1">Forgot password?</h3>
            <p className="text-muted mb-0">Enter your email, and we will send you a 6-digit code.</p>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.email}
              touched={formik.touched.email}
              required
            />

            <button type="submit" className="btn btn-brand w-100 mt-2" disabled={formik.isSubmitting}>
              {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              Send Code
            </button>
          </form>

          <p className="text-center mt-4 mb-0 small">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
