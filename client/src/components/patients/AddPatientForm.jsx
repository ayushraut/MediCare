import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import DateField from "../common/DateField";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import { onlyNumbers, onlyAlphabets } from "../../utils/inputFilters";
import AppModal from "../common/AppModal";
import { PATIENT_SEX_OPTIONS } from "./data/patientOptions";
import usePatientApi from "../../hooks/usePatientApi";
import useTranslation from "../../hooks/useTranslation";
import useSnackbar from "../../hooks/useSnackbar";

const AddPatientForm = ({ onSuccess, onCancel }) => {
  const [dialog, setDialog] = useState(null);
  const { createPatient } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      const patient = await createPatient(values);
      resetForm();
      showSnackbar(t("patientAdded"));
      onSuccess(patient);
    } catch (error) {
      setDialog(error.response?.data?.message || t("createError"));
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      givenName: "",
      familyName: "",
      sex: "",
      birthDate: "",
      mobile: "",
    },
    validationSchema: Yup.object({
      givenName: Yup.string().trim().required(t("givenNameRequired")),
      familyName: Yup.string().trim().required(t("familyNameRequired")),
      sex: Yup.string().required(t("sexRequired")),
      birthDate: Yup.date()
        .typeError(t("birthDateRequired"))
        .max(new Date(), t("birthDateFuture"))
        .required(t("birthDateRequired")),
      mobile: Yup.string()
        .matches(/^[0-9]{10}$/, t("mobileDigits"))
        .required(t("mobileDigits")),
    }),
    onSubmit: handleSubmit,
  });

  return (
    <div>
      <form onSubmit={formik.handleSubmit} noValidate>
        <div className="row g-3">
          <InputField
            column={6}
            label={t("givenName")}
            name="givenName"
            type="text"
            value={formik.values.givenName}
            onChange={(event) => formik.setFieldValue("givenName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.givenName}
            touched={formik.touched.givenName}
            required
          />
          <InputField
            column={6}
            label={t("familyName")}
            name="familyName"
            type="text"
            value={formik.values.familyName}
            onChange={(event) => formik.setFieldValue("familyName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.familyName}
            touched={formik.touched.familyName}
            required
          />
          <SelectField
            column={6}
            label={t("sex")}
            name="sex"
            value={formik.values.sex}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.sex}
            touched={formik.touched.sex}
            required
            options={PATIENT_SEX_OPTIONS.map((sex) => ({
              value: sex,
              label: t(`sex${sex}`),
            }))}
          />
          <DateField
            column={6}
            label={t("birthDate")}
            name="birthDate"
            value={formik.values.birthDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.birthDate}
            touched={formik.touched.birthDate}
            required
          />
          <InputField
            column={6}
            label={t("mobile")}
            name="mobile"
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={formik.values.mobile}
            onChange={(event) => formik.setFieldValue("mobile", onlyNumbers(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.mobile}
            touched={formik.touched.mobile}
            required
          />
        </div>

        <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
          <button type="submit" className="btn btn-brand" disabled={formik.isSubmitting}>
            {formik.isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
            {t("createSubmit")}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
            {t("createCancel")}
          </button>
        </div>
      </form>
      {dialog && (
        <AppModal
          variant="alert"
          title={t("createErrorTitle")}
          message={dialog}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

export default AddPatientForm;
