import { useField } from "formik";

export default function FormField({ label, options, as, filter, className = "mb-3", ...props }) {
  const [field, meta, helpers] = useField(props);
  const invalid = meta.touched && meta.error;

  // filter asel tar chukicha characters kadhun mag value set kara
  const handleChange = (e) => {
    const value = filter ? filter(e.target.value) : e.target.value;
    helpers.setValue(value);
  };

  let input;
  if (options) {
    input = (
      <select {...field} {...props} id={props.id || field.name} className={`form-select ${invalid ? "is-invalid" : ""}`}>
        <option value=""></option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  } else if (as === "textarea") {
    input = <textarea {...field} {...props} id={props.id || field.name} className={`form-control ${invalid ? "is-invalid" : ""}`} />;
  } else {
    input = (
      <input
        {...field}
        {...props}
        id={props.id || field.name}
        onChange={handleChange}
        className={`form-control ${props.type === "date" && !field.value ? "date-empty" : ""} ${invalid ? "is-invalid" : ""}`}
      />
    );
  }

  return (
    <div className={className}>
      <label htmlFor={props.id || field.name} className="form-label fw-semibold small">{label}</label>
      {input}
      {invalid && <div className="invalid-feedback">{meta.error}</div>}
    </div>
  );
}