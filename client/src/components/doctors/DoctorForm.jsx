import { useEffect, useState } from "react";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";

const empty = { drName: "", drSurname: "", drMobile: "", drEmail: "" };

export default function DoctorForm({ initialData, onSubmit, loading, submitText }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) setForm({ ...empty, ...initialData });
  }, [initialData]);

  const handleChange = (e) => {
    const value = e.target.name === "drMobile"
      ? onlyNumbers(e.target.value).slice(0, 10)
      : ["drName", "drSurname"].includes(e.target.name)
        ? onlyAlphabets(e.target.value)
        : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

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
      <label htmlFor={name} className="form-label fw-semibold small">{label}</label>
      <input
        type={type}
        id={name}
        name={name}
        value={form[name]}
        onChange={handleChange}
        inputMode={name === "drMobile" ? "numeric" : undefined}
        maxLength={name === "drMobile" ? 10 : undefined}
        className={`form-control ${errors[name] ? "is-invalid" : ""}`}
      />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        {field("drName", "First Name *")}
        {field("drSurname", "Surname *")}
        {field("drMobile", "Mobile *")}
        {field("drEmail", "Email *", "email")}
      </div>
      <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
        <button className="btn btn-brand" disabled={loading}>
          {loading ? "Saving..." : submitText}
        </button>
      </div>
    </form>
  );
}