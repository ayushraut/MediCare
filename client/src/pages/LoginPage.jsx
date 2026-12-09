import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import FormField from "../Components/FormField";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const schema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  const from = location.state?.from?.pathname || "/";
  const registered = location.state?.registered;

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError("");
      const res = await api.post("/auth/login", values);
      login(res.data);
      navigate(from, { replace: true });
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
              <i className="bi bi-heart-pulse-fill"></i>
            </div>
            <h3 className="mb-1">Welcome back</h3>
            <p className="text-muted mb-0">Login to MediCare HMS</p>
          </div>

          {registered && (
            <div className="alert alert-success py-2">
              Account created. Ata login kara.
            </div>
          )}
          {error && <div className="alert alert-danger py-2">{error}</div>}

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={schema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form noValidate>
                <FormField label="Email" name="email" type="email" placeholder="you@example.com" />

                <div className="position-relative">
                  <FormField
                    label="Password"
                    name="password"
                    type={show ? "text" : "password"}
                    placeholder="Your password"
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

                <button type="submit" className="btn btn-brand w-100 mt-2" disabled={isSubmitting}>
                  {isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
                  Login
                </button>
              </Form>
            )}
          </Formik>

          <p className="text-center mt-4 mb-0 small">
        <Link to="/register">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}