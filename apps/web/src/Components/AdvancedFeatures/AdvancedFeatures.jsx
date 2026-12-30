import React from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaSearch, FaCloudUploadAlt, FaArrowRight } from 'react-icons/fa';
import './AdvancedFeatures.scss';
import { useInViewOnce } from '../../hooks/useInView';
import bgAdvanced from '../../images/bg_advanced_booking.jpg';
import AdvancedBookingModal from './AdvancedBookingModal';
import Btn3 from '../Btn/Btn3';
import { useState } from 'react';

const AdvancedFeatures = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const features = [
    {
      id: 1,
      title: 'Personal Training Booking',
      description: 'Book personal training sessions with our certified coaches. View available slots and manage your appointments.',
      icon: <FaCalendarAlt />,
      link: '/booking-calendar',
      color: '#007bff'
    },
    {
      id: 3,
      title: 'File Upload System',
      description: 'Upload profile pictures, documents, and other files. Drag and drop interface with progress tracking.',
      icon: <FaCloudUploadAlt />,
      link: '/file-upload',
      color: '#ffc107'
    }
  ];

  const [titleRef, titleInView] = useInViewOnce({ threshold: 0.4 });

  return (
    <section
      className="advanced-features bg-cover bg-fixed overlay-gradient"
      id="advanced-features"
      style={{ backgroundImage: `url(${bgAdvanced})` }}
    >
      <div className="container">
        <div className="section-header">
          <h2 className="heading-xl hover-pulse">
            <span
              ref={titleRef}
              className={`heading-accent hero__title-highlight ${titleInView ? 'in-view' : ''}`}
            >
              Advanced
            </span>
            {" "}
            <span className="heading-light">Booking</span>
          </h2>
          <p>Discover our powerful tools designed to enhance your gym experience</p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div className="feature-icon" style={{ color: feature.color }}>
                {feature.icon}
              </div>
              <div className="feature-content">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <Link to={feature.link} className="feature-link">
                  Try Now <FaArrowRight />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="section-footer" style={{ marginTop: '40px', textAlign: 'center' }}>
          <Btn3
            content="Learn More"
            style="secondary"
            handle={() => setIsModalOpen(true)}
          />
        </div>
      </div>

      {isModalOpen && (
        <AdvancedBookingModal onClose={() => setIsModalOpen(false)} />
      )}
    </section>
  );
};

export default AdvancedFeatures;
