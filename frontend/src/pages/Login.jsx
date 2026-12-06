import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import FloatField from "../components/FloatField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage, getFieldErrors } from "../api/axios.js";
import { validateLoginForm } from "../utils/validation.js";
import { APP_NAME } from "../utils/format.js";
import "./Auth.css";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = location.state?.registered;
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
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
    const found = validateLoginForm(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(redirectTo, { replace: true });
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
            <h1>Sign in</h1>
            <p>to continue to {APP_NAME}</p>
          </div>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {justRegistered && (
              <div className="form-alert success">Account created! Please sign in.</div>
            )}
            {serverError && <div className="form-alert error">{serverError}</div>}

            <FloatField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={onChange}
              error={errors.email}
              autoFocus
            />
            <FloatField
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={onChange}
              error={errors.password}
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
              Not your computer? Use a private browsing window to sign in.
            </p>

            <div className="auth-actions">
              <Link to="/register" className="text-btn">
                Create account
              </Link>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? "Signing in..." : "Next"}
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

export default Login;
