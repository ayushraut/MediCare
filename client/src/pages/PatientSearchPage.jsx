import { useState } from "react";
import { Link } from "react-router-dom";
import PatientSearchForm from "../components/patients/PatientSearchForm";
import PatientList from "../components/patients/PatientList";
import Pagination from "../components/common/Pagination";
import usePatientApi from "../hooks/usePatientApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const LIMIT = 10;

const PatientSearchPage = () => {
  const [patients, setPatients] = useState([]);
  const [searched, setSearched] = useState(false);
  const [lastValues, setLastValues] = useState({}); // last search filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const {
    searchPatients,
    searchingPatients: loading,
    searchError,
    clearSearchError,
  } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();

  const fetchPatients = async (values, pageNo = 1) => {
    try {
      const filters = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
      const result = await searchPatients({ ...filters, page: pageNo, limit: LIMIT });
      setPatients(result.patients);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setPage(result.page);
      setLastValues(values);
      setSearched(true);
      showSnackbar(t("patientSearchResultsReady"));
    } catch {
      setPatients([]);
      setSearched(true);
    }
  };

  // Search button: nehmi page 1 pasun
  const handleSearch = (values) => fetchPatients(values, 1);

  // Page change: same filters, vegla page
  const handlePageChange = (p) => {
    fetchPatients(lastValues, p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClear = () => {
    setPatients([]);
    setSearched(false);
    setLastValues({});
    setPage(1);
    setTotal(0);
    setTotalPages(1);
    clearSearchError();
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="mb-0">{t("searchPageTitle")}</h3>
        <Link to="/patients/add" className="btn btn-outline-brand">
          <i className="bi bi-person-plus me-1"></i>{t("searchAddPatient")}
        </Link>
      </div>

      <div className="card mb-4">
        <div className="card-body p-3 p-md-4">
          <PatientSearchForm onSearch={handleSearch} onClear={handleClear} />
        </div>
      </div>

      {searchError && <div className="alert alert-danger" role="alert">{searchError}</div>}

      {loading && (
        <div className="text-center py-4">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {searched && !loading && (
        <div className="card fade-in">
          <div className="card-body p-0">
            <PatientList patients={patients} />
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={LIMIT}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default PatientSearchPage;
