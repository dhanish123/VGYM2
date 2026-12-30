import React from "react";
import { FaCalendarAlt, FaCloudUploadAlt, FaClock, FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import "./AdvancedBookingModal.scss";
const AdvancedBookingModal = ({ onClose }) => {
    const containerVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
                duration: 0.5,
                ease: "easeOut",
                staggerChildren: 0.1
            }
        },
    };
    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.4 }
        },
    };
    const handleClose = () => {
        if (onClose) {
            onClose();
        }
    };
    const modalContent = (
        <div className="advanced-booking-overlay" onClick={handleClose}>
            <motion.div
                className="advanced-booking-container"
                onClick={(e) => e.stopPropagation()}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <button className="close-btn" onClick={handleClose}>×</button>
                <div className="modal-header">
                    <motion.h2 variants={itemVariants}>Advanced <span>Booking</span> System</motion.h2>
                    <motion.p variants={itemVariants} className="subtitle">Streamlined management for your fitness journey</motion.p>
                </div>
                <div className="modal-body">
                    <div className="features-showcase">
                        <motion.div className="showcase-item" variants={itemVariants}>
                            <div className="icon-wrapper glass-blue"><FaCalendarAlt /></div>
                            <div className="content">
                                <h3>Smart Scheduling</h3>
                                <p>Our real-time booking engine allows you to secure slots with top-tier trainers instantly. Sync your sessions directly with your personal calendar.</p>
                                <ul className="mini-list">
                                    <li><FaCheckCircle className="check" /> Real-time availability</li>
                                    <li><FaCheckCircle className="check" /> Instant confirmation</li>
                                    <li><FaCheckCircle className="check" /> Automated reminders</li>
                                </ul>
                            </div>
                        </motion.div>
                        <motion.div className="showcase-item" variants={itemVariants}>
                            <div className="icon-wrapper glass-gold"><FaCloudUploadAlt /></div>
                            <div className="content">
                                <h3>Digital Document Vault</h3>
                                <p>Securely upload and manage your health certifications, transformation photos, and medical clearance forms via our encrypted portal.</p>
                                <ul className="mini-list">
                                    <li><FaCheckCircle className="check" /> Drag & drop interface</li>
                                    <li><FaCheckCircle className="check" /> Progress photo tracking</li>
                                    <li><FaCheckCircle className="check" /> Encrypted storage</li>
                                </ul>
                            </div>
                        </motion.div>
                        <motion.div className="showcase-item" variants={itemVariants}>
                            <div className="icon-wrapper glass-green"><FaShieldAlt /></div>
                            <div className="content">
                                <h3>Privacy & Security</h3>
                                <p>Your data is protected by industry-standard encryption. We ensure that only you and your assigned trainers have access to your fitness records.</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="get-started-btn" onClick={handleClose}>Got it!</button>
                </div>
            </motion.div>
        </div>
    );
    return createPortal(modalContent, document.body);
};
export default AdvancedBookingModal;
