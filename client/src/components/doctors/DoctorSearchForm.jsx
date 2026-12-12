import { Formik } from "formik";
import InputField from "../common/InputField";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";

const initialValues = {
  drName: "",
  drSurname: "",
  drMobile: "",
  drEmail: "",
};

const DoctorSearchForm = ({ onSearch, onClear }) => {
  return (
    <Formik initialValues={initialValues} onSubmit={onSearch}>
      {(formik) => (
        <form onSubmit={formik.handleSubmit}>
          <div className="row g-3">
            <InputField
              className="col-12 col-md-6"
              label="First Name"
              name="drName"
              type="text"
              filter={onlyAlphabets}
            />
            <InputField
              className="col-12 col-md-6"
              label="Surname"
              name="drSurname"
              type="text"
              filter={onlyAlphabets}
            />
            <InputField
              className="col-12 col-md-6"
              label="Mobile"
              name="drMobile"
              type="text"
              inputMode="numeric"
              maxLength={10}
              filter={(value) => onlyNumbers(value).slice(0, 10)}
            />
            <InputField
              className="col-12 col-md-6"
              label="Email"
              name="drEmail"
              type="text"
            />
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
      )}
    </Formik>
  );
}

export default DoctorSearchForm;
