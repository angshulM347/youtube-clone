import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="page-center">
    <h2>This page isn&apos;t available</h2>
    <p>Sorry about that. Try searching for something else.</p>
    <Link to="/" className="pill-btn dark">
      Go to home
    </Link>
  </div>
);

export default NotFound;
