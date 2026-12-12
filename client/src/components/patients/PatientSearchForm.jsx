import { FormikProvider, useFormik } from "formik";
import FormField from "../common/FormField";
import { useFieldConfig } from "../../context/FieldConfigContext";
import { onlyNumbers, onlyAlphabets } from "../../utils/inputFilters";

const initialValues = {
  barcode: "", givenName: "", familyName: "", sex: "", birthDate: "", mobile: "",
};

export default function PatientSearchForm({ onSearch, onClear }) {
  const { isVisible } = useFieldConfig();
  const show = (name) => isVisible("search", name);

  const noFields = Object.keys(initialValues).every((n) => !show(n));

  const formik = useFormik({
    initialValues,
    onSubmit: (values) => {
      const visibleValues = Object.fromEntries(
        Object.entries(values).filter(([key]) => show(key))
      );
      onSearch(visibleValues);
    },
  });

  return (
    <FormikProvider value={formik}>
      <form onSubmit={formik.handleSubmit}>
        {noFields && (
          <div className="alert alert-warning py-2">
            All search fields are hidden. Please enable the fields from <a href="/customize">Customize</a>.
            Clicking Search will display all patients.
          </div>
        )}

        <div className="row g-3">
          {show("barcode") && (
            <FormField className="col-12 col-md-6" label="Barcode" name="barcode" type="text"
              filter={onlyNumbers} inputMode="numeric" />
          )}
          {show("givenName") && (
            <FormField className="col-12 col-md-6" label="Given Name" name="givenName" type="text"
              filter={onlyAlphabets} />
          )}
          {show("familyName") && (
            <FormField className="col-12 col-md-6" label="Family Name" name="familyName" type="text"
              filter={onlyAlphabets} />
          )}
          {show("sex") && (
            <FormField className="col-12 col-md-6" label="Sex" name="sex" options={["Male", "Female", "Other"]} />
          )}
          {show("birthDate") && (
            <FormField className="col-12 col-md-6" label="Born Date" name="birthDate" type="date" />
          )}
          {show("mobile") && (
            <FormField className="col-12 col-md-6" label="Mobile" name="mobile" type="text"
              filter={onlyNumbers} inputMode="numeric" maxLength={10} />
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
    </FormikProvider>
  );
}