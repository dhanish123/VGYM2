
import React from "react";
import "./Offerbtn.scss";
import bg2 from "../../images/ert.jpg";
import Navbarr from "../Navbar/Navbar";

const Offerbtn = () => {
  const fadeInVariants = {
    hidden: { opacity: 0, x: -50 }, 
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.8, type: "spring", stiffness: 80 },
    }, 
  };

  return (
    <>
      <Navbarr />
      <div className="offer-page">
        <div className="container">
          <div className="offer-header">
            <h1>Special Offers</h1>
            <p>Exclusive deals and packages for our members</p>
          </div>

          <div className="offers-grid">
            {offers.map((offer) => (
              <div key={offer.id} className="offer-card">
                <div className="offer-image">
                  <img src={offer.image} alt={offer.title} />
                </div>
                <div className="offer-content">
                  <h3>{offer.title}</h3>
                  <p>{offer.description}</p>
                  <div className="offer-price">
                    <span className="original-price">${offer.originalPrice}</span>
                    <span className="discounted-price">${offer.discountedPrice}</span>
                  </div>
                  <button className="offer-btn">Get Offer</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Offerbtn;

