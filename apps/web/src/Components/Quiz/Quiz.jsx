import React, { useContext } from "react";
import { motion } from "framer-motion";
import { FaArrowRight, FaFlagCheckered, FaLightbulb } from "react-icons/fa";
import DataContext from "../Quiz/Context/dataContext";
import "./Quiz.scss";

const Quiz = () => {
  const {
    showQuiz,
    question,
    quizs,
    checkAnswer,
    correctAnswer,
    selectedAnswer,
    questionIndex,
    nextQuestion,
    showTheResult,
    showExplanation,
    getPercentage
  } = useContext(DataContext);

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, type: "spring", stiffness: 100 }
    }
  };

  const optionVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: { duration: 0.4, delay: i * 0.1 }
    })
  };

  const progressPercentage = ((questionIndex + 1) / quizs.length) * 100;

  return (
    <section
      className="quiz-section"
      style={{ display: `${showQuiz ? "block" : "none"}` }}
    >
      <div className="quiz-container">
        <motion.div
          className="quiz-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {}
          <div className="quiz-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <div className="progress-text">
              Question {questionIndex + 1} of {quizs.length}
            </div>
          </div>

          {}
          <div className="question-card">
            <h2 className="question-text">{question?.question}</h2>

            {}
            <div className="options-container">
              {question?.options?.map((option, index) => (
                <motion.button
                  key={index}
                  custom={index}
                  variants={optionVariants}
                  className={`quiz-option ${
                    selectedAnswer === option && correctAnswer === option ? "correct" : ""
                  } ${
                    selectedAnswer === option && correctAnswer !== option ? "incorrect" : ""
                  } ${
                    correctAnswer === option && selectedAnswer !== option ? "correct" : ""
                  }`}
                  onClick={(event) => checkAnswer(event, option)}
                  disabled={selectedAnswer !== ""}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">{option}</span>
                </motion.button>
              ))}
            </div>

            {}
            {showExplanation && (
              <motion.div
                className="explanation-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="explanation-header">
                  <span className="explanation-icon"><FaLightbulb /></span>
                  <span className="explanation-title">Explanation</span>
                </div>
                <p className="explanation-text">{question?.explanation}</p>
              </motion.div>
            )}

            {}
            <div className="quiz-navigation">
              {questionIndex + 1 !== quizs.length ? (
                <motion.button
                  className="next-btn"
                  onClick={nextQuestion}
                  disabled={!selectedAnswer}
                  whileHover={{ scale: selectedAnswer ? 1.05 : 1 }}
                  whileTap={{ scale: selectedAnswer ? 0.95 : 1 }}
                >
                  <span>Next Question</span>
                  <span className="btn-arrow"><FaArrowRight /></span>
                </motion.button>
              ) : (
                <motion.button
                  className="finish-btn"
                  onClick={showTheResult}
                  disabled={!selectedAnswer}
                  whileHover={{ scale: selectedAnswer ? 1.05 : 1 }}
                  whileTap={{ scale: selectedAnswer ? 0.95 : 1 }}
                >
                  <span>Finish Quiz</span>
                  <span className="btn-arrow"><FaFlagCheckered /></span>
                </motion.button>
              )}
            </div>
          </div>

          {}
          <div className="score-preview">
            <div className="score-info">
              <span className="score-label">Current Score:</span>
              <span className="score-value">{getPercentage()}%</span>
            </div>
            <div className="score-bar">
              <div 
                className="score-fill" 
                style={{ width: `${getPercentage()}%` }}
              ></div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Quiz;
