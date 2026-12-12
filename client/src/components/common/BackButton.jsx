import { Link } from "react-router-dom";

function BackButton({ to, children }) {
  return (
    <Link to={to} className="back-btn">
      <i className="bi bi-arrow-left"></i>
      <span>{children}</span>
    </Link>
  );
}

export default BackButton;
