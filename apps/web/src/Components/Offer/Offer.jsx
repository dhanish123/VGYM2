import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import "./Offer.scss";
import Btn3 from "../Btn/Btn3";
import { FaGem, FaRocket, FaSwimmer, FaMobileAlt, FaCheckCircle } from "react-icons/fa";
import { MdSelfImprovement } from "react-icons/md";
import { GiWaterBottle } from "react-icons/gi";
import bgOffer from "../../images/ert.jpg";

// Animation configurations
const ANIMATIONS = {
    container: {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { duration: 0.8, staggerChildren: 0.2, delayChildren: 0.3 }
        }
    },
    text: {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1, y: 0,
            transition: { duration: 0.8, type: "spring", stiffness: 100 }
        }
    },
    card: {
        hidden: { opacity: 0, scale: 0.8, y: 30 },
        visible: {
            opacity: 1, scale: 1, y: 0,
            transition: { duration: 0.6, type: "spring", stiffness: 100 }
        }
    }
};

// Offer packages data
const OFFERS = [
    {
        badge: "MOST POPULAR",
        icon: <FaGem color="#0dcaf0" />,
        name: "Premium Membership",
        originalPrice: "$99",
        currentPrice: "$69",
        discount: "30% OFF",
        features: [
            "Unlimited Access 24/7",
            "All Group Classes Included",
            "Personal Training Sessions",
            "Nutrition Consultation",
            "Locker & Towel Service",
            "Guest Passes (2/month)"
        ],
        className: "premium"
    },
    {
        icon: <FaRocket color="#dc3545" />,
        name: "Starter Package",
        originalPrice: "$79",
        currentPrice: "$49",
        discount: "38% OFF",
        features: [
            "Gym Access (6 AM - 10 PM)",
            "Basic Group Classes",
            "Fitness Assessment",
            "Equipment Orientation",
            "Mobile App Access",
            "Free Parking"
        ],
        className: "starter"
    },
    {
        badge: "BEST VALUE",
        icon: <FaGem color="#6f42c1" />,
        name: "Family Package",
        originalPrice: "$199",
        currentPrice: "$129",
        discount: "35% OFF",
        features: [
            "Up to 4 Family Members",
            "All Premium Features",
            "Kids Fitness Classes",
            "Family Training Sessions",
            "Childcare Services",
            "Family Events Access"
        ],
        className: "family"
    }
];

// Helper: Calculate time remaining
const calculateTimeLeft = (endDate) => {
    const diffMs = endDate.getTime() - Date.now();
    if (diffMs <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

    return {
        days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diffMs % (1000 * 60)) / 1000)
    };
};

const Offer = () => {
    const offerEndDateRef = useRef(new Date(Date.now() + 15 * 24 * 60 * 60 * 1000));
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const updateTimer = () => setTimeLeft(calculateTimeLeft(offerEndDateRef.current));

        updateTimer(); // Run immediately
        const intervalId = setInterval(updateTimer, 1000); // Run every second
        return () => clearInterval(intervalId); // Clean up
    }, []);

    return (
        <div
            className="Omain bg-cover bg-fixed overlay-gradient"
            id="Offer"
            style={{ backgroundImage: `url(${bgOffer})` }}
        >
            <motion.div
                className="offer-container"
                variants={ANIMATIONS.container}
                initial="hidden"
                animate="visible"
            >
                {/* Header */}
                <motion.div className="offer-header" variants={ANIMATIONS.text}>
                    <h1 className="offer-title">
                        <span className="title-light">SUMMER</span>{" "}
                        <span className="title-accent hero__title-highlight in-view">SPECIAL</span>
                    </h1>
                    <p className="offer-subtitle">
                        Transform your fitness journey with our exclusive summer offers
                    </p>
                </motion.div>

                {/* Offer Cards */}
                <div className="offers-grid">
                    {OFFERS.map((offer, index) => (
                        <motion.div
                            key={index}
                            className={`offer-card ${offer.className}`}
                            variants={ANIMATIONS.card}
                        >
                            {offer.badge && <div className="offer-badge">{offer.badge}</div>}
                            <div className="offer-icon">{offer.icon}</div>
                            <h3 className="offer-name">{offer.name}</h3>
                            <div className="offer-price">
                                <span className="original-price">{offer.originalPrice}</span>
                                <span className="current-price">{offer.currentPrice}</span>
                                <span className="discount">{offer.discount}</span>
                            </div>
                            <ul className="offer-features">
                                {offer.features.map((feature, i) => (
                                    <li key={i}>
                                        <FaCheckCircle color="#20c997" /> {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="offer-validity">Valid until August 31st</div>
                        </motion.div>
                    ))}
                </div>

                {/* Additional Benefits */}
                <motion.div className="additional-benefits" variants={ANIMATIONS.text}>
                    <h3>Additional Summer Perks</h3>
                    <div className="benefits-grid">
                        <div className="benefit-item">
                            <div className="benefit-icon"><FaSwimmer color="#0d6efd" /></div>
                            <span>Pool Access</span>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon"><MdSelfImprovement color="#20c997" /></div>
                            <span>Yoga Classes</span>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon"><GiWaterBottle color="#fd7e14" /></div>
                            <span>Free Protein Shakes</span>
                        </div>
                        <div className="benefit-item">
                            <div className="benefit-icon"><FaMobileAlt color="#0d6efd" /></div>
                            <span>Fitness App Premium</span>
                        </div>
                    </div>
                </motion.div>

                {/* CTA Section */}
                <motion.div className="cta-section" variants={ANIMATIONS.text}>
                    <h3>Limited Time Offer!</h3>
                    <p>Join now and save up to 38% on your fitness journey</p>
                    <div className="cta-buttons">
                        <Btn3 style="primary" content="Take Quiz & Get Discounts" to="/quiz" />
                    </div>
                    <div className="countdown">
                        <span className="countdown-text">Offer ends in:</span>
                        <div className="countdown-timer">
                            {["days", "hours", "minutes", "seconds"].map((unit) => (
                                <div key={unit} className="timer-item">
                                    <span className="timer-number">
                                        {String(timeLeft[unit]).padStart(2, "0")}
                                    </span>
                                    <span className="timer-label">{unit.charAt(0).toUpperCase() + unit.slice(1)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default Offer;
