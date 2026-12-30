import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import { toast } from "react-toastify";
import "./Rating.scss";

const Rating = ({ initialRating, onChange }) => {
  const [rating, setRating] = useState(initialRating || 0);
  const [hoverRating, setHoverRating] = useState(0);

  const handleRatingChange = (newRating) => {
    setRating(newRating);
    if (onChange) {
      onChange(newRating);
    }

    toast.success(`Thank you for your ${newRating}-star rating!`);
  };

  const handleMouseEnter = (starValue) => {
    setHoverRating(starValue);
  };

  const handleMouseLeave = () => {
    setHoverRating(0);
  };

  const getStarClass = (starValue) => {
    const displayRating = hoverRating || rating;
    return starValue <= displayRating ? "active" : "";
  };

  return (
    <div className="rating-container">
      <div className="stars-wrapper">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => handleRatingChange(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            className={`star ${getStarClass(star)}`}
            title={`${star} star${star > 1 ? 's' : ''}`}
          >
            <FaStar />
          </span>
        ))}
      </div>
      {rating > 0 && (
        <div className="rating-text">
          <span className="rating-value">{rating}</span>
          <span className="rating-max">/5</span>
        </div>
      )}
    </div>
  );
};

export default Rating;
