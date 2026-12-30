import React, { useState, useCallback, useMemo, useEffect } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerUser, selectIsAuthenticated, selectUserError, selectUserLoading, clearUserError } from "../../store/slices/userSlice";
import { trackEvent } from "../../utils/analytics";
import "./RegistrationForm.scss";
import bgBanner from "../../images/bg2.jpg";

const RegistrationForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    membershipType: "basic"
  });

  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    email: false,
    password: false,
    confirmPassword: false,
    phone: false
  });

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validations = useMemo(() => ({
    firstName: formData.firstName.length >= 2,
    lastName: formData.lastName.length >= 2,
    email: /\S+@\S+\.\S+/.test(formData.email),
    password: formData.password.length >= 8,
    confirmPassword: formData.password === formData.confirmPassword && formData.confirmPassword.length > 0,
    phone: /^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))
  }), [formData]);

  const formIsValid = Object.values(validations).every(Boolean) && agreedToTerms;

  useEffect(() => {
    dispatch(clearUserError());
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [dispatch, isAuthenticated, navigate]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      setTouched({
        firstName: true,
        lastName: true,
        email: true,
        password: true,
        confirmPassword: true,
        phone: true
      });

      if (!formIsValid) return;

      try {
        const userData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          membershipType: formData.membershipType
        };

        await dispatch(registerUser(userData)).unwrap();
        trackEvent("sign_up", { method: "email" });
        toast.success("Registration successful! Please login with your new account.", { autoClose: 2000 });
        navigate("/login");
      } catch (err) {
        toast.error(err?.message || "Registration failed");
      }
    },
    [dispatch, formData, formIsValid, navigate]
  );

  const handleLoginClick = () => {
    navigate("/login");
  };

  return (
    <div
      className="registration-page"
      style={{ backgroundImage: `url(${bgBanner})` }}
    >
      <div className="registration-overlay" />
      <div className="registration-container">
        <div className="registration-card">
          <div className="registration-header">
            <h2>Join VGym</h2>
            <p>Create your account and start your fitness journey today</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className={`form-group ${touched.firstName && !validations.firstName ? "has-error" : ""}`}>
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  placeholder="Dhanish"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  onBlur={() => handleBlur("firstName")}
                  disabled={loading}
                  autoComplete="given-name"
                />
                {touched.firstName && !validations.firstName && (
                  <span className="error-text">First name must be at least 2 characters.</span>
                )}
              </div>

              <div className={`form-group ${touched.lastName && !validations.lastName ? "has-error" : ""}`}>
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  placeholder="Mohammed"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  onBlur={() => handleBlur("lastName")}
                  disabled={loading}
                  autoComplete="family-name"
                />
                {touched.lastName && !validations.lastName && (
                  <span className="error-text">Last name must be at least 2 characters.</span>
                )}
              </div>
            </div>

            <div className={`form-group ${touched.email && !validations.email ? "has-error" : ""}`}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="dhanishmohammed@example.com"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                disabled={loading}
                autoComplete="email"
              />
              {touched.email && !validations.email && (
                <span className="error-text">Please enter a valid email address.</span>
              )}
            </div>

            <div className={`form-group ${touched.phone && !validations.phone ? "has-error" : ""}`}>
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                placeholder="+91 9495661814"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                onBlur={() => handleBlur("phone")}
                disabled={loading}
                autoComplete="tel"
              />
              {touched.phone && !validations.phone && (
                <span className="error-text">Please enter a valid phone number.</span>
              )}
            </div>

            <div className="form-row">
              <div className={`form-group ${touched.password && !validations.password ? "has-error" : ""}`}>
                <label htmlFor="password">Password</label>
                <div className="password-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    onBlur={() => handleBlur("password")}
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <span
                    className="password-toggle-icon"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                {touched.password && !validations.password && (
                  <span className="error-text">Password must be at least 8 characters.</span>
                )}
              </div>

              <div className={`form-group ${touched.confirmPassword && !validations.confirmPassword ? "has-error" : ""}`}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="password-wrapper">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    onBlur={() => handleBlur("confirmPassword")}
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <span
                    className="password-toggle-icon"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                {touched.confirmPassword && !validations.confirmPassword && (
                  <span className="error-text">
                    {formData.confirmPassword.length === 0
                      ? "Please confirm your password."
                      : "Passwords do not match."}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="membershipType">Membership Type</label>
              <select
                id="membershipType"
                value={formData.membershipType}
                onChange={(e) => handleInputChange("membershipType", e.target.value)}
                disabled={loading}
              >
                <option value="basic">Basic Membership</option>
                <option value="premium">Premium Membership</option>
                <option value="vip">VIP Membership</option>
              </select>
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  disabled={loading}
                />
                <span className="checkmark"></span>
                I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
              </label>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="submit-btn" type="submit" disabled={!formIsValid || loading}>
              {loading ? <span className="spinner" /> : "Create Account"}
            </button>
          </form>

          <div className="registration-footer">
            <span>
              Already have an account?
              <button
                type="button"
                className="link-button"
                onClick={handleLoginClick}
                disabled={loading}
              >
                Sign In
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
