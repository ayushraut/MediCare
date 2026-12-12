import { useNavigate } from "react-router-dom";

const assignedDoctors = (patient) => (patient.doctors || []).filter(Boolean);

const DoctorNames = ({ doctors }) => {
  const activeDoctors = (doctors || []).filter(Boolean);
  if (!activeDoctors.length) return <span className="text-muted">None assigned</span>;

  return (
    <div className="d-flex flex-column">
      {activeDoctors.map((doctor) => (
        <span key={doctor._id}>Dr. {doctor.drName} {doctor.drSurname}</span>
      ))}
    </div>
  );
}

const PatientList = ({ patients }) => {
  const navigate = useNavigate();

  if (!patients.length) {
    return (
      <div className="text-center text-muted py-4">
        No patients found
      </div>
    );
  }

  const openPatient = (patientId) => navigate(`/patients/${patientId}`);
  const openDoctorAssignments = (event, patientId) => {
    event.stopPropagation();
    navigate(`/patients/${patientId}`, { state: { tab: "doctors" } });
  };

  return (
    <div>
      <div className="d-md-none p-3">
        {patients.map((patient) => (
          <article className="card border mb-3" key={patient._id}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h5 className="mb-0">{patient.givenName} {patient.familyName}</h5>
                <span className="badge text-bg-info flex-shrink-0">{patient.barcode}</span>
              </div>
              <div className="small text-muted mb-3">
                {patient.sex}, {new Date(patient.birthDate).toLocaleDateString()}, {patient.mobile}
              </div>
              <div className="small mb-3">
                <strong className="d-block mb-1">Assigned doctors</strong>
                <DoctorNames doctors={assignedDoctors(patient)} />
              </div>
              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => openPatient(patient._id)}
                >
                  View Patient
                </button>
                <button
                  type="button"
                  className="btn btn-outline-brand"
                  onClick={(event) => openDoctorAssignments(event, patient._id)}
                >
                  <i className="bi bi-person-plus me-1"></i>Assign Doctor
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
              <th>Barcode</th>
              <th>Given Name</th>
              <th>Family Name</th>
              <th>Sex</th>
              <th>Born Date</th>
              <th>Mobile</th>
              <th>Assigned Doctors</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient._id} onClick={() => openPatient(patient._id)}>
                <td><span className="badge text-bg-info">{patient.barcode}</span></td>
                <td>{patient.givenName}</td>
                <td>{patient.familyName}</td>
                <td>{patient.sex}</td>
                <td>{new Date(patient.birthDate).toLocaleDateString()}</td>
                <td>{patient.mobile}</td>
                <td><DoctorNames doctors={assignedDoctors(patient)} /></td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-brand me-2"
                    onClick={(event) => openDoctorAssignments(event, patient._id)}
                  >
                    <i className="bi bi-person-plus me-1"></i>Assign Doctor
                  </button>
                  <i className="bi bi-chevron-right text-primary" aria-hidden="true"></i>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PatientList;
