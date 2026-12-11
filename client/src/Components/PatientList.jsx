import { useNavigate } from "react-router-dom";

export default function PatientList({ patients }) {
  const navigate = useNavigate();

  if (!patients.length) {
    return (
      <div className="text-center text-muted py-4">
        No patients found
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Barcode</th>
            <th>Given Name</th>
            <th>Family Name</th>
            <th>Sex</th>
            <th>Born Date</th>
            <th>Mobile</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p._id} onClick={() => navigate(`/patients/${p._id}`)}>
              <td><span className="badge text-bg-info">{p.barcode}</span></td>
              <td>{p.givenName}</td>
              <td>{p.familyName}</td>
              <td>{p.sex}</td>
              <td>{new Date(p.birthDate).toLocaleDateString()}</td>
              <td>{p.mobile}</td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-brand me-2"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(`/patients/${p._id}`, { state: { tab: "doctors" } });
                  }}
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
  );
}