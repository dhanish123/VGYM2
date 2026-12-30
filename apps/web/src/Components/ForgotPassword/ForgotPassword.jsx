import React, { useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { forgotPassword, selectUserError, selectUserLoading, clearUserError } from "../../store/slices/userSlice";
import "./ForgotPassword.scss";
import bgBanner from "../../images/bg2.jpg";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);

  React.useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);

  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState({ email: false });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const emailIsValid = useMemo(() => /\S+@\S+\.\S+/.test(email), [email]);
  const formIsValid = emailIsValid;

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setTouched({ email: true });
      if (!formIsValid) return;

      try {
        await dispatch(forgotPassword(email)).unwrap();
        setIsSubmitted(true);
        toast.success("Password reset email sent! Check your inbox.", { autoClose: 3000 });
      } catch (err) {
        toast.error(err?.message || "Failed to send reset email");
      }
    },
    [dispatch, email, formIsValid]
  );

  const handleBackToLogin = () => {
    navigate("/login");
  };

  if (isSubmitted) {
    return (
      <div
        className="forgot-password-page"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        <div className="forgot-password-overlay" />
        <div className="forgot-password-container">
          <div className="forgot-password-card">
            <div className="forgot-password-header">
              <h2>Check Your Email</h2>
              <p>We've sent a password reset link to:</p>
              <p className="email-display">{email}</p>
            </div>

            <div className="forgot-password-content">
              <p>
                Click the link in the email to reset your password. The link will expire in 1 hour.
              </p>
              <p>
                Didn't receive the email? Check your spam folder or try again.
              </p>
            </div>

            <div className="forgot-password-actions">
              <button
                type="button"
                className="resend-btn"
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail("");
                }}
              >
                Try another email
              </button>
              <button
                type="button"
                className="back-btn"
                onClick={handleBackToLogin}
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="forgot-password-page"
      style={{ backgroundImage: `url(${bgBanner})` }}
    >
      <div className="forgot-password-overlay" />
      <div className="forgot-password-container">
        <div className="forgot-password-card">
          <div className="forgot-password-header">
            <h2>Forgot Password?</h2>
            <p>Enter your email address and we'll send you a link to reset your password.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className={`form-group ${touched.email && !emailIsValid ? "has-error" : ""}`}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                disabled={loading}
                autoComplete="email"
                autoFocus
              />
              {touched.email && !emailIsValid && (
                <span className="error-text">Please enter a valid email address.</span>
              )}
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="submit-btn" type="submit" disabled={!formIsValid || loading}>
              {loading ? <span className="spinner" /> : "Send Reset Link"}
            </button>
          </form>

          <div className="forgot-password-footer">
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

export default ForgotPassword;
