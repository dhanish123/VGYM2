import React, { useState, useCallback, useMemo, useEffect } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { resetPassword, selectUserError, selectUserLoading, clearUserError } from "../../store/slices/userSlice";
import "./ResetPassword.scss";
import bgBanner from "../../images/bg2.jpg";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const loading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({ password: false, confirmPassword: false });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const token = searchParams.get("token");

  const passwordIsValid = useMemo(() => password.length >= 8, [password]);
  const confirmPasswordIsValid = useMemo(() => password === confirmPassword && confirmPassword.length > 0, [password, confirmPassword]);
  const formIsValid = passwordIsValid && confirmPasswordIsValid;

  useEffect(() => {
    dispatch(clearUserError());
    if (!token) {
      toast.error("Invalid reset link. Please request a new password reset.");
      navigate("/forgot-password");
    }
  }, [token, navigate, dispatch]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setTouched({ password: true, confirmPassword: true });
      if (!formIsValid) return;

      try {
        await dispatch(resetPassword({ token, newPassword: password })).unwrap();
        setIsSubmitted(true);
        toast.success("Password reset successfully! You can now login with your new password.", { autoClose: 3000 });
      } catch (err) {
        toast.error(err?.message || "Failed to reset password");
      }
    },
    [dispatch, token, password, formIsValid]
  );

  const handleBackToLogin = () => {
    navigate("/login");
  };

  if (!token) {
    return null; 
  }

  if (isSubmitted) {
    return (
      <div
        className="reset-password-page"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        <div className="reset-password-overlay" />
        <div className="reset-password-container">
          <div className="reset-password-card">
            <div className="reset-password-header">
              <div className="success-icon"><FaCheckCircle /></div>
              <h2>Password Reset Successful!</h2>
              <p>Your password has been updated successfully.</p>
            </div>

            <div className="reset-password-content">
              <p>
                You can now login to your account using your new password.
              </p>
            </div>

            <div className="reset-password-actions">
              <button
                type="button"
                className="login-btn"
                onClick={handleBackToLogin}
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="reset-password-page"
      style={{ backgroundImage: `url(${bgBanner})` }}
    >
      <div className="reset-password-overlay" />
      <div className="reset-password-container">
        <div className="reset-password-card">
          <div className="reset-password-header">
            <h2>Reset Your Password</h2>
            <p>Enter your new password below.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className={`form-group ${touched.password && !passwordIsValid ? "has-error" : ""}`}>
              <label htmlFor="password">New Password</label>
              <input
                id="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                disabled={loading}
                autoComplete="new-password"
                autoFocus
              />
              {touched.password && !passwordIsValid && (
                <span className="error-text">Password must be at least 8 characters.</span>
              )}
            </div>

            <div className={`form-group ${touched.confirmPassword && !confirmPasswordIsValid ? "has-error" : ""}`}>
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                disabled={loading}
                autoComplete="new-password"
              />
              {touched.confirmPassword && !confirmPasswordIsValid && (
                <span className="error-text">
                  {confirmPassword.length === 0
                    ? "Please confirm your password."
                    : "Passwords do not match."}
                </span>
              )}
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="submit-btn" type="submit" disabled={!formIsValid || loading}>
              {loading ? <span className="spinner" /> : "Reset Password"}
            </button>
          </form>

          <div className="reset-password-footer">
            <button
              type="button"
              className="link-button"
              onClick={handleBackToLogin}
              disabled={loading}
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
