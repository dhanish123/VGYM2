import React, { memo } from "react";
import Banner from "../Banner/Banner";
import About from "../About/About";
import Formm from "../Form/Form";
import Offer from "../Offer/Offer";
import Navbarr from "../Navbar/Navbar";
import Fcorrosel from "../Fcorrosel/Fcorrosel";
import AdvancedFeatures from "../AdvancedFeatures/AdvancedFeatures";
import "./Home.scss";
import Footer from "../Footer/Footer";

const Home = memo(() => {
  return (
    <div className="dddd">
      <section className="navbar-section">
        <Navbarr />
      </section>

      <section className="banner-section">
        <Banner />
      </section>

      <section className="about-section section-padding">
        <div className="section-container-fluid">
          <About />
        </div>
      </section>

      <section className="features-section section-padding">
        <div className="section-container-fluid">
          <Fcorrosel />
        </div>
      </section>

      <section className="offer-section section-padding">
        <div className="section-container-fluid">
          <Offer />
        </div>
      </section>

      <section className="advanced-features-section section-padding">
        <div className="section-container-fluid">
          <AdvancedFeatures />
        </div>
      </section>

      <section className="form-section section-padding">
        <div className="section-container-fluid">
          <Formm />
        </div>
      </section>

      <section className="footer-section">
        <Footer />
      </section>
    </div>
  );
});

Home.displayName = 'Home';

export default Home;
