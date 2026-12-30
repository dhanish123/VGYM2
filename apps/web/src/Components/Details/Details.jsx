import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";
import { FaShoppingCart } from "react-icons/fa";
import { BsFillArrowLeftCircleFill } from "react-icons/bs";
import ShoppingCart from "../ShoppingCart/ShoppingCart";
import { toast } from "react-toastify";
import Rating from "../Rating/Rating";
import CommentBox from "../CommentBox/CommentBox";
import "./Details.scss";
import { servicesApi } from "../../api/servicesApi";
import Navbarr from "../Navbar/Navbar";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../store/slices/cartSlice";

import Preloader from "../Loading/Preloader";

const Details = () => {
  const [data, setDatas] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartsVisibilty, setCartVisible] = useState(false);
  const [reviews, setReviews] = useState()

  const [userRating, setUserRating] = useState(0);

  const { id } = useParams()     // Get ID from URL (eg:"5")
  const navigate = useNavigate();//navigate = go to different page in app , useNavigate = React hook gives fn to this navigtn inside comp
  const dispatch = useDispatch();//tool React gives that send-command fn
  const cartItems = useSelector((state) => state.cart.items)

  const handleRatingChange = (newRating) => {
    setUserRating(newRating);
  };

  const addProductToCart = (product) => {
    const existingProduct = cartItems.find((item) => item.id === product.id);

    if (existingProduct) {
      toast.error("Item is already in cart", {
        position: "top-right",
      });
    } else {
      dispatch(addToCart(product)); //dispatch = send command to change data
      toast.success("Item added to cart successfully!", {
        position: "top-right",
      });
    }
  };

  const getData = async () => {
    setLoading(true);
    setError(null);

    try {
      const service = await servicesApi.getById(id);
      setDatas(service || {});

      if (!service) {
        setError('Service not found');
      }
    } catch (err) {
      setError('Failed to load service details');
      setDatas({});
    }

    setLoading(false);
  };
  useEffect(() => {  //Fetch specific service data
    getData();       // Calls API to get Service #5
  }, []);

  // Helper to keep JSX clean
  const renderContent = () => {
    if (loading) return <Preloader />;
    if (error) return <div className="error">{error}</div>;
    if (!data || Object.keys(data).length === 0) return <div className="not-found">Service not found</div>;
    // !data - Is data null/undefined?
    // Object.keys(data).length === 0 - Is data an empty object {}?

    const isItemInCart = cartItems.find(item => item.id === data.id);

    return (
      <div className="service-details">
        <div className="service-image">
          <img src={data.image || data.img} alt={data.title || data.name} />
        </div>

        <div className="service-info">
          <h2>{data.title || data.name}</h2>
          <p className="description">{data.description || data.desc}</p>

          <div className="price-info">
            <h3>Price:</h3>
            <p className="price">{data.price || data.fees || 'Contact for pricing'}</p>
          </div>

          {data.features && (
            <div className="features">
              <h3>Features:</h3>
              <ul>
                {data.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="actions">
            <button
              className="add-to-cart-button"
              onClick={() => addProductToCart(data)}
              disabled={isItemInCart}
            >
              <FaShoppingCart />
              {isItemInCart ? 'Already in Cart' : 'Add to Cart'}
            </button>

            <button
              className="book-button"
              onClick={() => {
                if (cartItems.length === 0) {
                  toast.error("Please add items to cart before booking!");
                } else {
                  navigate('/checkout');
                }
              }}
            >
              Book Now
            </button>
          </div>

          <div className="rating-section">
            <h3>Rate this service:</h3>
            <Rating initialRating={userRating} onChange={handleRatingChange} />

            {userRating > 0 && (
              <div className="rating-feedback">
                <p>You rated this service {userRating} star{userRating > 1 ? 's' : ''}</p>
                <p className="rating-message">Thank you for your feedback!</p>
              </div>
            )}
          </div>

          <CommentBox />
        </div>
      </div>
    );
  };

  return (
    <>
      <Navbarr />
      <div className="details-page">
        <div className="container">
          <div className="details-header">
            <button onClick={() => navigate(-1)} className="back-button">
              <BsFillArrowLeftCircleFill /> Back
            </button>
            <h1>Service Details</h1>
          </div>

          {renderContent()}
        </div>
      </div>
    </>
  );
};

export default Details;
