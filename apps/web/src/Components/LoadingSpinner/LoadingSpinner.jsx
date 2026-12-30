import React, { memo } from 'react';
import './LoadingSpinner.scss';

const LoadingSpinner = memo(({
  size = 'medium',
  variant = 'primary',
  text = 'Preparing your experience...',
  fullScreen = false
}) => {
  const sizeClass = `spinner-${size}`;
  const variantClass = `spinner-${variant}`;
  const containerClass = fullScreen ? 'loading-fullscreen' : 'loading-container';

  return (
    <div className={containerClass}>
      <div className={`loading-spinner ${sizeClass} ${variantClass}`}>
        <div className="spinner-ring">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
        {text && <p className="loading-text">{text}</p>}
      </div>
    </div>
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';

export default LoadingSpinner;
