import React, { useState, useRef, memo } from "react";
import "./Coaches.scss";
import Navbarr from "../Navbar/Navbar";
import { FaVolumeMute } from "react-icons/fa";
import bgBanner from "../../images/bg2.jpg";
import { testimonials } from "./coachesData";

const Coaches = memo(() => {
  const [selectedCoachIndex, setSelectedCoachIndex] = useState(null);
  const [playingAudio, setPlayingAudio] = useState(null);
  const audioRefs = useRef({}); //directly control HTML elements (focus input, play audio
                                //control <audio> tag so we tell it to .play() or .pause().

  const toggleCoach = (index) => {
    // if clicked coach is already open, close it & stop audio
    if (selectedCoachIndex === index) {
      handleStopAudio();
      setSelectedCoachIndex(null);
      return;
    }

    // Stop any currently playing audio
    if (playingAudio) {
      playingAudio.pause();
      playingAudio.currentTime = 0;
    }

    // Open new coach card
    setSelectedCoachIndex(index);

    // Play new audio
    const newAudio = audioRefs.current[index];
    if (newAudio) {
      newAudio.play().catch(() => { });
      setPlayingAudio(newAudio);
    }
  };

  //stops the music completely
  const handleStopAudio = () => {
    if (playingAudio) {
      playingAudio.pause();
      playingAudio.currentTime = 0;
      setPlayingAudio(null);
    }
  };

  return (
    <>
      <Navbarr />
      <div className="coaches" style={{ backgroundImage: `url(${bgBanner})` }}>
        <div className="coaches__container">
          <div className="coaches__outer">

            <div className="coaches__outer__heading">
              <h1 className="heading-xl">
                <span className="heading-accent hero__title-highlight">MEET OUR</span>{" "}
                <span className="heading-light">COACHES</span>
              </h1>
              <p>Meet our experienced fitness professionals</p>
            </div>

            <div className="coaches__outer__name">
              {testimonials.map((item, index) => (
                <div className="coaches__outer__name__all" key={`${item.id}-${index}`}>
                  <div className="coaches__outer__name__all__img">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="coaches__outer__name__all__text">
                    <h3>{item.name}</h3>
                    <p>{item.desc}</p>
                    <p>{item.date}</p>
                    <p>{item.fees}</p>

                    <button
                      onClick={() => toggleCoach(index)}
                      className="coach-btn show-details-btn"
                      style={{
                        marginTop: '10px',
                        padding: '8px 16px',
                        backgroundColor: '#ff4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        marginRight: '10px'
                      }}
                    >
                      {selectedCoachIndex === index ? 'Hide Details' : 'Show Details'}
                    </button>


                    {selectedCoachIndex === index && playingAudio && (
                      <button
                        onClick={(e) => {      //stopPropagation:computer thinks clicked the button AND the box.                                    
                          e.stopPropagation(); //With stopPropagation: computer knows ONLY clicked the button.
                          handleStopAudio();
                        }}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#333',
                          color: 'white',
                          border: 'none',
                          borderRadius: '5px',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        <FaVolumeMute /> Stop Audio
                      </button>
                    )}

                    {selectedCoachIndex === index && (
                      <div className="coaches__outer__name__all__text__details">
                        <p>Specialization: Wrestling</p>
                        <p>Experience: 10+ years</p>
                        <p>Certification: Pro Wrestling</p>
                      </div>
                    )}
                  </div>

                  <audio
                    ref={(el) => (audioRefs.current[index] = el)}
                    src={item.aud}
                    preload="metadata"
                  />
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </>
  );
});


export default Coaches;
