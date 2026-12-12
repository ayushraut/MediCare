import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const actions = [
  { title: "Search Patient", text: "Find patients", icon: "bi-search", to: "/patients" },
  { title: "Add Patient", text: "Register a new patient", icon: "bi-person-plus", to: "/patients/add" },
  { title: "Doctors", text: "Manage doctors", icon: "bi-heart-pulse", to: "/doctors" },
  { title: "Wards & Beds", text: "Manage wards and patient beds", icon: "bi-hospital", to: "/wards" },
  { title: "Pharmacy", text: "Create and print patient medicine bills", icon: "bi-capsule", to: "/pharmacy" },
  { title: "Customize", text: "Show or hide form fields", icon: "bi-sliders", to: "/customize" },
];
const HomePage = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];

  return (
    <div>
      <div className="card mb-4" style={{ background: "var(--blue-soft)" }}>
        <div className="card-body p-4">
          <h2 className="mb-1">Welcome, {firstName} 👋</h2>
          <p className="mb-0 text-muted">A Smarter Way to Manage Healthcare Operations</p>
        </div>
      </div>

      <h5 className="mb-3">Quick Actions</h5>
      <div className="row g-3 mb-4">
        {actions.map((a) => (
          <div className="col-12 col-sm-6 col-lg-4" key={a.to}>
            <Link to={a.to} className="action-box">
              <div className="action-icon">
                <i className={`bi ${a.icon}`}></i>
              </div>
              <h6 className="mb-1">{a.title}</h6>
              <small>{a.text}</small>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomePage;
