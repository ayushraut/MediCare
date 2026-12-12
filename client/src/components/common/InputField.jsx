const InputField = ({
  formik,
  label,
  name,
  type = "text",
  as,
  filter,
  className = "mb-3",
  id,
  onChange,
  inputClassName = "",
  labelClassName,
  ...props
}) => {
  const field = formik.getFieldProps(name);
  const meta = formik.getFieldMeta(name);
  const inputId = id || name;
  const invalid = meta.touched && Boolean(meta.error);
  const isCheckbox = type === "checkbox";

  const handleChange = (event) => {
    const value = isCheckbox
      ? event.target.checked
      : filter
        ? filter(event.target.value)
        : event.target.value;
    formik.setFieldValue(name, value);
    onChange?.(event);
  };

  const inputProps = {
    ...field,
    ...props,
    id: inputId,
    onChange: handleChange,
    className: `${isCheckbox ? "form-check-input" : "form-control"} ${inputClassName} ${type === "date" && !field.value ? "date-empty" : ""} ${invalid ? "is-invalid" : ""}`,
  };

  if (isCheckbox) {
    return (
      <div className={`form-check ${className}`}>
        <input {...inputProps} type={type} checked={Boolean(field.value)} />
        <label htmlFor={inputId} className={labelClassName || "form-check-label"}>{label}</label>
        {invalid && <div className="invalid-feedback">{meta.error}</div>}
      </div>
    );
  }

  return (
    <div className={className}>
      <label htmlFor={inputId} className={labelClassName || "form-label fw-semibold small"}>{label}</label>
      {as === "textarea" ? (
        <textarea {...inputProps} />
      ) : (
        <input {...inputProps} type={type} />
      )}
      {invalid && <div className="invalid-feedback">{meta.error}</div>}
    </div>
  );
}

export default InputField;
