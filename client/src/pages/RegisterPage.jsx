import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormField from "../Components/FormField";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const schema = Yup.object({
    name: Yup.string().trim().required("Name is required"),
    email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
    password: Yup.string().min(6, "Minimum 6 characters").required("Password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords do not match")
        .required("Confirm your password"),
});

export default function RegisterPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState("");

    if (user) return <Navigate to="/" replace />;

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            setError("");
            const { name, email, password } = values;
            await api.post("/auth/register", { name, email, password });
            navigate("/login", { state: { registered: true } });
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
                            <i className="bi bi-person-plus"></i>
                        </div>
                        <h3 className="mb-1">Create account</h3>
                        <p className="text-muted mb-0">Register to use MediCare HMS</p>
                    </div>

                    {error && <div className="alert alert-danger py-2">{error}</div>}

                    <Formik
                        initialValues={{ name: "", email: "", password: "", confirmPassword: "" }}
                        validationSchema={schema}
                        onSubmit={handleSubmit}
                    >
                        {({ isSubmitting }) => (
                            <Form noValidate>
                                <FormField label="Full Name *" name="name" type="text" />
                                <FormField label="Email *" name="email" type="email" />
                                <FormField label="Password *" name="password" type="password" />
                                <FormField label="Confirm Password *" name="confirmPassword" type="password" />

                                <button type="submit" className="btn btn-brand w-100 mt-2" disabled={isSubmitting}>
                                    {isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
                                    Create Account
                                </button>
                            </Form>
                        )}
                    </Formik>

                    <p className="text-center mt-4 mb-0 small">
                        <Link to="/login">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}