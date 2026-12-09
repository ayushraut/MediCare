import { Link } from "react-router-dom";

export default function BackButton({ to, children }) {
  return (
    <Link to={to} className="back-btn">
      <i className="bi bi-arrow-left"></i>
      <span>{children}</span>
    </Link>
  );
}