const SelectField = ({
  formik,
  label,
  name,
  options = [],
  placeholder = "",
  includeEmpty = true,
  className = "mb-3",
  selectClassName = "",
  id,
  onChange,
  ...props
}) => {
  const field = formik.getFieldProps(name);
  const meta = formik.getFieldMeta(name);
  const selectId = id || name;
  const invalid = meta.touched && Boolean(meta.error);

  const handleChange = (event) => {
    field.onChange(event);
    onChange?.(event);
  };

  return (
    <div className={className}>
      {label && <label htmlFor={selectId} className="form-label fw-semibold small">{label}</label>}
      <select
        {...field}
        {...props}
        id={selectId}
        onChange={handleChange}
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
      {invalid && <div className="invalid-feedback">{meta.error}</div>}
    </div>
  );
}

export default SelectField;
