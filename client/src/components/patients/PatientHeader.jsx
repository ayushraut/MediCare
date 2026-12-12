const PatientHeader = ({ patient }) => {
  const initials = `${patient.givenName[0]}${patient.familyName[0]}`.toUpperCase();

  return (
    <div className="card mb-4">
      <div className="card-body d-flex align-items-center gap-3 flex-wrap">
        <div className="avatar">{initials}</div>
        <div className="flex-grow-1">
          <h4 className="mb-1">{patient.givenName} {patient.familyName}</h4>
          <span className="badge text-bg-info me-2">{patient.barcode}</span>
          <span className="badge text-bg-light border">{patient.sex}</span>
        </div>
        <div className="text-muted small">
          <div><i className="bi bi-calendar3 me-1"></i>{new Date(patient.birthDate).toLocaleDateString()}</div>
          <div><i className="bi bi-telephone me-1"></i>{patient.mobile}</div>
        </div>
      </div>
    </div>
  );
}

export default PatientHeader;
