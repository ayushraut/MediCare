import FieldLabel from "./FieldLabel";

const SelectField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required = false,
  column,
  options = [],
  placeholder = "",
  includeEmpty = true,
  className,
  selectClassName = "",
  id,
  ...props
}) => {
  const selectId = id || name;
  const invalid = touched && Boolean(error);
  const columnClassName = column === 12 ? "col-12" : column ? `col-md-${column}` : "";
  const wrapperClassName = [columnClassName, className ?? (column ? "" : "mb-3")]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClassName}>
      <FieldLabel
        htmlFor={selectId}
        label={label}
        required={required}
        className="form-label fw-semibold small"
      />
      <select
        {...props}
        id={selectId}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        className={`form-select ${selectClassName} ${invalid ? "is-invalid" : ""}`}
      >
        {includeEmpty && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const value = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? option : option.label;
          const disabled = typeof option === "string" ? false : option.disabled;
          return (
            <option key={value} value={value} disabled={disabled}>
              {optionLabel}
            </option>
          );
        })}
      </select>
      {invalid && <div className="invalid-feedback">{error}</div>}
    </div>
  );
};

export default SelectField;
