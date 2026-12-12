import { Formik, Form } from "formik";
import FormField from "../common/FormField";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";

const initialValues = {
  drName: "",
  drSurname: "",
  drMobile: "",
  drEmail: "",
};

export default function DoctorSearchForm({ onSearch, onClear }) {
  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values, { setSubmitting }) => {
        onSearch(values);
        setSubmitting(false);
      }}
    >
      {({ resetForm }) => (
        <Form>
          <div className="row g-3">
            <FormField
              className="col-12 col-md-6"
              label="First Name"
              name="drName"
              type="text"
              filter={onlyAlphabets}
            />
            <FormField
              className="col-12 col-md-6"
              label="Surname"
              name="drSurname"
              type="text"
              filter={onlyAlphabets}
            />
            <FormField
              className="col-12 col-md-6"
              label="Mobile"
              name="drMobile"
              type="text"
              inputMode="numeric"
              maxLength={10}
              filter={(value) => onlyNumbers(value).slice(0, 10)}
            />
            <FormField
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
                resetForm();
                onClear();
              }}
            >
              Clear
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
