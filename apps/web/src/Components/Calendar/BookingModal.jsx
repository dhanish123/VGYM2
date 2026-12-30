import React, { useState, useEffect } from 'react';
import { FaUser, FaClock, FaDumbbell, FaTimes, FaCreditCard, FaCalendarAlt, FaRunning, FaSpa, FaLeaf, FaRedo, FaStar } from 'react-icons/fa';
import { MdSelfImprovement } from 'react-icons/md';
import moment from 'moment';
import './BookingModal.scss';

const BookingModal = ({ isOpen, onClose, selectedSlot, trainers, onSubmit, loading }) => {
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [sessionType, setSessionType] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const sessionTypes = [
    { id: 'strength', name: 'Strength Training', icon: <FaDumbbell />, duration: 60, price: 75 },
    { id: 'cardio', name: 'Cardio & HIIT', icon: <FaRunning />, duration: 60, price: 65 },
    { id: 'yoga', name: 'Yoga & Flexibility', icon: <MdSelfImprovement />, duration: 60, price: 80 },
    { id: 'nutrition', name: 'Nutrition Consultation', icon: <FaLeaf />, duration: 45, price: 50 },
    { id: 'recovery', name: 'Recovery & Mobility', icon: <FaRedo />, duration: 60, price: 70 }
  ];

  useEffect(() => {
    if (isOpen && trainers.length > 0) {
      setSelectedTrainer(trainers[0].name);
    }
  }, [isOpen, trainers]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedTrainer || !sessionType) {
      alert('Please select a trainer and session type');
      return;
    }

    const selectedSession = sessionTypes.find(s => s.id === sessionType);
    const selectedTrainerData = trainers.find(t => t.name === selectedTrainer);

    const bookingData = {
      trainer: selectedTrainer,
      sessionType: selectedSession.name,
      sessionId: sessionType,
      startTime: selectedSlot.start,
      endTime: selectedSlot.end,
      duration: selectedSession.duration,
      price: selectedTrainerData.hourlyRate,
      notes,
      paymentMethod,
      cardDetails: paymentMethod === 'card' ? cardDetails : null
    };

    onSubmit(bookingData);
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\s/g, '');
    value = value.replace(/\D/g, '');
    value = value.replace(/(\d{4})/g, '$1 ').trim();
    setCardDetails({ ...cardDetails, number: value });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    setCardDetails({ ...cardDetails, expiry: value });
  };

  if (!isOpen) return null;

  const selectedSession = sessionTypes.find(s => s.id === sessionType);
  const selectedTrainerData = trainers.find(t => t.name === selectedTrainer);

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal">
        <div className="modal-header">
          <h3><FaCalendarAlt /> Book Training Session</h3>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-section">
            <h4><FaClock /> Session Details</h4>
            <div className="session-info">
              <p><strong>Date:</strong> {moment(selectedSlot.start).format('dddd, MMMM D, YYYY')}</p>
              <p><strong>Time:</strong> {moment(selectedSlot.start).format('h:mm A')} - {moment(selectedSlot.end).format('h:mm A')}</p>
              <p><strong>Duration:</strong> 60 minutes</p>
            </div>
          </div>

          <div className="form-section">
            <h4><FaUser /> Select Trainer</h4>
            <div className="trainer-selection">
              {trainers.map(trainer => (
                <div
                  key={trainer.id}
                  className={`trainer-option ${selectedTrainer === trainer.name ? 'selected' : ''}`}
                  onClick={() => setSelectedTrainer(trainer.name)}
                >
                  <div className="trainer-avatar">
                    <FaUser />
                  </div>
                  <div className="trainer-details">
                    <h5>{trainer.name}</h5>
                    <p>{trainer.specialty}</p>
                    <p><FaStar color="#ffc107" /> {trainer.rating}/5.0 • ${trainer.hourlyRate}/hour</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-section">
            <h4><FaDumbbell color="#dc3545" /> Session Type</h4>
            <div className="session-types">
              {sessionTypes.map(session => (
                <div
                  key={session.id}
                  className={`session-option ${sessionType === session.id ? 'selected' : ''}`}
                  onClick={() => setSessionType(session.id)}
                >
                  <div className="session-icon">{session.icon}</div>
                  <div className="session-details">
                    <h5>{session.name}</h5>
                    <p>{session.duration} minutes • ${session.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-section">
            <h4>Additional Notes</h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requirements or goals for this session..."
              rows="3"
            />
          </div>

          <div className="form-section">
            <h4><FaCreditCard /> Payment</h4>
            <div className="payment-methods">
              <label className="payment-option">
                <input
                  type="radio"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                Credit/Debit Card
              </label>
              <label className="payment-option">
                <input
                  type="radio"
                  value="paypal"
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                PayPal
              </label>
            </div>

            {paymentMethod === 'card' && (
              <div className="card-details">
                <div className="form-row">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      value={cardDetails.number}
                      onChange={handleCardNumberChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      value={cardDetails.expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input
                      type="text"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                      placeholder="123"
                      maxLength="4"
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input
                    type="text"
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>
            )}
          </div>

          {selectedTrainerData && selectedSession && (
            <div className="booking-summary">
              <h4>Booking Summary</h4>
              <div className="summary-item">
                <span>Trainer:</span>
                <span>{selectedTrainerData.name}</span>
              </div>
              <div className="summary-item">
                <span>Session:</span>
                <span>{selectedSession.name}</span>
              </div>
              <div className="summary-item">
                <span>Duration:</span>
                <span>{selectedSession.duration} minutes</span>
              </div>
              <div className="summary-item total">
                <span>Total:</span>
                <span>${selectedTrainerData.hourlyRate}</span>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
