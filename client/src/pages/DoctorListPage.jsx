import { useState } from "react";
import { Link } from "react-router-dom";
import DoctorSearchForm from "../components/doctors/DoctorSearchForm";
import BackButton from "../components/common/BackButton";
import AppModal from "../components/common/AppModal";
import useDoctorApi from "../hooks/useDoctorApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const DoctorListPage = () => {
  const { t } = useTranslation("doctors");
  const { showSnackbar } = useSnackbar();
  const [filters, setFilters] = useState({});
  const [searched, setSearched] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const {
    doctors,
    clearDoctors,
    fetchDoctors,
    deleteDoctor,
    loading,
    loadError,
    clearLoadError,
    deletingDoctor,
    deleteError,
    clearDeleteError,
  } = useDoctorApi();

  const handleSearch = async (values) => {
    try {
      await fetchDoctors();
      setFilters(values);
      setSearched(true);
      showSnackbar(t("searchResultsReady"));
    } catch {
      setSearched(true);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDoctor(doctorToDelete._id);
      setDoctorToDelete(null);
      showSnackbar(t("doctorRemoved"));
    } catch {
      setDoctorToDelete(null);
    }
  };

  const filtered = doctors.filter((doctor) =>
    Object.entries(filters).every(([field, value]) => {
      const query = String(value ?? "").trim().toLowerCase();
      const doctorValue = String(doctor[field] ?? "").toLowerCase();
      return !query || doctorValue.includes(query);
    })
  );

  const handleClear = () => {
    clearDoctors();
    setFilters({});
    setSearched(false);
    clearLoadError();
  };

  return (
    <div>
      <div className="mb-3">
        <BackButton to="/">{t("listBackHome")}</BackButton>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="mb-0">{t("listTitle")}</h3>
        <Link to="/doctors/add" className="btn btn-outline-brand">
          <i className="bi bi-person-plus me-1"></i>{t("listAdd")}
        </Link>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <DoctorSearchForm
            onSearch={handleSearch}
            onClear={handleClear}
          />
        </div>
      </div>

      {loadError && <div className="alert alert-danger">{loadError}</div>}

      {loading && (
        <div className="text-center py-4">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {searched && !loading && (
        <div className="card fade-in">
          {filtered.length === 0 ? (
            <div className="card-body text-center text-muted py-4">{t("listNoResults")}</div>
          ) : (
            <div>
              <div className="d-md-none p-3">
                {filtered.map((doctor) => (
                  <article className="card border mb-3" key={doctor._id}>
                    <div className="card-body">
                      <h5 className="mb-1">{t("listName", { name: `${doctor.drName} ${doctor.drSurname}` })}</h5>
                      <div className="small text-muted text-break mb-3">
                        <div>{doctor.drMobile}</div>
                        <div>{doctor.drEmail}</div>
                      </div>
                      <div className="d-flex gap-2">
                        <Link
                          to={`/doctors/edit/${doctor._id}`}
                          className="btn btn-sm btn-outline-primary flex-fill"
                          aria-label={t("listEditAria", { name: `${doctor.drName} ${doctor.drSurname}` })}
                        >
                          <i className="bi bi-pencil me-1"></i>{t("listEdit")}
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger flex-fill"
                          onClick={() => setDoctorToDelete(doctor)}
                          aria-label={t("listDeleteAria", { name: `${doctor.drName} ${doctor.drSurname}` })}
                        >
                          <i className="bi bi-trash me-1"></i>{t("listDelete")}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="d-none d-md-block table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>{t("firstName")}</th>
                      <th>{t("surname")}</th>
                      <th>{t("mobile")}</th>
                      <th>{t("email")}</th>
                      <th className="text-end">{t("listActions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((doctor) => (
                      <tr key={doctor._id}>
                        <td>{t("listPrefix")} {doctor.drName}</td>
                        <td>{doctor.drSurname}</td>
                        <td>{doctor.drMobile}</td>
                        <td>{doctor.drEmail}</td>
                        <td className="text-end">
                          <Link
                            to={`/doctors/edit/${doctor._id}`}
                            className="btn btn-sm btn-outline-primary me-2"
                            aria-label={t("listEditAria", { name: `${doctor.drName} ${doctor.drSurname}` })}
                          >
                            <i className="bi bi-pencil"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => setDoctorToDelete(doctor)}
                            aria-label={t("listDeleteAria", { name: `${doctor.drName} ${doctor.drSurname}` })}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
      {doctorToDelete && (
        <AppModal
          title={t("listDeleteTitle")}
          message={t("listName", { name: `${doctorToDelete.drName} ${doctorToDelete.drSurname}` })}
          details={t("listDeleteDetails")}
          confirmText={t("listConfirmDelete")}
          loading={deletingDoctor}
          onConfirm={handleDelete}
          onCancel={() => setDoctorToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title={t("listDeleteFailedTitle")}
          message={deleteError}
          onClose={() => {
            clearDeleteError();
            setDoctorToDelete(null);
          }}
        />
      )}
    </div>
  );
}

export default DoctorListPage;
