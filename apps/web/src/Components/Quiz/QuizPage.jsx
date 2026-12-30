import React from "react";
import { useNavigate } from "react-router-dom";
import { BsFillArrowLeftCircleFill } from "react-icons/bs";
import { DataProvider } from "./Context/dataContext";
import Start from "./Start";
import Quiz from "./Quiz";
import Result from "./Result";
import Navbarr from "../Navbar/Navbar";
import "./QuizPage.scss";
import bgBanner from "../../images/bg2.jpg";

const QuizPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbarr />
      <div
        className="quiz-page"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        <div className="container">
          <div className="quiz-header">
            <button onClick={() => navigate('/')} className="back-button">
              <BsFillArrowLeftCircleFill />
              Back
            </button>
            <h1>Fitness Assessment Quiz</h1>
            <p>Answer a few questions to get personalized recommendations</p>
          </div>
          <DataProvider>
            <Start />
            <Quiz />
            <Result />
          </DataProvider>
        </div>
      </div>
    </>
  );
};

export default QuizPage;

