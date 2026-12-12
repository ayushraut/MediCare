import { useFormik } from "formik";
import DateField from "../common/DateField";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import { useFieldConfig } from "../../context/FieldConfigContext";
import { onlyNumbers, onlyAlphabets } from "../../utils/inputFilters";
import { PATIENT_SEX_OPTIONS } from "./data/patientOptions";

const initialValues = {
  barcode: "",
  givenName: "",
  familyName: "",
  sex: "",
  birthDate: "",
  mobile: "",
};

const PatientSearchForm = ({ onSearch, onClear }) => {
  const { isVisible } = useFieldConfig();
  const show = (name) => isVisible("search", name);

  const noFields = Object.keys(initialValues).every((n) => !show(n));

  const handleSubmit = (values) => {
    const visibleValues = Object.fromEntries(
      Object.entries(values).filter(([key]) => show(key))
    );
    onSearch(visibleValues);
  };

  const formik = useFormik({
    initialValues,
    onSubmit: handleSubmit,
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      {noFields && (
        <div className="alert alert-warning py-2">
          All search fields are hidden. Please enable the fields from <a href="/customize">Customize</a>.
          Clicking Search will display all patients.
        </div>
      )}

      <div className="row g-3">
        {show("barcode") && (
          <InputField
            column={6}
            label="Barcode"
            name="barcode"
            type="text"
            inputMode="numeric"
            value={formik.values.barcode}
            onChange={(event) => formik.setFieldValue("barcode", onlyNumbers(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.barcode}
            touched={formik.touched.barcode}
          />
        )}
        {show("givenName") && (
          <InputField
            column={6}
            label="Given Name"
            name="givenName"
            type="text"
            value={formik.values.givenName}
            onChange={(event) => formik.setFieldValue("givenName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.givenName}
            touched={formik.touched.givenName}
          />
        )}
        {show("familyName") && (
          <InputField
            column={6}
            label="Family Name"
            name="familyName"
            type="text"
            value={formik.values.familyName}
            onChange={(event) => formik.setFieldValue("familyName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.familyName}
            touched={formik.touched.familyName}
          />
        )}
        {show("sex") && (
          <SelectField
            column={6}
            label="Sex"
            name="sex"
            value={formik.values.sex}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.sex}
            touched={formik.touched.sex}
            options={PATIENT_SEX_OPTIONS}
          />
        )}
        {show("birthDate") && (
          <DateField
            column={6}
            label="Born Date"
            name="birthDate"
            value={formik.values.birthDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.birthDate}
            touched={formik.touched.birthDate}
          />
        )}
        {show("mobile") && (
          <InputField
            column={6}
            label="Mobile"
            name="mobile"
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={formik.values.mobile}
            onChange={(event) => formik.setFieldValue("mobile", onlyNumbers(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.mobile}
            touched={formik.touched.mobile}
          />
        )}
      </div>

      <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
        <button type="submit" className="btn btn-brand">
          <i className="bi bi-search me-1"></i>Search
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => {
            formik.resetForm();
            onClear();
          }}
        >
          Clear
        </button>
      </div>
    </form>
  );
}

export default PatientSearchForm;
