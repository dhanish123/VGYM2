import React from "react";
import { FaDumbbell, FaBullseye, FaFire, FaBicycle, FaRunning, FaStar, FaChartBar, FaAppleAlt, FaUserMd, FaTrophy, FaClock, FaShower, FaMobileAlt, FaHeadphones, FaCar, FaUsers } from "react-icons/fa";
import { GiBoxingGlove } from "react-icons/gi";
import { MdSpa } from "react-icons/md";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import "./Readmore.scss";

const Readmore = ({ onClose }) => {
  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        type: "spring",
        stiffness: 50,
        staggerChildren: 0.2
      }
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, type: "spring", stiffness: 100 }
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, type: "spring", stiffness: 100 }
    },
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  const overlay = (
    <div className="readmore-overlay" onClick={handleClose}>
      <div className="readmore-container" onClick={(e) => e.stopPropagation()}>
        {}
        <button className="close-button" onClick={handleClose}>
          <span className="close-icon">×</span>
        </button>

        <motion.div
          className="readmore-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {}
          <motion.div className="readmore-header" variants={itemVariants}>
            <h1>Discover Our <span>Premium</span> Fitness Programs</h1>
            <p className="header-subtitle">
              Transform your life with our comprehensive fitness solutions designed for every level
            </p>
          </motion.div>

          {}
          <div className="readmore-grid">
            {}
            <motion.div className="content-section" variants={itemVariants}>
              <div className="section-header">
                <div className="section-icon"><FaDumbbell color="white" /></div>
                <h2>About Our Facility</h2>
              </div>
              <p>
                Our state-of-the-art fitness facility spans over 15,000 square feet, featuring
                the latest equipment from leading manufacturers. We provide a comprehensive
                fitness experience with dedicated zones for strength training, cardio, functional
                fitness, and group classes. Our facility is designed to accommodate fitness
                enthusiasts of all levels, from beginners to advanced athletes.
              </p>
            </motion.div>

            {}
            <motion.div className="content-section" variants={itemVariants}>
              <div className="section-header">
                <div className="section-icon"><FaDumbbell color="white" /></div>
                <h2>Personal Training Programs</h2>
              </div>
              <div className="program-cards">
                <motion.div className="program-card" variants={cardVariants}>
                  <h3>Beginner Program</h3>
                  <p>Perfect for those new to fitness with guided workouts and nutrition basics</p>
                  <span className="duration">8-12 weeks</span>
                </motion.div>
                <motion.div className="program-card" variants={cardVariants}>
                  <h3>Advanced Program</h3>
                  <p>Intensive training for experienced athletes with advanced techniques</p>
                  <span className="duration">12-16 weeks</span>
                </motion.div>
                <motion.div className="program-card" variants={cardVariants}>
                  <h3>Weight Loss Program</h3>
                  <p>Specialized program combining cardio, strength, and nutrition guidance</p>
                  <span className="duration">16-20 weeks</span>
                </motion.div>
              </div>
            </motion.div>

            {}
            <motion.div className="content-section" variants={itemVariants}>
              <div className="section-header">
                <div className="section-icon"><FaBullseye color="#ff6b6b" /></div>
                <h2>Group Fitness Classes</h2>
              </div>
              <div className="classes-grid">
                <div className="class-item">
                  <span className="class-icon"><FaFire color="#ff6b6b" /></span>
                  <span className="class-name">HIIT Training</span>
                </div>
                <div className="class-item">
                  <span className="class-icon"><MdSpa color="#6f42c1" /></span>
                  <span className="class-name">Yoga & Pilates</span>
                </div>
                <div className="class-item">
                  <span className="class-icon"><FaBicycle color="#17a2b8" /></span>
                  <span className="class-name">Spinning</span>
                </div>
                <div className="class-item">
                  <span className="class-icon"><GiBoxingGlove color="#fd7e14" /></span>
                  <span className="class-name">Boxing & Kickboxing</span>
                </div>
                <div className="class-item">
                  <span className="class-icon"><FaStar color="#f0ad4e" /></span>
                  <span className="class-name">Zumba & Dance</span>
                </div>
                <div className="class-item">
                  <span className="class-icon"><FaRunning color="#28a745" /></span>
                  <span className="class-name">Running Club</span>
                </div>
              </div>
            </motion.div>

            {}
            <motion.div className="content-section" variants={itemVariants}>
              <div className="section-header">
                <div className="section-icon"><FaStar color="#f0ad4e" /></div>
                <h2>Specialized Services</h2>
              </div>
              <div className="services-list">
                <div className="service-item">
                  <div className="service-icon"><FaChartBar color="#0d6efd" /></div>
                  <div className="service-content">
                    <h4>Body Composition Analysis</h4>
                    <p>Advanced body scanning technology to track your progress</p>
                  </div>
                </div>
                <div className="service-item">
                  <div className="service-icon"><FaAppleAlt color="#28a745" /></div>
                  <div className="service-content">
                    <h4>Nutrition Coaching</h4>
                    <p>Personalized meal plans and dietary guidance</p>
                  </div>
                </div>
                <div className="service-item">
                  <div className="service-icon"><FaUserMd color="#6c757d" /></div>
                  <div className="service-content">
                    <h4>Health Assessments</h4>
                    <p>Comprehensive health screenings and fitness evaluations</p>
                  </div>
                </div>
                <div className="service-item">
                  <div className="service-icon"><FaBullseye color="#ff6b6b" /></div>
                  <div className="service-content">
                    <h4>Goal Setting & Tracking</h4>
                    <p>Personalized goal setting with progress monitoring</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {}
            <motion.div className="content-section" variants={itemVariants}>
              <div className="section-header">
                <div className="section-icon"><FaTrophy color="#f0ad4e" /></div>
                <h2>Membership Benefits</h2>
              </div>
              <div className="benefits-grid">
                <div className="benefit-item">
                  <div className="benefit-icon"><FaClock color="#0dcaf0" /></div>
                  <h4>24/7 Access</h4>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon"><FaShower color="#20c997" /></div>
                  <h4>Locker Rooms</h4>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon"><FaMobileAlt color="#0d6efd" /></div>
                  <h4>Mobile App</h4>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon"><FaHeadphones color="#6f42c1" /></div>
                  <h4>Free WiFi</h4>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon"><FaCar color="#6c757d" /></div>
                  <h4>Free Parking</h4>
                </div>
                <div className="benefit-item">
                  <div className="benefit-icon"><FaUsers color="#198754" /></div>
                  <h4>Community Events</h4>
                </div>
              </div>
            </motion.div>
          </div>

          {}
          <motion.div className="cta-section" variants={itemVariants}>
            <h3>Ready to Start Your Fitness Journey?</h3>
            <p>Join thousands of members who have transformed their lives with us</p>
            <div className="cta-buttons">
              <button className="cta-btn primary">Start Free Trial</button>
              <button className="cta-btn secondary">View Pricing</button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
};

export default Readmore;

