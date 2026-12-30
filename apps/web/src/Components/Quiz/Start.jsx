import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { BsFillArrowLeftCircleFill } from "react-icons/bs";
import { FaBullseye, FaStopwatch, FaTrophy, FaRocket, FaCheckCircle } from "react-icons/fa";
import { motion } from "framer-motion";
import DataContext from "../Quiz/Context/dataContext";
import "./Start.scss";

const Start = () => {
  const navigate = useNavigate();
  const { startQuiz, showStart } = useContext(DataContext);

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, type: "spring", stiffness: 100 }
    }
  };

  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, delay: 0.4 }
    },
    hover: {
      scale: 1.05,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: 0.95
    }
  };

  return (
    <section
      className="quiz-start"
      style={{ display: `${showStart ? "block" : "none"}` }}
    >
      <div className="quiz-start-container">
        <motion.div
          className="quiz-start-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {}
          <motion.div className="quiz-header" variants={itemVariants}>
            <button onClick={() => navigate('/')} className="back-button">
              <BsFillArrowLeftCircleFill />
              Back
            </button>
            <h1 className="quiz-title">
              <span className="title-light">FITNESS</span>
              {" "}
              <span className="title-accent hero__title-highlight in-view">KNOWLEDGE</span>
              {" "}
              <span className="title-light">QUIZ</span>
            </h1>
            <p className="quiz-subtitle">
              Test your fitness knowledge and earn exclusive gym discounts!
            </p>
          </motion.div>

          {}
          <motion.div className="quiz-info" variants={itemVariants}>
            <div className="info-card">
              <div className="info-icon"><FaBullseye color="#ff6b6b" /></div>
              <h3>10 Questions</h3>
              <p>Test your fitness knowledge with our comprehensive quiz</p>
            </div>
            <div className="info-card">
              <div className="info-icon"><FaStopwatch color="#0dcaf0" /></div>
              <h3>5-10 Minutes</h3>
              <p>Quick and engaging questions about fitness and health</p>
            </div>
            <div className="info-card">
              <div className="info-icon"><FaTrophy color="#f0ad4e" /></div>
              <h3>Win Discounts</h3>
              <p>Score high and unlock exclusive gym membership offers</p>
            </div>
          </motion.div>

          {}
          <motion.div className="prize-tiers" variants={itemVariants}>
            <h3>Prize Tiers</h3>
            <div className="tiers-grid">
              <div className="tier-item">
                <div className="tier-score">90%+</div>
                <div className="tier-prize">50% OFF Premium</div>
              </div>
              <div className="tier-item">
                <div className="tier-score">75%+</div>
                <div className="tier-prize">30% OFF Any Plan</div>
              </div>
              <div className="tier-item">
                <div className="tier-score">60%+</div>
                <div className="tier-prize">15% OFF Starter</div>
              </div>
              <div className="tier-item">
                <div className="tier-score">Any Score</div>
                <div className="tier-prize">10% OFF First Month</div>
              </div>
            </div>
          </motion.div>

          {}
          <motion.div className="start-button-container" variants={buttonVariants}>
            <motion.button
              onClick={startQuiz}
              className="start-quiz-btn"
              whileHover="hover"
              whileTap="tap"
            >
              <span className="btn-icon"><FaRocket color="#dc3545" /></span>
              <span className="btn-text">Start Quiz Now</span>
            </motion.button>
            <p className="start-note">No registration required • Free to play</p>
          </motion.div>

          {}
          <motion.div className="quiz-features" variants={itemVariants}>
            <div className="feature-item">
              <span className="feature-icon"><FaCheckCircle color="#20c997" /></span>
              <span>Instant Results</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><FaCheckCircle color="#20c997" /></span>
              <span>Detailed Explanations</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><FaCheckCircle color="#20c997" /></span>
              <span>Mobile Friendly</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><FaCheckCircle color="#20c997" /></span>
              <span>No Time Limit</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Start;
