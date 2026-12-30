import React from "react";
import card1 from "../../images/1.svg";
import card2 from "../../images/2.svg";
import card3 from "../../images/3.svg";
import card4 from "../../images/4.svg";
import "./Fcorrosel.scss";
import bgEquipments from "../../images/bg_equipments.jpg";

const Fcorrosel = () => {
  const features = [
    {
      img: card1,
      title: "Weight Lifting",
      desc: "Build strength and power with expert-guided lifting techniques.",
    },
    {
      img: card2,
      title: "Cycling",
      desc: "Boost endurance with high-energy indoor and outdoor cycling.",
    },
    {
      img: card3,
      title: "Muscles",
      desc: "Targeted workouts designed to shape and tone major muscle groups.",
    },
    {
      img: card4,
      title: "Cardio",
      desc: "Increase stamina and burn calories with dynamic cardio sessions.",
    },

    {
      img: card1,
      title: "Functional Training",
      desc: "Improve daily movement and mobility with functional routines.",
    },
    {
      img: card2,
      title: "HIIT",
      desc: "Short, intense bursts for maximum results in minimal time.",
    },
    {
      img: card1,
      title: "Functional Training",
      desc: "Improve daily movement and mobility with functional routines.",
    },
    {
      img: card2,
      title: "HIIT",
      desc: "Short, intense bursts for maximum results in minimal time.",
    },
  ];
  return (
    <div
      className="fmain bg-cover bg-fixed overlay-gradient"
      id="feature"
      style={{ backgroundImage: `url(${bgEquipments})` }}
    >
      <div className="ftop">
        <h1 className="fhead heading-xl hover-pulse">
          <span className="heading-light">GYM</span>
          {" "}
          <span className="heading-accent hero__title-highlight in-view">EQUIPMENTS</span>
        </h1>
      </div>
      <div className="features-grid">
        {features.map((f) => (
          <div className="feature-card" key={f.title}>
            <div className="feature-media">
              <img src={f.img} alt={f.title} loading="lazy" decoding="async" />
            </div>
            <div className="feature-content">
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Fcorrosel;
