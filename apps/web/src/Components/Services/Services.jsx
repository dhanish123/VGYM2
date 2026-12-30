import React, { useEffect } from "react";
import { useState } from "react";
import "./Services.scss";
import { useNavigate } from "react-router-dom";
import { servicesApi } from "../../api/servicesApi";
import Navbarr from "../Navbar/Navbar";
import bgBanner from "../../images/bg2.jpg";

const Services = () => {
  const [datas, setDatas] = useState([]);  // Stores the list of services
  const [searchQuery, setSearchQuery] = useState("");  // Stores what we type
  const navigate = useNavigate();

  const getData = async () => {
    try {
      const items = await servicesApi.getAll();
      setDatas(items);
    } catch (err) {
      setDatas([]);
    }
  };

  useEffect(() => {  //Fetch Data when page loads
    getData();       // Calls API or Mock service

  }, []);
// Filter data based on search
  const filteredData = datas.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <>
      <Navbarr />
      <section
        className="services-page overlay-gradient bg-fixed bg-cover"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        <div className="container">
          <div className="services-header">
            <h2 className="heading-xl">
              <span className="heading-accent hero__title-highlight in-view">Our</span>{" "}
              <span className="heading-light">Services</span>
            </h2>
            <p className="services-subtitle">Explore our offerings tailored to your fitness journey</p>
            <div className="services-search">
              <input
                type="text"
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="services-grid">
            {filteredData.map((item) => (
              <div className="service-card" key={item.id}>
                <div className="service-image">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="service-content">
                  <h3 className="service-title">{item.title}</h3>
                  <button
                    type="button"
                    className="service-btn"
                    onClick={() => navigate(`/details/${item.id}`)}
                  >
                    View options
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Services;
