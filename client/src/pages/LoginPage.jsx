import { useState } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState("");
    const [show, setShow] = useState(false);

    const from = location.state?.from?.pathname || "/";
    const registered = location.state?.registered;
    const passwordReset = location.state?.passwordReset;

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

    if (user) return <Navigate to="/" replace />;

    return (
        <div className="auth-wrapper">
            <div className="card auth-card fade-in">
                <div className="card-body p-4 p-md-5">
                    <div className="text-center mb-4">
                        <div className="icon-circle mx-auto mb-3">
                            <i className="bi bi-heart-pulse-fill"></i>
                        </div>
                        <h3 className="mb-1">Welcome Back!</h3>
                        <p className="text-muted mb-0">Sign in to access your MediCare HMS account</p>
                    </div>

                    {registered && (
                        <div className="alert alert-success py-2 mb-0 text-nowrap">
                            Your account has been created successfully!
                        </div>
                    )}
                    {passwordReset && (
                        <div className="alert alert-success py-2">
                            Password updated successfully. Please log in with your new password.
                        </div>
                    )}
                    {error && <div className="alert alert-danger py-2">{error}</div>}

                    <Formik
                        initialValues={{ email: "", password: "" }}
                        validationSchema={Yup.object({
                            email: Yup.string().trim().email("Enter a valid email").required("Email required"),
                            password: Yup.string().required("Password required"),
                        })}
                        onSubmit={handleSubmit}
                    >
                        {(formik) => (
                            <form onSubmit={formik.handleSubmit} noValidate>
                                <InputField label="Email Address" name="email" type="email" placeholder="Enter your registered email address" />

                                <div className="position-relative">
                                    <InputField
                                        label="Password"
                                        name="password"
                                        type={show ? "text" : "password"}
                                        placeholder="Enter your password"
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
                                    <Link to="/forgot-password" className="small">Forgot password?</Link>
                                </div>

                                <button type="submit" className="btn btn-brand w-100 mt-2" disabled={formik.isSubmitting}>
                                    {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
                                    Login
                                </button>
                            </form>
                        )}
                    </Formik>

                    <p className="text-center mt-4 mb-0 small">
                        Don't have an account? <Link to="/register">Create account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
