import FieldLabel from "./FieldLabel";

const InputField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required = false,
  column,
  type = "text",
  as,
  className,
  id,
  inputClassName = "",
  labelClassName,
  ...props
}) => {
  const inputId = id || name;
  const invalid = touched && Boolean(error);
  const isCheckbox = type === "checkbox";
  const columnClassName = column === 12 ? "col-12" : column ? `col-md-${column}` : "";
  const wrapperClassName = [columnClassName, className ?? (column ? "" : "mb-3")]
    .filter(Boolean)
    .join(" ");
  const inputClassNames = [
    isCheckbox ? "form-check-input" : "form-control",
    inputClassName,
    type === "date" && !value ? "date-empty" : "",
    invalid ? "is-invalid" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inputProps = {
    ...props,
    id: inputId,
    name,
    value: isCheckbox ? undefined : value ?? "",
    checked: isCheckbox ? Boolean(value) : undefined,
    onChange,
    onBlur,
    required,
    className: inputClassNames,
  };

  if (isCheckbox) {
    return (
      <div className={`form-check ${wrapperClassName}`}>
        <input {...inputProps} type={type} />
        <FieldLabel
          htmlFor={inputId}
          label={label}
          required={required}
          className={labelClassName || "form-check-label"}
        />
        {invalid && <div className="invalid-feedback">{error}</div>}
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      <FieldLabel
        htmlFor={inputId}
        label={label}
        required={required}
        className={labelClassName || "form-label fw-semibold small"}
      />
      {as === "textarea" ? (
        <textarea {...inputProps} />
      ) : (
        <input {...inputProps} type={type} />
      )}
      {invalid && <div className="invalid-feedback">{error}</div>}
    </div>
  );
};

export default InputField;
