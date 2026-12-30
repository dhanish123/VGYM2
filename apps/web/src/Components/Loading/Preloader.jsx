import React from 'react';
import logo from '../../images/logo.png';
import './Preloader.scss';
const Preloader = ({ duration = 2000 }) => {
    const [isVisible, setIsVisible] = React.useState(true);
    const [isFadingOut, setIsFadingOut] = React.useState(false);
    React.useEffect(() => {
        const timer = setTimeout(() => {
            setIsFadingOut(true);
            const removeTimer = setTimeout(() => {
                setIsVisible(false);
            }, 2000);
            return () => clearTimeout(removeTimer);
        }, duration);
        return () => clearTimeout(timer);
    }, [duration]);
    if (!isVisible) return null;
    return (
        <div className={`preloader-overlay ${isFadingOut ? 'fade-out' : ''}`}>
            <div className="preloader-content">
                <div className="logo-wrapper">
                    <img src={logo} alt="VGym Logo" className="preloader-logo" />
                    <div className="pulse-circle"></div>
                </div>
                <div className="loading-progress-container">
                    <div className="loading-progress-bar"></div>
                </div>
                <div className="preloader-text">
                    <span className="char">LOADING...</span>
                </div>
            </div>
        </div>
    );
};
export default Preloader;
