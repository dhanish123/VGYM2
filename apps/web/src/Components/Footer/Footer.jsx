import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FaLinkedinIn, FaTwitter, FaFacebookF, FaInstagram, FaTiktok, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa'
import logo from '../../images/logo.png'
import './Footer.scss'
import bgBanner from '../../images/bg2.jpg'

const Footer = () => {
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email) {
      toast.error('Please enter your email')
      return
    }
    toast.success('Subscribed!')
    setEmail('')
  }

  return (
    <footer
      className="footer bg-cover bg-fixed overlay-gradient"
    >
      <div className="footer-container">
        <div className="footer-col brand">
          <div className="brand-row">
            <img src={logo} alt="VGym" className="footer-logo" loading="lazy" decoding="async" width="120" height="40" />
          </div>
          <p className="footer-desc">
            Your trusted partner in fitness excellence. Delivering reliable,
            efficient, and cost‑effective solutions for your healthy lifestyle.
          </p>
          <div className="socials">
            <a href="https://www.linkedin.com/in/dhanish-mohammed-15165222a/" aria-label="LinkedIn"><FaLinkedinIn /></a>
            <a href="https://www.linkedin.com/in/dhanish-mohammed-15165222a/" aria-label="Twitter"><FaTwitter /></a>
            <a href="https://www.linkedin.com/in/dhanish-mohammed-15165222a/" aria-label="Facebook"><FaFacebookF /></a>
            <a href="https://www.linkedin.com/in/dhanish-mohammed-15165222a/" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://www.linkedin.com/in/dhanish-mohammed-15165222a/" aria-label="TikTok"><FaTiktok /></a>
          </div>
        </div>

        <div className="footer-col links">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/home">Home</Link></li>
            <li><a href="#About">Who We Are</a></li>
            <li><a href="#feature">What We Do</a></li>
            <li><Link to="/coaches">Coaches</Link></li>
            <li><Link to="/advanced-search">Why Choose Us</Link></li>
            <li><a href="#Contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-col contact">
          <h4>Contact Info</h4>
          <ul>
            <li><FaMapMarkerAlt /><span>Kerala, India</span></li>
            <li><FaPhoneAlt /><a href="tel:+966560966757">+91 9495661814</a></li>
            <li><FaEnvelope /><a href="mailto:info@vgym.sa">info@vgym.com</a></li>
          </ul>
        </div>

        <div className="footer-col subscribe">
          <h4>Subscribe</h4>
          <p className="muted">Subscribe to News Letter</p>
          <form className="subscribe-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} VGym. All rights reserved.</p>
        <div className="legal-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
