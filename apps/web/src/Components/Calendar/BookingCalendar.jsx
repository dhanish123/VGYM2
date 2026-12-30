import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsFillArrowLeftCircleFill } from 'react-icons/bs';
import moment from 'moment';
import { FaUser, FaClock, FaDumbbell, FaCalendarAlt, FaMapMarkerAlt, FaPlus, FaArrowLeft, FaStar } from 'react-icons/fa';
import BookingModal from './BookingModal';
import { trainersApi } from '../../api/trainersApi';
import { bookingsApi } from '../../api/bookingsApi';
import { trackEvent } from '../../utils/analytics';
import './BookingCalendar.scss';

const BookingCalendar = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [banner, setBanner] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');

  const mockTrainers = [
    {
      id: 1,
      name: 'Sarah Johnson',
      specialty: 'Strength Training',
      experience: '5 years',
      rating: 4.8,
      hourlyRate: 75,
      availability: ['monday', 'wednesday', 'friday'],
      image: '/images/trainer1.jpg'
    },
    {
      id: 2,
      name: 'Mike Chen',
      specialty: 'Cardio & HIIT',
      experience: '3 years',
      rating: 4.6,
      hourlyRate: 65,
      availability: ['tuesday', 'thursday', 'saturday'],
      image: '/images/trainer2.jpg'
    },
    {
      id: 3,
      name: 'Emma Davis',
      specialty: 'Yoga & Flexibility',
      experience: '7 years',
      rating: 4.9,
      hourlyRate: 80,
      availability: ['monday', 'tuesday', 'thursday', 'friday'],
      image: '/images/trainer3.jpg'
    }
  ];

  const mockEvents = [
    {
      id: 1,
      title: 'Strength Training - Sarah',
      start: moment().add(1, 'day').hour(9).minute(0).toDate(),
      end: moment().add(1, 'day').hour(10).minute(0).toDate(),
      trainer: 'Sarah Johnson',
      type: 'strength',
      status: 'confirmed'
    },
    {
      id: 2,
      title: 'HIIT Session - Mike',
      start: moment().add(2, 'day').hour(14).minute(0).toDate(),
      end: moment().add(2, 'day').hour(15).minute(0).toDate(),
      trainer: 'Mike Chen',
      type: 'cardio',
      status: 'pending'
    }
  ];

  useEffect(() => {
    let active = true;
    Promise.all([trainersApi.getAll(), bookingsApi.getMy()])
      .then(([trainerList, bookingList]) => {
        if (!active) return;
        setTrainers(trainerList);
        setEvents(
          bookingList.map((b) => ({
            id: b.id,
            title: `${b.sessionType} - ${b.trainerName}`,
            start: new Date(b.startTime),
            end: new Date(b.endTime),
            trainer: b.trainerName,
            type: b.sessionType,
            status: b.status.toLowerCase(),
            notes: b.notes || '',
          }))
        );
      })
      .catch(() => {
        if (!active) return;
        setTrainers(mockTrainers);
        setEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNewBooking = () => {
    const start = moment().add(1, 'hour').startOf('hour').toDate();
    const end = moment(start).add(1, 'hour').toDate();
    setSelectedSlot({ start, end });
    setIsModalOpen(true);
  };

  const handleSelectSlot = (dayNumber) => {
    const now = new Date();
    const selectedDate = moment().add(dayNumber - 1, 'days').startOf('day').add(9, 'hours').toDate();

    if (selectedDate < now) {
      setBanner({ type: 'error', message: 'Cannot book sessions in the past.' });
      setTimeout(() => setBanner(null), 2500);
      return;
    }

    const start = moment(selectedDate).toDate();
    const end = moment(start).add(1, 'hour').toDate();
    setSelectedSlot({ start, end });
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  const handleBookingSubmit = async (bookingData) => {
    setLoading(true);
    try {
      const matchedTrainer = trainers.find(
        (t) => t.name === bookingData.trainer || t.id === bookingData.trainerId
      );
      if (!matchedTrainer) {
        throw new Error('Please select a valid trainer');
      }

      const created = await bookingsApi.create({
        trainerId: String(matchedTrainer.id),
        sessionType: bookingData.sessionType,
        startTime: new Date(selectedSlot.start).toISOString(),
        endTime: new Date(selectedSlot.end).toISOString(),
        notes: bookingData.notes,
      });

      const newEvent = {
        id: created.id,
        title: `${created.sessionType} - ${created.trainerName}`,
        start: new Date(created.startTime),
        end: new Date(created.endTime),
        trainer: created.trainerName,
        type: created.sessionType,
        status: created.status.toLowerCase(),
        notes: created.notes || '',
      };

      setEvents((prev) => [...prev, newEvent]);
      setIsModalOpen(false);
      setSelectedSlot(null);
      trackEvent('book_session', {
        trainer: created.trainerName,
        session_type: created.sessionType,
      });

      await sendBookingConfirmation(bookingData);
      setBanner({ type: 'success', message: 'Booking created and pending confirmation.' });
      setTimeout(() => setBanner(null), 2500);

    } catch (error) {
      setBanner({ type: 'error', message: error?.message || 'Booking failed. Please try again.' });
      setTimeout(() => setBanner(null), 2500);
    } finally {
      setLoading(false);
    }
  };

  const sendBookingConfirmation = async (bookingData) => {

  };

  const handleBackClick = () => {
    navigate('/');
  };

  const filteredEvents = useMemo(() => {
    if (typeFilter === 'all') return events;
    return events.filter(e => e.type === typeFilter);
  }, [events, typeFilter]);

  const sortedEvents = useMemo(() => {
    return [...filteredEvents].sort((a, b) => new Date(a.start) - new Date(b.start));
  }, [filteredEvents]);

  return (
    <div
      className="booking-calendar-page"
    >
      <div className="booking-calendar-container">
        <div className="calendar-header">
          <button onClick={handleBackClick} className="back-button">
            <FaArrowLeft />
            Back to Home
          </button>

          <div className="header-content">
            <h1>
              <FaCalendarAlt />
              Training Session Calendar
            </h1>
            <p>Schedule and manage your personal training sessions</p>
          </div>

          {banner && (
            <div className={`info-banner ${banner.type}`}>
              {banner.message}
            </div>
          )}

          <div className="filter-bar">
            <button
              className={`filter-chip ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >
              All Sessions
            </button>
            <button
              className={`filter-chip ${typeFilter === 'strength' ? 'active' : ''}`}
              onClick={() => setTypeFilter('strength')}
            >
              <FaDumbbell />
              Strength
            </button>
            <button
              className={`filter-chip ${typeFilter === 'cardio' ? 'active' : ''}`}
              onClick={() => setTypeFilter('cardio')}
            >
              <FaClock />
              Cardio
            </button>
            <button
              className={`filter-chip ${typeFilter === 'yoga' ? 'active' : ''}`}
              onClick={() => setTypeFilter('yoga')}
            >
              <FaUser />
              Yoga
            </button>
          </div>

          <div className="legend">
            <span className="legend-item">
              <span className="dot confirmed"></span>
              Confirmed
            </span>
            <span className="legend-item">
              <span className="dot pending"></span>
              Pending
            </span>
            <span className="legend-item">
              <span className="dot cancelled"></span>
              Cancelled
            </span>
          </div>
        </div>

        <div className="calendar-content">
          <div className="calendar-main">
            <div className="calendar-toolbar">
              <h3>Your Sessions</h3>
              <button onClick={handleNewBooking} className="new-booking-btn">
                <FaPlus />
                Schedule New Session
              </button>
            </div>

            <div className="calendar-view">
              <div className="calendar-placeholder">
                <div className="calendar-icon">
                  <FaCalendarAlt />
                </div>
                <h3>Interactive Calendar</h3>
                <p>Click on any date to schedule a new training session</p>
                <div className="calendar-grid">
                  {Array.from({ length: 35 }, (_, i) => (
                    <div
                      key={i}
                      className="calendar-day"
                      onClick={() => handleSelectSlot(i + 1)}
                    >
                      <span className="day-number">{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="calendar-sidebar">
            <div className="trainers-list">
              <h3>
                <FaUser />
                Available Trainers
              </h3>
              {trainers.map(trainer => (
                <div key={trainer.id} className="trainer-card">
                  <div className="trainer-info">
                    <h4>{trainer.name}</h4>
                    <p className="specialty">{trainer.specialty}</p>
                    <span className="experience">{trainer.experience || (trainer.experienceYears ? `${trainer.experienceYears} years` : '')} experience</span>
                    <span className="rating"><FaStar color="#ffc107" /> {trainer.rating}</span>
                  </div>
                  <div className="trainer-rate">
                    ${trainer.hourlyRate}/hr
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {isModalOpen && (
          <BookingModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            selectedSlot={selectedSlot}
            trainers={trainers}
            onSubmit={handleBookingSubmit}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default BookingCalendar;
