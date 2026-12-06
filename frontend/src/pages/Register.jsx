import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import FloatField from "../components/FloatField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage, getFieldErrors } from "../api/axios.js";
import { validateRegisterForm } from "../utils/validation.js";
import { APP_NAME } from "../utils/format.js";
import "./Auth.css";

const EMPTY = { username: "", email: "", password: "", confirmPassword: "" };

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [e.target.name]: undefined }));
    setServerError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateRegisterForm(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      // Requirement: after registering, go to the login page.
      navigate("/login", { state: { registered: true, email: form.email.trim() } });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-intro">
            <Logo />
            <h1>Create an account</h1>
            <p>Enter your details to join {APP_NAME}</p>
          </div>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {serverError && <div className="form-alert error">{serverError}</div>}

            <FloatField
              id="username"
              label="Username"
              autoComplete="username"
              value={form.username}
              onChange={onChange}
              error={errors.username}
              autoFocus
            />
            <FloatField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={onChange}
              error={errors.email}
            />
            <FloatField
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={onChange}
              error={errors.password}
            />
            <FloatField
              id="confirmPassword"
              label="Confirm password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={onChange}
              error={errors.confirmPassword}
            />
            <label className="show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show password
            </label>

            <p className="auth-hint">
              Use 6 or more characters with a mix of letters and numbers.
            </p>

            <div className="auth-actions">
              <Link to="/login" className="text-btn">
                Sign in instead
              </Link>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? "Creating..." : "Next"}
              </button>
            </div>
          </form>
        </div>
        <div className="auth-footer">
          <span>English (United Kingdom)</span>
          <Link to="/">Back to {APP_NAME}</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
