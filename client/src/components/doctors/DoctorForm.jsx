import { useFormik } from "formik";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";

const empty = { drName: "", drSurname: "", drMobile: "", drEmail: "" };

export default function DoctorForm({ initialData, onSubmit, loading, submitText }) {
  const formik = useFormik({
    initialValues: { ...empty, ...initialData },
    enableReinitialize: true,
    validateOnChange: false,
    validateOnBlur: false,
    validate: (values) => {
      const errors = {};
      if (!values.drName.trim()) errors.drName = "First name is required";
      if (!values.drSurname.trim()) errors.drSurname = "Surname is required";
      if (!/^\d{10}$/.test(values.drMobile)) errors.drMobile = "Enter a 10 digit mobile number";
      if (!/^\S+@\S+\.\S+$/.test(values.drEmail)) errors.drEmail = "Enter a valid email";
      return errors;
    },
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });

  const handleChange = (e) => {
    const value = e.target.name === "drMobile"
      ? onlyNumbers(e.target.value).slice(0, 10)
      : ["drName", "drSurname"].includes(e.target.name)
        ? onlyAlphabets(e.target.value)
        : e.target.value;
    formik.setFieldValue(e.target.name, value, false);
  };

  const field = (name, label, type = "text") => (
    <div className="col-12 col-md-6">
      <label htmlFor={name} className="form-label fw-semibold small">{label}</label>
      <input
        type={type}
        id={name}
        name={name}
        value={formik.values[name]}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        inputMode={name === "drMobile" ? "numeric" : undefined}
        maxLength={name === "drMobile" ? 10 : undefined}
        className={`form-control ${formik.errors[name] ? "is-invalid" : ""}`}
      />
      {formik.errors[name] && <div className="invalid-feedback">{formik.errors[name]}</div>}
    </div>
  );

  return (
    <form onSubmit={formik.handleSubmit} noValidate>
      <div className="row g-3">
        {field("drName", "First Name *")}
        {field("drSurname", "Surname *")}
        {field("drMobile", "Mobile *")}
        {field("drEmail", "Email *", "email")}
      </div>
      <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
        <button className="btn btn-brand" disabled={loading || formik.isSubmitting}>
          {loading ? "Saving..." : submitText}
        </button>
      </div>
    </form>
  );
}