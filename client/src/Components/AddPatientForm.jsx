import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormField from "./FormField";
import api from "../api/axios";
import { onlyNumbers, onlyAlphabets } from "../Utils/inputFilters";

const schema = Yup.object({
  givenName: Yup.string().trim().required("Given name is required"),
  familyName: Yup.string().trim().required("Family name is required"),
  sex: Yup.string().required("Sex is required"),
  birthDate: Yup.date()
    .typeError("Born date is required")
    .max(new Date(), "Born date cannot be in the future")
    .required("Born date is required"),
  mobile: Yup.string()
    .matches(/^[0-9]{10}$/, "Mobile must be 10 digits")
    .required("Mobile is required"),
});

export default function AddPatientForm({ onSuccess, onCancel }) {
  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      const res = await api.post("/patient", values);
      resetForm();
      onSuccess(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={{ givenName: "", familyName: "", sex: "", birthDate: "", mobile: "" }}
      validationSchema={schema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting }) => (
        <Form noValidate>
          <div className="row">
            <FormField className="col-md-6 mb-3" label="Given Name *" name="givenName" type="text"
              filter={onlyAlphabets} />
            <FormField className="col-md-6 mb-3" label="Family Name *" name="familyName" type="text"
              filter={onlyAlphabets} />
            <FormField className="col-md-6 mb-3" label="Sex *" name="sex" options={["Male", "Female", "Other"]} />
            <FormField className="col-md-6 mb-3" label="Born Date *" name="birthDate" type="date" />
            <FormField className="col-md-6 mb-3" label="Mobile *" name="mobile" type="text"
              filter={onlyNumbers} inputMode="numeric" maxLength={10} />
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-brand" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              Save Patient
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}