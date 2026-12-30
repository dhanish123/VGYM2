import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  loginUser,
  selectIsAuthenticated,
  selectUserError,
  selectUserLoading,
  selectCurrentUser,
  clearUserError
} from "../../store/slices/userSlice";
import { trackEvent } from "../../utils/analytics";
import "./Login.scss";
import bgBanner from "../../images/bg2.jpg";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();//dispatch → send action to Redux 
  // useDispatch → React hook to get dispatch function

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);
  const currentUser = useSelector(selectCurrentUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [touched, setTouched] = useState({ email: false, password: false });

  const emailIsValid = useMemo(() => /\S+@\S+\.\S+/.test(email), [email]);
  const passwordIsValid = useMemo(() => password.length >= 6, [password]);

  const formIsValid = emailIsValid && passwordIsValid;

  useEffect(() => {
    dispatch(clearUserError());
    if (isAuthenticated && currentUser) {
      const redirectPath = currentUser.role === 'ADMIN' ? '/admin' : '/';
      navigate(redirectPath, { replace: true });
    }
  }, [dispatch, isAuthenticated, currentUser, navigate]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setTouched({ email: true, password: true });
      if (!formIsValid) return;

      try {
        const result = await dispatch(loginUser({ email, password, remember })).unwrap();
        trackEvent("login", { method: "email" });
        toast.success("Welcome back!", { autoClose: 1500 });
        
        // Check role and redirect immediately
        if (result.user.role === 'ADMIN') {
          navigate("/admin", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } catch (err) {
        toast.error(err?.message || "Login failed");
      }
    },
    [dispatch, email, password, remember, formIsValid, navigate]
  );

  const handleForgotPassword = () => {
    navigate("/forgot-password");
  };

  const handleCreateAccount = () => {
    navigate("/register");
  };

  return (
    <div
      className="login-page"
      style={{ backgroundImage: `url(${bgBanner})` }}
    >
      <div className="login-overlay" />
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h2>Welcome to VGym</h2>
            <p>Sign in to continue to your fitness journey</p>
            <p>
              Demo login — Email: <strong>vgym@example.com</strong>, Password: <strong>Password123</strong>. Other users: please create an account first.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className={`form-group ${touched.email && !emailIsValid ? "has-error" : ""}`}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                disabled={loading}
                autoComplete="email"
              />
              {touched.email && !emailIsValid && (
                <span className="error-text">Please enter a valid email address.</span>
              )}
            </div>

            <div className={`form-group ${touched.password && !passwordIsValid ? "has-error" : ""}`}>
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <span
                  className="password-toggle-icon"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              {touched.password && !passwordIsValid && (
                <span className="error-text">Password must be at least 6 characters.</span>
              )}
            </div>

            <div className="form-meta">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={loading}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="link-button"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Forgot password?
              </button>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="submit-btn" type="submit" disabled={!formIsValid || loading}>
              {loading ? <span className="spinner" /> : "Sign In"}
            </button>
          </form>

          <div className="login-footer">
            <span>
              New here?
              <button
                type="button"
                className="link-button"
                onClick={handleCreateAccount}
                disabled={loading}
              >
                Create an account
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;