import React, { useState, useRef, useEffect } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaUser, FaRobot, FaDumbbell, FaClock, FaUsers, FaMapMarkerAlt, FaCreditCard, FaCalendar, FaChalkboardTeacher, FaFire, FaBullseye, FaHeart, FaShieldAlt, FaStar, FaInfoCircle, FaBuilding, FaPhone, FaEdit, FaClipboard, FaVideo, FaWrench, FaCrown, FaRocket, FaFileAlt, FaDollarSign, FaArrowLeft } from 'react-icons/fa';
import { aiApi } from '../../api/aiApi';
import './ChatbotEnhanced.scss';

const ChatbotEnhanced = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your VGym assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date(),
      quickReplies: [
        { text: "Membership Info", action: "membership" },
        { text: "Class Schedule", action: "classes" },
        { text: "Equipment", action: "equipment" },
        { text: "Trainers", action: "trainers" }
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const botResponses = {
    greeting: {
      text: "Welcome to VGym! I'm here to help you with everything fitness-related. What would you like to know?",
      quickReplies: [
        { text: "Membership Plans", action: "membership", icon: <FaCreditCard /> },
        { text: "Class Schedule", action: "classes", icon: <FaCalendar /> },
        { text: "Equipment & Facilities", action: "equipment", icon: <FaDumbbell /> },
        { text: "Personal Trainers", action: "trainers", icon: <FaChalkboardTeacher /> }
      ]
    },
    membership: {
      text: "We offer three flexible membership plans suited for all fitness levels. Choose the perfect plan for your journey:",
      richContent: {
        type: "cards",
        items: [
          {
            title: "Basic Plan",
            price: "$29/month",
            features: ["Access to all equipment", "Group classes", "Locker rooms", "Free WiFi"],
            icon: <FaDumbbell />
          },
          {
            title: "Premium Plan",
            price: "$49/month",
            features: ["Everything in Basic", "Personal training (2x/month)", "Nutrition consultation", "24/7 access"],
            icon: <FaFire />
          },
          {
            title: "Elite Plan",
            price: "$79/month",
            features: ["Everything in Premium", "Unlimited personal training", "Spa access", "Guest passes"],
            icon: <FaCrown />
          }
        ]
      },
      quickReplies: [
        { text: "Book a Tour", action: "tour", icon: <FaBuilding /> },
        { text: "Start Free Trial", action: "trial", icon: <FaRocket /> },
        { text: "Contact Sales", action: "contact_sales", icon: <FaPhone /> }
      ]
    },
    classes: {
      text: "Here's our current class schedule with expert trainers:",
      richContent: {
        type: "schedule",
        items: [
          { time: "6:00 AM", class: "Morning HIIT", trainer: "Sarah", capacity: "15/20" },
          { time: "7:30 AM", class: "Yoga Flow", trainer: "Mike", capacity: "12/15" },
          { time: "9:00 AM", class: "Strength Training", trainer: "Alex", capacity: "8/12" },
          { time: "5:30 PM", class: "Spinning", trainer: "Emma", capacity: "18/20" },
          { time: "7:00 PM", class: "Zumba", trainer: "Carlos", capacity: "22/25" }
        ]
      },
      quickReplies: [
        { text: "Book a Class", action: "book_class", icon: <FaEdit /> },
        { text: "View Full Schedule", action: "full_schedule", icon: <FaClipboard /> },
        { text: "Class Descriptions", action: "class_descriptions", icon: <FaInfoCircle /> }
      ]
    },
    equipment: {
      text: "Our state-of-the-art facility includes:",
      richContent: {
        type: "equipment",
        categories: [
          {
            name: "Cardio Zone",
            items: ["Treadmills", "Ellipticals", "Rowing Machines", "Bikes"],
            icon: <FaHeart />
          },
          {
            name: "Strength Training",
            items: ["Free Weights", "Smith Machines", "Cable Stations", "Power Racks"],
            icon: <FaDumbbell />
          },
          {
            name: "Functional Training",
            items: ["TRX", "Kettlebells", "Medicine Balls", "Resistance Bands"],
            icon: <FaBullseye />
          }
        ]
      },
      quickReplies: [
        { text: "Equipment Demo", action: "demo", icon: <FaVideo /> },
        { text: "Safety Guidelines", action: "safety", icon: <FaShieldAlt /> },
        { text: "Maintenance Schedule", action: "maintenance", icon: <FaWrench /> }
      ]
    },
    trainers: {
      text: "Meet our certified personal trainers:",
      richContent: {
        type: "trainers",
        items: [
          {
            name: "Sarah Johnson",
            specialty: "Weight Loss & HIIT",
            experience: "8 years",
            rating: "4.9/5",
            availability: "Mon-Fri, 6AM-2PM"
          },
          {
            name: "Mike Chen",
            specialty: "Strength & Conditioning",
            experience: "12 years",
            rating: "4.8/5",
            availability: "Mon-Sat, 4PM-10PM"
          },
          {
            name: "Emma Rodriguez",
            specialty: "Yoga & Flexibility",
            experience: "6 years",
            rating: "4.9/5",
            availability: "Tue-Sun, 7AM-1PM"
          }
        ]
      },
      quickReplies: [
        { text: "Book Session", action: "book_trainer", icon: <FaCalendar /> },
        { text: "Trainer Profiles", action: "profiles", icon: <FaUser /> },
        { text: "Pricing", action: "trainer_pricing", icon: <FaDollarSign /> }
      ]
    },
    tour: {
      text: "Great choice! I can help you schedule a tour. Our tours are available Monday-Friday 9AM-7PM and Saturday 10AM-4PM. What day works best for you?",
      quickReplies: [
        { text: "Today", action: "tour_today", icon: <FaCalendar /> },
        { text: "Tomorrow", action: "tour_tomorrow", icon: <FaCalendar /> },
        { text: "This Week", action: "tour_week", icon: <FaCalendar /> },
        { text: "Call to Schedule", action: "call_schedule", icon: <FaPhone /> }
      ]
    },
    trial: {
      text: "Excellent! You can start your free 7-day trial today. Just bring a valid ID and comfortable workout clothes. No commitment required!",
      quickReplies: [
        { text: "Start Now", action: "trial_now", icon: <FaRocket /> },
        { text: "What to Bring", action: "trial_info", icon: <FaClipboard /> },
        { text: "Trial Terms", action: "trial_terms", icon: <FaFileAlt /> }
      ]
    },
    default: {
      text: "I'm here to help! You can ask me about memberships, classes, equipment, trainers, or anything else gym-related. What would you like to know?",
      quickReplies: [
        { text: "Membership Info", action: "membership", icon: <FaCreditCard /> },
        { text: "Class Schedule", action: "classes", icon: <FaCalendar /> },
        { text: "Contact Staff", action: "contact", icon: <FaPhone /> }
      ]
    },
    contact_sales: {
      text: "Great! Our sales team is ready to help you find the perfect plan. 📞\n\nPhone: +1 (555) 123-4567\nEmail: sales@vgym.com\nAvailable: Mon-Fri 9AM-7PM",
      quickReplies: [
        { text: "Call Now", action: "call", icon: <FaPhone /> },
        { text: "Back to Menu", action: "greeting", icon: <FaArrowLeft /> }
      ]
    },
    book_class: {
      text: "Perfect! To book a class, please:\n\n1. Choose your preferred class\n2. Select time slot (must have available spots)\n3. Confirm your booking\n\nYou'll receive a confirmation email and SMS reminder 1 hour before class.",
      quickReplies: [
        { text: "Available Classes", action: "classes", icon: <FaCalendar /> },
        { text: "My Bookings", action: "my_bookings", icon: <FaClipboard /> },
        { text: "Back to Menu", action: "greeting", icon: <FaArrowLeft /> }
      ]
    },
    full_schedule: {
      text: "📅 FULL WEEKLY SCHEDULE\n\n🔴 MONDAY - FRIDAY\n6:00 AM - Morning HIIT (Sarah)\n7:30 AM - Yoga Flow (Mike)\n9:00 AM - Strength Training (Alex)\n12:00 PM - Lunch Break Cardio (Emma)\n5:30 PM - Spinning (Carlos)\n7:00 PM - Zumba (Diego)\n\n🟢 SATURDAY\n8:00 AM - Full Body Workout\n10:00 AM - Advanced Yoga\n2:00 PM - Swimming Classes\n\n⚪ SUNDAY\n9:00 AM - Relaxation Yoga\n11:00 AM - Pilates",
      quickReplies: [
        { text: "Book a Class", action: "book_class", icon: <FaEdit /> },
        { text: "Back to Menu", action: "greeting", icon: <FaArrowLeft /> }
      ]
    },
    class_descriptions: {
      text: "🏋️ CLASS DESCRIPTIONS\n\n💪 HIIT: High-intensity interval training for maximum calorie burn\n\n🧘 YOGA: Flexibility, balance, and mindfulness combined\n\n📈 STRENGTH: Build muscle with weights and resistance training\n\n🚴 SPINNING: Intense cardio on stationary bikes with great music\n\n💃 ZUMBA: Fun, dance-based fitness workout\n\n🏊 SWIMMING: Full-body low-impact aquatic exercise\n\n🧘‍♀️ PILATES: Core-strengthening and body conditioning",
      quickReplies: [
        { text: "Book a Class", action: "book_class", icon: <FaEdit /> },
        { text: "View Schedule", action: "full_schedule", icon: <FaClipboard /> },
        { text: "Back to Menu", action: "greeting", icon: <FaArrowLeft /> }
      ]
    },
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const getBotResponse = (userMessage, action = null) => {
    const message = userMessage.toLowerCase();

    if (action) {
      return botResponses[action] || botResponses.default;
    }

    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return botResponses.greeting;
    } else if (message.includes('membership') || message.includes('price') || message.includes('cost') || message.includes('fee')) {
      return botResponses.membership;
    } else if (message.includes('class') || message.includes('workout') || message.includes('training')) {
      return botResponses.classes;
    } else if (message.includes('equipment') || message.includes('machine') || message.includes('weights')) {
      return botResponses.equipment;
    } else if (message.includes('trainer') || message.includes('coach') || message.includes('personal')) {
      return botResponses.trainers;
    } else if (message.includes('tour') || message.includes('visit')) {
      return botResponses.tour;
    } else if (message.includes('trial') || message.includes('free')) {
      return botResponses.trial;
    } else {
      return botResponses.default;
    }
  };

  const handleSendMessage = async (message = null, action = null) => {
    const messageText = message || inputMessage;
    if (!messageText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
      timestamp: new Date()
    };

    const historyPayload = messages
      .filter(m => m.sender && m.text)
      .slice(-8)
      .map((m) => ({
        sender: m.sender === 'user' ? 'user' : 'bot',
        text: m.text || ''
      }));

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // For specific actions, fetch real data
      if (action === 'membership') {
        try {
          const trainers = await require('../../api/trainersApi').trainersApi.getAll();
          const response = {
            reply: `We offer flexible membership plans suited for all fitness levels. Our trainers (${trainers.length} certified professionals) are here to support your journey!`
          };
          const botMessage = {
            id: Date.now() + 1,
            text: response.reply,
            sender: 'bot',
            timestamp: new Date(),
            richContent: botResponses.membership.richContent,
            quickReplies: botResponses.membership.quickReplies
          };
          setMessages(prev => [...prev, botMessage]);
        } catch (err) {
          const botResponse = botResponses.membership;
          const botMessage = {
            id: Date.now() + 1,
            text: botResponse.text,
            sender: 'bot',
            timestamp: new Date(),
            richContent: botResponse.richContent,
            quickReplies: botResponse.quickReplies
          };
          setMessages(prev => [...prev, botMessage]);
        }
      } else if (action === 'classes') {
        try {
          const bookingsData = await require('../../api/bookingsApi').bookingsApi.getAll?.() || [];
          const response = {
            reply: `Check out our diverse class schedule with expert instructors. We have ${bookingsData.length || 5}+ daily sessions!`
          };
          const botMessage = {
            id: Date.now() + 1,
            text: response.reply,
            sender: 'bot',
            timestamp: new Date(),
            richContent: botResponses.classes.richContent,
            quickReplies: botResponses.classes.quickReplies
          };
          setMessages(prev => [...prev, botMessage]);
        } catch (err) {
          const botResponse = botResponses.classes;
          const botMessage = {
            id: Date.now() + 1,
            text: botResponse.text,
            sender: 'bot',
            timestamp: new Date(),
            richContent: botResponse.richContent,
            quickReplies: botResponse.quickReplies
          };
          setMessages(prev => [...prev, botMessage]);
        }
      } else {
        // Try AI API for general chat
        const aiRes = await aiApi.chat(messageText, historyPayload);
        const botMessage = {
          id: Date.now() + 1,
          text: aiRes?.reply || 'I understood your message. How else can I help?',
          sender: 'bot',
          timestamp: new Date(),
          quickReplies: [
            { text: "More Info", action: "default", icon: <FaInfoCircle /> },
            { text: "Back to Menu", action: "greeting", icon: <FaArrowLeft /> }
          ]
        };
        setMessages(prev => [...prev, botMessage]);
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      // Fallback to predefined responses
      const botResponse = getBotResponse(messageText, action);
      const botMessage = {
        id: Date.now() + 1,
        text: botResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        richContent: botResponse.richContent,
        quickReplies: botResponse.quickReplies
      };
      setMessages(prev => [...prev, botMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickReply = (quickReply) => {
    // If action is "greeting" (Back to Menu), show initial menu
    if (quickReply.action === 'greeting') {
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: quickReply.text,
        sender: 'user',
        timestamp: new Date()
      }]);
      
      // Add greeting response with menu
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          text: botResponses.greeting.text,
          sender: 'bot',
          timestamp: new Date(),
          quickReplies: botResponses.greeting.quickReplies
        }]);
      }, 300);
    } else {
      handleSendMessage(quickReply.text, quickReply.action);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderRichContent = (content) => {
    if (!content) return null;

    switch (content.type) {
      case 'cards':
        return (
          <div className="rich-content cards">
            {content.items.map((item, index) => (
              <div key={index} className="card">
                <div className="card-header">
                  <span className="card-icon">{item.icon}</span>
                  <h5>{item.title}</h5>
                  <div className="price">{item.price}</div>
                </div>
                <ul className="features">
                  {item.features.map((feature, idx) => (
                    <li key={idx}>{feature}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'schedule':
        return (
          <div className="rich-content schedule">
            <div className="schedule-header">
              <FaClock /> Today's Classes
            </div>
            {content.items.map((item, index) => (
              <div key={index} className="schedule-item">
                <div className="time">{item.time}</div>
                <div className="class-info">
                  <div className="class-name">{item.class}</div>
                  <div className="trainer">with {item.trainer}</div>
                </div>
                <div className="capacity">{item.capacity}</div>
              </div>
            ))}
          </div>
        );

      case 'equipment':
        return (
          <div className="rich-content equipment">
            {content.categories.map((category, index) => (
              <div key={index} className="equipment-category">
                <div className="category-header">
                  <span className="category-icon">{category.icon}</span>
                  <h6>{category.name}</h6>
                </div>
                <div className="equipment-list">
                  {category.items.map((item, idx) => (
                    <span key={idx} className="equipment-item">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 'trainers':
        return (
          <div className="rich-content trainers">
            {content.items.map((trainer, index) => (
              <div key={index} className="trainer-card">
                <div className="trainer-info">
                  <h6>{trainer.name}</h6>
                  <div className="specialty">{trainer.specialty}</div>
                  <div className="details">
                    <span>{trainer.experience} experience</span>
                    <span><FaStar color="#ffc107" /> {trainer.rating}</span>
                  </div>
                  <div className="availability">{trainer.availability}</div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="rich-content contact">
            {content.items.map((item, index) => (
              <div key={index} className="contact-item">
                <div className="contact-label">{item.label}</div>
                <div className="contact-value">{item.value}</div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="chatbot-enhanced-container">
      { }
      <button
        className={`chatbot-toggle ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle chat"
      >
        <FaComments />
      </button>

      { }
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-avatar">
              <FaDumbbell />
            </div>
            <div className="chatbot-info">
              <h4>VGym Assistant</h4>
              <span className="status">Online</span>
            </div>
            <button
              className="close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <FaTimes />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender === 'user' ? 'user' : 'bot'}`}
              >
                <div className="message-avatar">
                  {message.sender === 'user' ? <FaUser /> : <FaDumbbell />}
                </div>
                <div className="message-content">
                  <div className="message-text">{message.text}</div>

                  {message.richContent && (
                    <div className="rich-content-wrapper">
                      {renderRichContent(message.richContent)}
                    </div>
                  )}

                  {message.quickReplies && (
                    <div className="quick-replies">
                      {message.quickReplies.map((reply, index) => (
                        <button
                          key={index}
                          className="quick-reply-btn"
                          onClick={() => handleQuickReply(reply)}
                        >
                          <span className="reply-icon">{reply.icon}</span>
                          {reply.text}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="message-time">
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="message bot">
                <div className="message-avatar">
                  <FaDumbbell />
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                rows="1"
                className="message-input"
              />
              <button
                className="send-btn"
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim()}
                aria-label="Send message"
              >
                <FaPaperPlane />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotEnhanced;
