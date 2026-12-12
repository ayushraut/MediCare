const FieldLabel = ({ htmlFor, label, required, className }) => {
  if (!label) return null;
  const labelClassName = [className, required ? "is-required" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <label htmlFor={htmlFor} className={labelClassName}>
      {label}
    </label>
  );
};

export default FieldLabel;
