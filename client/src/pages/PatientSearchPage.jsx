import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import PatientSearchForm from "../components/patients/PatientSearchForm";
import PatientList from "../components/patients/PatientList";
import Pagination from "../components/common/Pagination";

const LIMIT = 10;

const PatientSearchPage = () => {
  const [patients, setPatients] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const [lastValues, setLastValues] = useState({}); // last search filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchPatients = async (values, pageNo = 1) => {
    try {
      setLoading(true);
      const filters = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
      const res = await api.get("/patients/search", {
        params: { ...filters, page: pageNo, limit: LIMIT },
      });

      setPatients(res.data.patients);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
      setPage(res.data.page);
      setLastValues(values);
      setSearched(true);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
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
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="mb-0">Search Patient</h3>
        <Link to="/patients/add" className="btn btn-outline-brand">
          <i className="bi bi-person-plus me-1"></i>Add Patient
        </Link>
      </div>

      <div className="card mb-4">
        <div className="card-body p-3 p-md-4">
          <PatientSearchForm onSearch={handleSearch} onClear={handleClear} />
        </div>
      </div>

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
