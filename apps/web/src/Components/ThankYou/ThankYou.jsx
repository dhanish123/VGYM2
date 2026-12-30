import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import Navbarr from '../Navbar/Navbar';
import './ThankYou.scss';

const ThankYou = () => {
    const navigate = useNavigate();

    return (
        <>
            <Navbarr />
            <div className="thank-you-page">
                <div className="thank-you-container">
                    <div className="thank-you-card">
                        <div className="icon-wrapper">
                            <FaCheckCircle className="success-icon" />
                        </div>
                        <h1>Thank You!</h1>
                        <h2>Order Placed Successfully</h2>
                        <p>
                            Your order has been confirmed and will be shipped soon.
                            <br />
                            Check your email for order details.
                        </p>
                        <button className="home-btn" onClick={() => navigate('/')}>
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ThankYou;
