import { Link } from "react-router-dom";
import { APP_NAME } from "../utils/format.js";

const Logo = () => (
  <Link to="/" className="logo" aria-label={`${APP_NAME} home`}>
    <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
      <rect width="30" height="22" rx="6" fill="#e62117" />
      <path d="M12 6.5v9l7.5-4.5z" fill="#fff" />
    </svg>
    <span className="logo-text">{APP_NAME}</span>
    <sup className="logo-region">IN</sup>
  </Link>
);

export default Logo;
