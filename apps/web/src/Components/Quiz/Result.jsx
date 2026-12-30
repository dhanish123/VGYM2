import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsFillArrowLeftCircleFill } from "react-icons/bs";
import { FaLink, FaClipboard, FaMobileAlt, FaFacebook, FaTwitter, FaGift, FaRedo, FaShareSquare, FaLightbulb, FaBullseye, FaClock, FaTrophy, FaThumbsUp, FaDumbbell, FaRobot } from "react-icons/fa";
import { GiPartyPopper } from "react-icons/gi";
import { motion } from "framer-motion";
import DataContext from "../Quiz/Context/dataContext";
import { aiApi } from "../../api/aiApi";
import "./Result.scss";

const Result = () => {
  const navigate = useNavigate();
  const {
    showResult,
    quizs,
    marks,
    startOver,
    getPercentage,
    getResultMessage,
    getDiscount
  } = useContext(DataContext);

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

  const percentage = getPercentage();
  const resultMessage = getResultMessage();
  const discount = getDiscount();
  const [aiPlan, setAiPlan] = useState(null);

  useEffect(() => {
    if (!showResult) return;
    let active = true;
    aiApi
      .getRecommendations({ score: percentage })
      .then((res) => {
        if (active) setAiPlan(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showResult, percentage]);

  const handleShareResult = async () => {
    const shareData = {
      title: 'My VGym Fitness Quiz Result',
      text: `I scored ${percentage}% on the VGym Fitness Quiz! ${resultMessage} I earned ${discount} - Join me at VGym!`,
      url: window.location.origin + '/quiz'
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);

      } catch (error) {

        fallbackShare();
      }
    } else {
      fallbackShare();
    }
  };

  const fallbackShare = () => {
    const shareText = `I scored ${percentage}% on the VGym Fitness Quiz! ${resultMessage} I earned ${discount} - Join me at VGym!`;
    const shareUrl = window.location.origin + '/quiz';

    const shareOptions = [
      {
        name: 'Copy Link',
        action: () => {
          navigator.clipboard.writeText(shareUrl).then(() => {
            alert('Link copied to clipboard!');
          }).catch(() => {

            const textArea = document.createElement('textarea');
            textArea.value = shareUrl;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            alert('Link copied to clipboard!');
          });
        }
      },
      {
        name: 'Copy Text',
        action: () => {
          navigator.clipboard.writeText(shareText).then(() => {
            alert('Result text copied to clipboard!');
          }).catch(() => {

            const textArea = document.createElement('textarea');
            textArea.value = shareText;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            alert('Result text copied to clipboard!');
          });
        }
      },
      {
        name: 'Share on WhatsApp',
        action: () => {
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
          window.open(whatsappUrl, '_blank');
        }
      },
      {
        name: 'Share on Facebook',
        action: () => {
          const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
          window.open(facebookUrl, '_blank');
        }
      },
      {
        name: 'Share on Twitter',
        action: () => {
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
          window.open(twitterUrl, '_blank');
        }
      }
    ];

    showShareOptions(shareOptions);
  };

  const showShareOptions = (options) => {
    const modal = document.createElement('div');
    modal.className = 'share-modal-overlay';
    modal.innerHTML = `
      <div class="share-modal">
        <div class="share-modal-header">
          <h3>Share Your Result</h3>
          <button class="close-modal">×</button>
        </div>
        <div class="share-modal-content">
          ${options.map(option => `
            <button class="share-option" data-action="${option.name}">
              <span class="share-option-icon">${getShareIcon(option.name)}</span>
              <span class="share-option-text">${option.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    modal.querySelector('.close-modal').addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });

    options.forEach(option => {
      const button = modal.querySelector(`[data-action="${option.name}"]`);
      if (button) {
        button.addEventListener('click', () => {
          option.action();
          document.body.removeChild(modal);
        });
      }
    });

    document.body.appendChild(modal);
  };

  const getShareIcon = (platform) => {
    const icons = {
      'Copy Link': '<FaLink />',
      'Copy Text': '<FaClipboard />',
      'Share on WhatsApp': '<FaMobileAlt />',
      'Share on Facebook': '<FaFacebook />',
      'Share on Twitter': '<FaTwitter />'
    };
    return icons[platform] || '<FaShareSquare />';
  };

  const getScoreColor = () => {
    if (percentage >= 90) return "#28a745";
    if (percentage >= 75) return "#17a2b8";
    if (percentage >= 60) return "#ffc107";
    return "#dc3545";
  };

  const getScoreEmoji = () => {
    if (percentage >= 90) return <FaTrophy />;
    if (percentage >= 75) return <GiPartyPopper />;
    if (percentage >= 60) return <FaThumbsUp />;
    return <FaDumbbell />;
  };

  return (
    <section
      className="quiz-result"
      style={{ display: `${showResult ? "block" : "none"}` }}
    >
      <div className="result-container">
        { }
        <motion.button
          className="back-button"
          onClick={() => {
            try {
              navigate('/');
            } catch (error) {

              window.history.back();
            }
          }}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <BsFillArrowLeftCircleFill />
          Back to Home
        </motion.button>

        <motion.div
          className="result-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          { }
          <motion.div className="score-display" variants={itemVariants}>
            <div className="score-emoji">{getScoreEmoji()}</div>
            <h1 className="result-title">{resultMessage}</h1>
            <div className="score-circle" style={{ borderColor: getScoreColor() }}>
              <div className="score-percentage">{percentage}%</div>
              <div className="score-details">
                {marks} / {quizs.length * 10} points
              </div>
            </div>
          </motion.div>

          { }
          <motion.div className="discount-offer" variants={itemVariants}>
            <div className="offer-card">
              <div className="offer-icon"><FaGift color="#ff6b6b" /></div>
              <h3>Your Exclusive Offer</h3>
              <div className="offer-text">{discount}</div>
              <p className="offer-note">Valid for 7 days • Show this screen at our gym</p>
            </div>
          </motion.div>

          { }
          <motion.div className="performance-breakdown" variants={itemVariants}>
            <h3>Performance Breakdown</h3>
            <div className="breakdown-grid">
              <div className="breakdown-item">
                <div className="breakdown-label">Questions Answered</div>
                <div className="breakdown-value">{quizs.length}</div>
              </div>
              <div className="breakdown-item">
                <div className="breakdown-label">Correct Answers</div>
                <div className="breakdown-value">{Math.round(marks / 10)}</div>
              </div>
              <div className="breakdown-item">
                <div className="breakdown-label">Accuracy</div>
                <div className="breakdown-value">{percentage}%</div>
              </div>
              <div className="breakdown-item">
                <div className="breakdown-label">Total Score</div>
                <div className="breakdown-value">{marks}</div>
              </div>
            </div>
          </motion.div>

          {aiPlan && (
            <motion.div className="performance-breakdown" variants={itemVariants}>
              <h3 className="d-flex align-items-center gap-2">
                <FaRobot color="#e63946" />
                <span>AI Personalized Fitness Plan</span>
              </h3>
              <p>{aiPlan.summary}</p>
              {aiPlan.workoutPlan?.length > 0 && (
                <ul>
                  {aiPlan.workoutPlan.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              )}
              {aiPlan.recommendedServices?.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {aiPlan.recommendedServices.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => navigate(`/details/${svc.id}`)}
                    >
                      {svc.title} (₹{svc.price})
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          { }
          <motion.div className="result-actions" variants={itemVariants}>
            <motion.button
              className="retry-btn"
              onClick={startOver}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="btn-icon"><FaRedo color="#0d6efd" /></span>
              <span>Try Again</span>
            </motion.button>

            <motion.button
              className="share-btn"
              onClick={() => handleShareResult()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="btn-icon"><FaShareSquare color="#198754" /></span>
              <span>Share Result</span>
            </motion.button>
          </motion.div>

          { }
          <motion.div className="result-info" variants={itemVariants}>
            <div className="info-item">
              <span className="info-icon"><FaLightbulb color="#ffc107" /></span>
              <span>Want to improve your score? Check out our fitness guides!</span>
            </div>
            <div className="info-item">
              <span className="info-icon"><FaBullseye color="#ff6b6b" /></span>
              <span>Perfect score gets you 50% off Premium Membership</span>
            </div>
            <div className="info-item">
              <span className="info-icon"><FaClock color="#0dcaf0" /></span>
              <span>Offer valid for 7 days from completion</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Result;
