import { createContext, useState, useEffect } from "react";

const DataContext = createContext({});

const gymQuizData = [
  {
    question: "What is the recommended amount of water to drink during a workout?",
    options: [
      "8-12 ounces every 15-20 minutes",
      "Only when you feel thirsty",
      "2 liters before starting",
      "No water needed during workout"
    ],
    answer: "8-12 ounces every 15-20 minutes",
    explanation: "Staying hydrated during exercise is crucial for performance and safety."
  },
  {
    question: "Which exercise is best for building chest strength?",
    options: [
      "Bicep curls",
      "Bench press",
      "Squats",
      "Running"
    ],
    answer: "Bench press",
    explanation: "Bench press is a compound exercise that primarily targets the chest muscles."
  },
  {
    question: "How many days per week should you strength train for optimal results?",
    options: [
      "1-2 days",
      "2-3 days",
      "3-4 days",
      "Every day"
    ],
    answer: "2-3 days",
    explanation: "2-3 days of strength training per week allows for proper recovery and muscle growth."
  },
  {
    question: "What is the purpose of a warm-up before exercise?",
    options: [
      "To waste time",
      "To increase heart rate and prepare muscles",
      "To cool down the body",
      "To skip the main workout"
    ],
    answer: "To increase heart rate and prepare muscles",
    explanation: "Warm-ups prepare your body for exercise and reduce injury risk."
  },
  {
    question: "Which macronutrient is most important for muscle building?",
    options: [
      "Carbohydrates",
      "Protein",
      "Fats",
      "Vitamins"
    ],
    answer: "Protein",
    explanation: "Protein provides the building blocks (amino acids) needed for muscle repair and growth."
  },
  {
    question: "What is the recommended rest time between sets for muscle building?",
    options: [
      "30 seconds",
      "1-2 minutes",
      "5 minutes",
      "No rest needed"
    ],
    answer: "1-2 minutes",
    explanation: "1-2 minutes allows for partial recovery while maintaining workout intensity."
  },
  {
    question: "Which exercise targets the back muscles?",
    options: [
      "Push-ups",
      "Pull-ups",
      "Squats",
      "Lunges"
    ],
    answer: "Pull-ups",
    explanation: "Pull-ups are a compound exercise that primarily targets the back muscles."
  },
  {
    question: "What is the best time to eat before a workout?",
    options: [
      "Immediately before",
      "2-3 hours before",
      "Right after",
      "Never eat before working out"
    ],
    answer: "2-3 hours before",
    explanation: "Eating 2-3 hours before provides energy without causing discomfort during exercise."
  },
  {
    question: "How many calories should you aim to burn per week for weight loss?",
    options: [
      "500 calories",
      "1000 calories",
      "2000-3500 calories",
      "5000 calories"
    ],
    answer: "2000-3500 calories",
    explanation: "A weekly calorie deficit of 2000-3500 calories leads to sustainable weight loss."
  },
  {
    question: "What is the primary benefit of compound exercises?",
    options: [
      "They're easier to perform",
      "They work multiple muscle groups at once",
      "They require no equipment",
      "They're faster to complete"
    ],
    answer: "They work multiple muscle groups at once",
    explanation: "Compound exercises are more efficient and functional for overall fitness."
  }
];

export const DataProvider = ({ children }) => {

  const [quizs, setQuizs] = useState(gymQuizData);
  const [question, setQuestion] = useState({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [marks, setMarks] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  const [showStart, setShowStart] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (quizs.length > questionIndex) {
      setQuestion(quizs[questionIndex]);
    }
  }, [quizs, questionIndex]);

  const startQuiz = () => {
    setShowStart(false);
    setShowQuiz(true);
    setQuestionIndex(0);
    setMarks(0);
    setSelectedAnswer("");
    setCorrectAnswer("");
    setShowExplanation(false);
  };

  const checkAnswer = (event, selected) => {
    if (!selectedAnswer) {
      setCorrectAnswer(question.answer);
      setSelectedAnswer(selected);
      setShowExplanation(true);

      if (selected === question.answer) {
        event.target.classList.add("correct");
        setMarks(marks + 10);
      } else {
        event.target.classList.add("incorrect");

        const options = document.querySelectorAll('.quiz-option');
        options.forEach(option => {
          if (option.textContent === question.answer) {
            option.classList.add("correct");
          }
        });
      }
    }
  };

  const nextQuestion = () => {
    setCorrectAnswer("");
    setSelectedAnswer("");
    setShowExplanation(false);

    const options = document.querySelectorAll('.quiz-option');
    options.forEach(option => {
      option.classList.remove("correct", "incorrect");
    });

    setQuestionIndex(questionIndex + 1);
  };

  const showTheResult = () => {
    setShowResult(true);
    setShowStart(false);
    setShowQuiz(false);
  };

  const startOver = () => {
    setShowStart(true);
    setShowResult(false);
    setShowQuiz(false);
    setCorrectAnswer("");
    setSelectedAnswer("");
    setQuestionIndex(0);
    setMarks(0);
    setShowExplanation(false);

    const options = document.querySelectorAll('.quiz-option');
    options.forEach(option => {
      option.classList.remove("correct", "incorrect");
    });
  };

  const getPercentage = () => {
    return Math.round((marks / (quizs.length * 10)) * 100);
  };

  const getResultMessage = () => {
    const percentage = getPercentage();
    if (percentage >= 90) return "Excellent! You're a fitness expert!";
    if (percentage >= 75) return "Great job! You have solid fitness knowledge!";
    if (percentage >= 60) return "Good work! Keep learning about fitness!";
    return "Keep studying! Fitness knowledge comes with practice!";
  };

  const getDiscount = () => {
    const percentage = getPercentage();
    if (percentage >= 90) return "50% OFF Premium Membership";
    if (percentage >= 75) return "30% OFF Any Membership";
    if (percentage >= 60) return "15% OFF Starter Package";
    return "10% OFF First Month";
  };

  return (
    <div id="quiz-app">
      <DataContext.Provider
        value={{
          startQuiz,
          showStart,
          showQuiz,
          question,
          quizs,
          checkAnswer,
          correctAnswer,
          selectedAnswer,
          questionIndex,
          nextQuestion,
          showTheResult,
          showResult,
          marks,
          startOver,
          showExplanation,
          getPercentage,
          getResultMessage,
          getDiscount
        }}
      >
        {children}
      </DataContext.Provider>
    </div>
  );
};

export default DataContext;
