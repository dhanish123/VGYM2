import React, { useState, useEffect, memo, useCallback } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaShoppingCart, FaUserCircle, FaShieldAlt, FaHome, FaInfoCircle, FaLightbulb, FaTag, FaDumbbell, FaUsers, FaCalendarAlt, FaPhone } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser, selectCurrentUser, selectIsAuthenticated } from "../../store/slices/userSlice";
import { selectCartItemCount } from "../../store/slices/cartSlice";
import { toast } from "react-toastify";
import "./Navbar.scss";

const Navbarr = memo(() => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const cartItemCount = useSelector(selectCartItemCount);
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY;
    const newIsScrolled = scrollTop > 50;

    if (newIsScrolled !== isScrolled) {
      setIsScrolled(newIsScrolled);

      if (newIsScrolled) {
        document.body.classList.add('navbar-fixed');
      } else {
        document.body.classList.remove('navbar-fixed');
      }
    }
  }, [isScrolled]);

  useEffect(() => {

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.body.classList.remove('navbar-fixed');
    };
  }, [isScrolled]);

  useEffect(() => {
    if (pathname !== '/' && pathname !== '/home') {
      setActiveSection('');
      return;
    }

    const handleScrollSpy = () => {
      const sections = ['home', 'feature', 'Offer', 'About', 'Contact'];
      let currentSection = '';
      let maxVisibleArea = 0;

      sections.forEach(sectionId => {
        const element = document.getElementById(sectionId);
        if (element) {
          const rect = element.getBoundingClientRect();
          const offset = 100; 

          const visibleTop = Math.max(rect.top, offset);
          const visibleBottom = Math.min(rect.bottom, window.innerHeight - offset);
          const visibleArea = Math.max(0, visibleBottom - visibleTop);

          if (visibleArea > maxVisibleArea && rect.top <= offset) {
            maxVisibleArea = visibleArea;
            currentSection = sectionId.toLowerCase();
          }
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScrollSpy);
    handleScrollSpy(); 

    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== '/' && pathname !== '/home') {
      setActiveSection('');
    }
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest('.navbar')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const toggleNavbar = useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen]);

  const handleNavClick = useCallback(() => {
    setIsOpen(false);
    if (pathname !== '/' && pathname !== '/home') {
      setActiveSection('');
    }
  }, [pathname]);

  const handleHomeClick = useCallback(() => {
    window.scrollTo(0, 0);
    setIsOpen(false);
    setActiveSection('');
  }, []);

  const handleScrollLinkClick = useCallback((sectionId) => {
    setIsOpen(false);

    if (pathname !== '/' && pathname !== '/home') {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [pathname, navigate]);

  const handleLogout = useCallback(async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      toast.success("Logged out successfully!");
      navigate("/login", { replace: true });
      setIsOpen(false);
    } catch (error) {
      toast.error("Logout failed. Please try again.");
    }
  }, [dispatch, navigate]);

  const isNavItemActive = useCallback((itemType, itemId) => {
    let isActive = false;

    if (pathname !== '/' && pathname !== '/home') {
      isActive = itemType === 'route' && pathname === itemId;
    }

    else if (pathname === '/' || pathname === '/home') {

      if (activeSection) {
        isActive = itemType === 'section' && activeSection === itemId.toLowerCase();
      }

      else {
        isActive = itemType === 'route' && itemId === '/';
      }
    }

    return isActive;
  }, [pathname, activeSection]);

  return (
    <div className="nnn">
      <Navbar
        className={`navbargym ${isScrolled ? 'scrolled' : ''}`}
        variant="dark"
        expand="lg"
        fixed={isScrolled ? "top" : undefined}
      >
        <Container>
          <Navbar.Brand as={Link} to="/" className="navbar-brand">
            <div className="logo-text">
              <span className="logo-main">Gym</span>
              <span className="logo-dot">.</span>
            </div>
          </Navbar.Brand>

          <Navbar.Toggle
            onClick={toggleNavbar}
            aria-controls="responsive-navbar-nav"
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
            className="navbar-toggler"
          >
            <FaBars />
          </Navbar.Toggle>

          <Navbar.Collapse
            id="responsive-navbar-nav"
            className={isOpen ? "show" : ""}
            in={isOpen}
          >
            <Nav className="ml-auto navbar-nav">
              {/* Show menu items only if NOT admin, or not authenticated */}
              {currentUser?.role !== 'ADMIN' && (
                <>
                  <Link
                    to="/"
                    className={`a ${isNavItemActive('route', '/') ? 'active' : ''}`}
                    onClick={handleHomeClick}
                  >
                    <FaHome style={{ marginRight: 6 }} />
                    HOME
                  </Link>

                  <button
                    className={`a ${isNavItemActive('section', 'about') ? 'active' : ''}`}
                    onClick={() => handleScrollLinkClick('About')}
                  >
                    <FaInfoCircle style={{ marginRight: 6 }} />
                    ABOUT
                  </button>

                  <button
                    className={`a ${isNavItemActive('section', 'feature') ? 'active' : ''}`}
                    onClick={() => handleScrollLinkClick('feature')}
                  >
                    <FaLightbulb style={{ marginRight: 6 }} />
                    FEATURES
                  </button>

                  <button
                    className={`a ${isNavItemActive('section', 'offer') ? 'active' : ''}`}
                    onClick={() => handleScrollLinkClick('Offer')}
                  >
                    <FaTag style={{ marginRight: 6 }} />
                    OFFER
                  </button>

                  <Link
                    className={`a ${isNavItemActive('route', '/Services') ? 'active' : ''}`}
                    to="/Services"
                    onClick={handleNavClick}
                  >
                    <FaDumbbell style={{ marginRight: 6 }} />
                    SERVICES
                  </Link>

                  <Link
                    className={`a ${isNavItemActive('route', '/Coaches') ? 'active' : ''}`}
                    to="/Coaches"
                    onClick={handleNavClick}
                  >
                    <FaUsers style={{ marginRight: 6 }} />
                    COACHES
                  </Link>

                  <button
                    className={`a ${isNavItemActive('section', 'advanced-features') ? 'active' : ''}`}
                    onClick={() => handleScrollLinkClick('advanced-features')}
                  >
                    <FaCalendarAlt style={{ marginRight: 6 }} />
                    BOOKING
                  </button>

                  <button
                    className={`a ${isNavItemActive('section', 'contact') ? 'active' : ''}`}
                    onClick={() => handleScrollLinkClick('Contact')}
                  >
                    <FaPhone style={{ marginRight: 6 }} />
                    CONTACT
                  </button>

                  <Link
                    className={`a ${isNavItemActive('route', '/shopping-cart') ? 'active' : ''}`}
                    to="/shopping-cart"
                    onClick={handleNavClick}
                  >
                    <div className="cart-icon-container" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FaShoppingCart className="cart-icon" />
                      <span>CART</span>
                      {cartItemCount > 0 && (
                        <span className="cart-badge">{cartItemCount}</span>
                      )}
                    </div>
                  </Link>
                </>
              )}

              {isAuthenticated ? (
                <>
                  {currentUser?.role === 'ADMIN' && (
                    <Link
                      className={`a ${isNavItemActive('route', '/admin') ? 'active' : ''}`}
                      to="/admin"
                      onClick={handleNavClick}
                    >
                      <FaShieldAlt style={{ marginRight: 6 }} />
                      ADMIN
                    </Link>
                  )}
                  <Link
                    className={`a ${isNavItemActive('route', '/account') ? 'active' : ''}`}
                    to="/account"
                    onClick={handleNavClick}
                  >
                    <FaUserCircle style={{ marginRight: 6 }} />
                    ACCOUNT
                  </Link>
                </>
              ) : (
                <Link
                  className={`a ${isNavItemActive('route', '/login') ? 'active' : ''}`}
                  to="/login"
                  onClick={handleNavClick}
                >
                  LOGIN
                </Link>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </div>
  );
});

Navbarr.displayName = 'Navbarr';

export default Navbarr;
