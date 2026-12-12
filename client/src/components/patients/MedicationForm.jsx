import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import DateField from "../common/DateField";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import { useFieldConfig } from "../../context/FieldConfigContext";
import AppModal from "../common/AppModal";
import {
  getMedicationFrequencyLabel,
  MEDICATION_FREQUENCY_OPTIONS,
} from "./data/medicationOptions";
import usePatientApi from "../../hooks/usePatientApi";
import useTranslation from "../../hooks/useTranslation";
import useSnackbar from "../../hooks/useSnackbar";

const MedicationForm = ({ patient, onAdded }) => {
  const { isVisible } = useFieldConfig();
  const { createMedication } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();
  const [dialog, setDialog] = useState(null);
  const show = (name) => isVisible("medication", name);

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      // hidden fields pathvu nako
      const payload = Object.fromEntries(
        Object.entries(values).filter(([k, v]) => show(k) && v !== "")
      );
      await createMedication(patient._id, payload);
      resetForm();
      showSnackbar(t("medicationAdded"));
      onAdded();
    } catch (error) {
      setDialog(error.response?.data?.message || t("medicationError"));
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      medicineName: "",
      dosage: "",
      frequency: "",
      startDate: "",
      endDate: "",
      notes: "",
    },
    validationSchema: Yup.object({
      medicineName: Yup.string().trim().required(t("medicineNameRequired")),
      dosage: Yup.string().trim().required(t("dosageRequired")),
      frequency: Yup.string().required(t("frequencyRequired")),
      startDate: Yup.date()
        .typeError(t("startDateRequired"))
        .required(t("startDateRequired")),
      endDate: Yup.date()
        .nullable()
        .transform((value, originalValue) => (originalValue === "" ? null : value))
        .min(Yup.ref("startDate"), t("endDateBeforeStart")),
    }),
    onSubmit: handleSubmit,
  });

  return (
    <div>
      <form onSubmit={formik.handleSubmit} noValidate>
        <div className="row">
          <InputField
            column={6}
            className="mb-3"
            label={t("medicineName")}
            name="medicineName"
            type="text"
            value={formik.values.medicineName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.medicineName}
            touched={formik.touched.medicineName}
            required
          />
          <InputField
            column={3}
            className="mb-3"
            label={t("dosageExample")}
            name="dosage"
            type="text"
            value={formik.values.dosage}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.dosage}
            touched={formik.touched.dosage}
            required
          />
          <SelectField
            column={3}
            className="mb-3"
            label={t("frequency")}
            name="frequency"
            value={formik.values.frequency}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.frequency}
            touched={formik.touched.frequency}
            required
            options={MEDICATION_FREQUENCY_OPTIONS.map((frequency) => ({
              value: frequency,
              label: getMedicationFrequencyLabel(frequency, t),
            }))}
          />
          <DateField
            column={show("endDate") ? 6 : 12}
            className="mb-3"
            label={t("startDate")}
            name="startDate"
            value={formik.values.startDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.startDate}
            touched={formik.touched.startDate}
            required
          />
          {show("endDate") && (
            <DateField
              column={6}
              className="mb-3"
              label={t("endDate")}
              name="endDate"
              value={formik.values.endDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.endDate}
              touched={formik.touched.endDate}
            />
          )}
          {show("notes") && (
            <InputField
              column={12}
              className="mb-3"
              label={t("notes")}
              name="notes"
              as="textarea"
              rows={3}
              value={formik.values.notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.notes}
              touched={formik.touched.notes}
            />
          )}
        </div>

        <button type="submit" className="btn btn-brand" disabled={formik.isSubmitting}>
          {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
          <i className="bi bi-capsule me-1"></i>{t("medicationAdd")}
        </button>
      </form>
      {dialog && (
        <AppModal
          variant="alert"
          title={t("medicationErrorTitle")}
          message={dialog}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

export default MedicationForm;
