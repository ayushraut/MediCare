import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useTranslation from "../hooks/useTranslation";

const actions = [
  { title: "searchPatients", text: "findPatients", icon: "bi-search", to: "/patients" },
  { title: "addPatient", text: "registerPatient", icon: "bi-person-plus", to: "/patients/add" },
  { title: "doctors", text: "manageDoctors", icon: "bi-heart-pulse", to: "/doctors" },
  { title: "wardsAndBeds", text: "manageWards", icon: "bi-hospital", to: "/wards" },
  { title: "pharmacy", text: "pharmacyDescription", icon: "bi-capsule", to: "/pharmacy" },
  { title: "customize", text: "customizeDescription", icon: "bi-sliders", to: "/customize" },
];
const HomePage = () => {
  const { user } = useAuth();
  const { t } = useTranslation("home");
  const firstName = user?.name?.split(" ")[0];

  return (
    <div>
      <div className="card mb-4" style={{ background: "var(--blue-soft)" }}>
        <div className="card-body p-4">
          <h2 className="mb-1">{t("welcome", { name: firstName || "" })}</h2>
          <p className="mb-0 text-muted">{t("subtitle")}</p>
        </div>
      </div>

      <h5 className="mb-3">{t("quickActions")}</h5>
      <div className="row g-3 mb-4">
        {actions.map((a) => (
          <div className="col-12 col-sm-6 col-lg-4" key={a.to}>
            <Link to={a.to} className="action-box">
              <div className="action-icon">
                <i className={`bi ${a.icon}`}></i>
              </div>
              <h6 className="mb-1">{t(a.title)}</h6>
              <small>{t(a.text)}</small>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomePage;
