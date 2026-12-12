import { useFormik } from "formik";
import * as Yup from "yup";
import InputField from "../common/InputField";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";

const empty = {
  drName: "",
  drSurname: "",
  drMobile: "",
  drEmail: "",
};

const DoctorForm = ({ initialData, onSubmit, loading, submitText }) => {
  const formik = useFormik({
    initialValues: { ...empty, ...initialData },
    enableReinitialize: true,
    validateOnChange: false,
    validateOnBlur: false,
    validationSchema: Yup.object({
      drName: Yup.string().trim().required("First name is required"),
      drSurname: Yup.string().trim().required("Surname is required"),
      drMobile: Yup.string()
        .matches(/^\d{10}$/, "Enter a 10 digit mobile number")
        .required("Enter a 10 digit mobile number"),
      drEmail: Yup.string()
        .matches(/^\S+@\S+\.\S+$/, "Enter a valid email")
        .required("Enter a valid email"),
    }),
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} noValidate>
      <div className="row g-3">
        <InputField
          column={6}
          label="First Name"
          name="drName"
          value={formik.values.drName}
          onChange={(event) => formik.setFieldValue("drName", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drName}
          touched={formik.touched.drName}
          required
        />
        <InputField
          column={6}
          label="Surname"
          name="drSurname"
          value={formik.values.drSurname}
          onChange={(event) => formik.setFieldValue("drSurname", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drSurname}
          touched={formik.touched.drSurname}
          required
        />
        <InputField
          column={6}
          label="Mobile"
          name="drMobile"
          inputMode="numeric"
          maxLength={10}
          value={formik.values.drMobile}
          onChange={(event) => formik.setFieldValue("drMobile", onlyNumbers(event.target.value).slice(0, 10))}
          onBlur={formik.handleBlur}
          error={formik.errors.drMobile}
          touched={formik.touched.drMobile}
          required
        />
        <InputField
          column={6}
          label="Email"
          name="drEmail"
          type="email"
          value={formik.values.drEmail}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.drEmail}
          touched={formik.touched.drEmail}
          required
        />
      </div>
      <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
        <button className="btn btn-brand" disabled={loading || formik.isSubmitting}>
          {loading ? "Saving..." : submitText}
        </button>
      </div>
    </form>
  );
}

export default DoctorForm;
