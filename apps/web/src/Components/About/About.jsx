import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import "./About.scss";
import Readmore from "../Readmore/Readmore";
import { FaDumbbell, FaRunning, FaTrophy, FaBolt, FaShieldAlt } from "react-icons/fa";
import Btn3 from "../Btn/Btn3";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { useInViewOnce } from "../../hooks/useInView";
import about from "../../images/gabout2.jpg";

import bgBanner from "../../images/bg_home_banner.jpg";

const About = () => {
  const ref = useRef();
  const [openAbout, setOpenAbout] = useState(false);
  const [titleRef, titleInView] = useInViewOnce({ threshold: 0.4 });

  const handleOpenAbout = () => {
    setOpenAbout(true);
    document.body.style.overflow = "hidden";
  };

  const handleCloseAbout = () => {
    setOpenAbout(false);
    document.body.style.overflow = "auto";
  };

  useEffect(() => {
    const checkIfClickedOutside = (e) => {
      if (openAbout && ref.current && !ref.current.contains(e.target)) {
        handleCloseAbout();
      }
    };
    document.addEventListener("mousedown", checkIfClickedOutside);
    return () => {
      document.removeEventListener("mousedown", checkIfClickedOutside);
    };
  }, [openAbout]);

  return (
    <>
      <div
        className="main bg-cover bg-fixed overlay-gradient"
        id="About"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        {}
        <div className="about-left">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, type: "spring", stiffness: 100 }}
            className="about-image-container"
          >
            <img src={about} alt="About Our Gym" className="about-image" loading="lazy" decoding="async" />

            {}
            <div className="stats-overlay">
              <div className="stat-card">
                <div className="stat-icon"><FaDumbbell color="#ffc107" /></div>
                <div className="stat-text">5+ Years</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon"><FaRunning color="#17a2b8" /></div>
                <div className="stat-text">2K+ Members</div>
              </div>
            </div>

            {}
            <div className="feature-cards">
              <div className="feature-card">
                <div className="feature-icon"><FaDumbbell color="#dc3545" /></div>
                <div className="feature-text">5+ Years Experience</div>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><FaRunning color="#17a2b8" /></div>
                <div className="feature-text">2K+ Members</div>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><FaTrophy color="#f0ad4e" /></div>
                <div className="feature-text">50+ Classes Weekly</div>
              </div>
            </div>
          </motion.div>
        </div>

        {}
        <div className="about-right">
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, type: "spring", stiffness: 100 }}
            className="about-content"
          >
            <h1 className="ahead heading-xl hover-pulse">
              <span ref={titleRef} className={`heading-accent hero__title-highlight ${titleInView ? 'in-view' : ''}`}>ABOUT</span>
              {" "}
              <span className="heading-light">OUR GYM</span>
            </h1>

            <h2 className="sub-heading">Your Ultimate Destination for Fitness Excellence</h2>

            <div className="about-description">
              <p>
                Our gym is a premier fitness facility dedicated to helping you achieve
                your health and fitness goals. We offer state-of-the-art equipment,
                expert trainers, and a supportive community environment.
              </p>
              <p>
                With over 5+ years of experience in the fitness industry, we have helped
                thousands of members transform their lives. Our facility spans across
                multiple locations, providing convenient access to world-class fitness
                equipment and training programs.
              </p>
              <p>
                We are committed to innovation in fitness, sustainable health practices,
                and excellence in training, making us your trusted partner for all
                fitness needs - from strength training to cardio, yoga, and personal training.
              </p>
            </div>

            {}
            <div className="right-feature-cards">
              <div className="right-feature-card">
                <div className="right-feature-icon"><FaDumbbell color="#dc3545" /></div>
                <div className="right-feature-content">
                  <h3>Expert Training</h3>
                  <p>Certified personal trainers with years of experience in fitness and nutrition.</p>
                </div>
              </div>
              <div className="right-feature-card">
                <div className="right-feature-icon"><FaBolt color="#ffc107" /></div>
                <div className="right-feature-content">
                  <h3>Modern Equipment</h3>
                  <p>Latest fitness equipment and technology for effective workouts.</p>
                </div>
              </div>
              <div className="right-feature-card">
                <div className="right-feature-icon"><FaShieldAlt color="#28a745" /></div>
                <div className="right-feature-content">
                  <h3>Safe Environment</h3>
                  <p>Clean, sanitized facilities with safety protocols and 24/7 security.</p>
                </div>
              </div>
            </div>

            <Btn3
              handle={handleOpenAbout}
              style="secondary"
              content="Learn More"
            />
          </motion.div>
        </div>
      </div>
      {openAbout && (
        <div ref={ref}>
          <Readmore onClose={handleCloseAbout} />
        </div>
      )}
    </>
  );
};

export default About;
