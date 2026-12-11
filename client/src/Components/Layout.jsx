import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const initials = (user?.name || "U")
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <>
            <nav className="navbar navbar-expand-md app-navbar shadow-sm sticky-top">
                <div className="container">
                    {/* Brand (click kela ki Home la jato) */}
                    <Link className="navbar-brand d-flex align-items-center" to="/">
                        <span className="brand-icon me-2">
                            <i className="bi bi-heart-pulse-fill"></i>
                        </span>
                        <span className="fw-bold">MediCare HMS</span>
                    </Link>

                    <button
                        className="navbar-toggler border-0"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#nav"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>



                    <div className="collapse navbar-collapse" id="nav">
                        <div className="navbar-nav me-auto ms-md-3">
                            <Link className="nav-link" to="/wards">
                                <i className="bi bi-hospital me-1"></i>Wards &amp; Beds
                            </Link>
                        </div>
                        {/* User info + dropdown */}
                        <div className="dropdown ms-auto">
                            <button
                                className="user-chip dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <span className="user-avatar">{initials}</span>
                                <span className="text-start d-none d-sm-block">
                                    <span className="d-block user-name">{user?.name}</span>
                                    <span className="d-block user-email">{user?.email}</span>
                                </span>
                            </button>

                            <ul className="dropdown-menu dropdown-menu-end user-menu shadow">
                                <li className="px-3 py-2 d-flex align-items-center gap-2">
                                    <span className="user-avatar lg">{initials}</span>
                                    <div>
                                        <div className="fw-semibold">{user?.name}</div>
                                        <small className="text-muted">{user?.email}</small>
                                    </div>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <Link className="dropdown-item" to="/customize">
                                        <i className="bi bi-sliders me-2"></i>Customize Fields
                                    </Link>
                                </li>
                                <li>
                                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="container py-4 fade-in">
                <Outlet />
            </main>
        </>
    );
}