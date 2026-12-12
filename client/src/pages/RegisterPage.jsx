import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { useAuth } from "../context/AuthContext";
import useAuthApi from "../hooks/useAuthApi";

const RegisterPage = () => {
  const { user } = useAuth();
  const { register, registerError } = useAuthApi();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().trim().required("Name required"),
      email: Yup.string().trim().email("Enter a valid email").required("Email required"),
      password: Yup.string().min(6, "Minimum 6 characters").required("Password required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords do not match")
        .required("Confirm your password"),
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
            <h3 className="mb-1">Create account</h3>
            <p className="text-muted mb-0">Register to use MediCare HMS</p>
          </div>

          {registerError && <div className="alert alert-danger py-2">{registerError}</div>}

          <form onSubmit={formik.handleSubmit} noValidate>
            <InputField
              label="Full Name"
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
              label="Password"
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
              Create Account
            </button>
          </form>

          <p className="text-center mt-4 mb-0 small">
            <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
