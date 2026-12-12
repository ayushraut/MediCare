import { useFormik } from "formik";
import InputField from "../common/InputField";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";
import useTranslation from "../../hooks/useTranslation";

const initialValues = {
  drName: "",
  drSurname: "",
  drMobile: "",
  drEmail: "",
};

const DoctorSearchForm = ({ onSearch, onClear }) => {
  const { t } = useTranslation("doctors");
  const formik = useFormik({
    initialValues,
    onSubmit: onSearch,
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <div className="row g-3">
        <InputField
          column={6}
          label={t("field.firstName")}
          name="drName"
          type="text"
          value={formik.values.drName}
          onChange={(event) => formik.setFieldValue("drName", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drName}
          touched={formik.touched.drName}
        />
        <InputField
          column={6}
          label={t("field.surname")}
          name="drSurname"
          type="text"
          value={formik.values.drSurname}
          onChange={(event) => formik.setFieldValue("drSurname", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drSurname}
          touched={formik.touched.drSurname}
        />
        <InputField
          column={6}
          label={t("field.mobile")}
          name="drMobile"
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={formik.values.drMobile}
          onChange={(event) => formik.setFieldValue("drMobile", onlyNumbers(event.target.value).slice(0, 10))}
          onBlur={formik.handleBlur}
          error={formik.errors.drMobile}
          touched={formik.touched.drMobile}
        />
        <InputField
          column={6}
          label={t("field.email")}
          name="drEmail"
          type="text"
          value={formik.values.drEmail}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.drEmail}
          touched={formik.touched.drEmail}
        />
      </div>

      <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
        <button type="submit" className="btn btn-brand">
          <i className="bi bi-search me-1"></i>{t("list.search")}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => {
            formik.resetForm();
            onClear();
          }}
        >
          {t("list.clear")}
        </button>
      </div>
    </form>
  );
}

export default DoctorSearchForm;
