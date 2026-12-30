import React, { useState } from "react";
import { toast } from "react-toastify";
import "./Form.scss";
import Btn3 from "../Btn/Btn3";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock } from "react-icons/fa";
import { useInViewOnce } from "../../hooks/useInView";
import bgContact from "../../images/bg_contact.jpg";

const Form = () => {
  const [values, setValues] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!values.name.trim()) newErrors.name = "Please fill your name";
    if (!/^[0-9\-+()\s]{7,}$/.test(values.phone.trim())) newErrors.phone = "Please fill a valid phone";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) newErrors.email = "Please fill a valid email";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setValues({ name: "", phone: "", email: "", message: "" });
    toast.success("Message sent successfully!");
  };
  return (
    <div
      className="outerform bg-cover bg-fixed overlay-gradient"
      id="Contact"
      style={{ backgroundImage: `url(${bgContact})` }}
    >
      <div className="form two-column">
        <h1 className="formhead ahead heading-xl hover-pulse">
          <span className={`heading-accent hero__title-highlight in-view`}>GET IN</span> <span className="heading-light">TOUCH</span>
        </h1>
        <p className="form-subtitle">Ready to start your fitness journey? Contact us today for a personalized solution.</p>

        <div className="contact-grid">
          <div className="contact-left contact-card">
            <form className="contactform" onSubmit={onSubmit} noValidate>
              <input
                className="cf1"
                type="text"
                placeholder="Enter your full name"
                name="name"
                value={values.name}
                onChange={onChange}
              />
              {errors.name && <div className="field-error">{errors.name}</div>}
              <input
                className="cf1"
                type="text"
                placeholder="Enter your Phone#"
                name="phone"
                value={values.phone}
                onChange={onChange}
              />
              {errors.phone && <div className="field-error">{errors.phone}</div>}
              <input
                className="cf1"
                type="email"
                placeholder="Enter your email address"
                name="email"
                value={values.email}
                onChange={onChange}
              />
              {errors.email && <div className="field-error">{errors.email}</div>}
              <textarea
                className="cf2"
                rows="6"
                placeholder="Tell us about your goals..."
                name="message"
                value={values.message}
                onChange={onChange}
              ></textarea>
              <Btn3 type="submit" style="primary" content="Send Message" />
            </form>
          </div>

          <div className="contact-right contact-card">
            <h3 className="info-title">Contact Information</h3>
            <div className="info-item">
              <span className="info-icon"><FaMapMarkerAlt /></span>
              <div>
                <div className="info-label">Address</div>
                <div className="info-text">Vgym<br />Kerala, India</div>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon"><FaPhoneAlt /></span>
              <div>
                <div className="info-label">Phone</div>
                <div className="info-text">+91 9495661814<br />+91 9495661814</div>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon"><FaEnvelope /></span>
              <div>
                <div className="info-label">Email</div>
                <div className="info-text">info@Vgym.com</div>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon"><FaClock /></span>
              <div>
                <div className="info-label">Working Hours</div>
                <div className="info-text">Tue - Thu: 4:00 AM - 12:00 PM<br />Fri - Sun: 6:00 PM - 12:00 AM<br />Mon: Closed</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form;
