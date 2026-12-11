import { useEffect, useState } from "react";

const empty = { drName: "", drSurname: "", drMobile: "", drEmail: "" };

export default function DoctorForm({ initialData, onSubmit, loading, submitText }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) setForm({ ...empty, ...initialData });
  }, [initialData]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const err = {};
    if (!form.drName.trim()) err.drName = "First name is required";
    if (!form.drSurname.trim()) err.drSurname = "Surname is required";
    if (!/^\d{10}$/.test(form.drMobile)) err.drMobile = "Enter a 10 digit mobile number";
    if (!/^\S+@\S+\.\S+$/.test(form.drEmail)) err.drEmail = "Enter a valid email";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  const field = (name, label, type = "text") => (
    <div className="col-12 col-md-6">
      <label className="form-label fw-semibold small">{label}</label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        className={`form-control ${errors[name] ? "is-invalid" : ""}`}
      />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        {field("drName", "First Name")}
        {field("drSurname", "Surname")}
        {field("drMobile", "Mobile")}
        {field("drEmail", "Email", "email")}
      </div>
      <button className="btn btn-primary mt-4" disabled={loading}>
        {loading ? "Saving..." : submitText}
      </button>
    </form>
  );
}