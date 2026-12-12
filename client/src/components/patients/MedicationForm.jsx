import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormField from "../common/FormField";
import api from "../../api/axios";
import { useFieldConfig } from "../../context/FieldConfigContext";
import AppModal from "../common/AppModal";

const schema = Yup.object({
  medicineName: Yup.string().trim().required("Medicine name required"),
  dosage: Yup.string().trim().required("Dosage required"),
  frequency: Yup.string().required("Frequency required"),
  startDate: Yup.date().typeError("Start date required").required("Start date required"),
  endDate: Yup.date()
    .nullable()
    .transform((v, o) => (o === "" ? null : v))
    .min(Yup.ref("startDate"), "End date cannot be before start date"),
});

export default function MedicationForm({ patient, onAdded }) {
  const { isVisible } = useFieldConfig();
  const [dialog, setDialog] = useState(null);
  const show = (name) => isVisible("medication", name);

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      // hidden fields pathvu nako
      const payload = Object.fromEntries(
        Object.entries(values).filter(([k, v]) => show(k) && v !== "")
      );
      await api.post(`/patient/${patient._id}/medication`, payload);
      resetForm();
      onAdded();
    } catch (error) {
      setDialog(error.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Formik
        initialValues={{
          medicineName: "", dosage: "", frequency: "", startDate: "", endDate: "", notes: "",
        }}
        validationSchema={schema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <div className="row">
              <FormField className="col-md-6 mb-3" label="Medicine Name *" name="medicineName" type="text" />
              <FormField className="col-md-3 mb-3" label="Dosage * (500mg)" name="dosage" type="text" />
              <FormField
                className="col-md-3 mb-3"
                label="Frequency *"
                name="frequency"
                options={["Once a day", "Twice a day", "Thrice a day", "Every 6 hours", "As needed"]}
              />
              <FormField
                className={show("endDate") ? "col-md-6 mb-3" : "col-12 mb-3"}
                label="Start Date *"
                name="startDate"
                type="date"
              />
              {show("endDate") && (
                <FormField className="col-md-6 mb-3" label="End Date" name="endDate" type="date" />
              )}
              {show("notes") && (
                <FormField className="col-12 mb-3" label="Notes" name="notes" as="textarea" rows={3} />
              )}
            </div>

            <button type="submit" className="btn btn-brand" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
              <i className="bi bi-capsule me-1"></i>Add Medication
            </button>
          </Form>
        )}
      </Formik>
      {dialog && (
        <AppModal
          variant="alert"
          title="Unable to add medication"
          message={dialog}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}