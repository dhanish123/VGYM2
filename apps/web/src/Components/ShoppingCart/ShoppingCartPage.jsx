import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FaShoppingCart, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import Navbarr from "../Navbar/Navbar";
import { removeFromCart, updateCartItem, clearCart } from "../../store/slices/cartSlice";
import emptyCartt from "../../images/emptycart2.png";
import "./ShoppingCartPage.scss";
// import bgBanner from "../../images/bg2.jpg";

const ShoppingCartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items) || [];
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    try {
      const total = cartItems.reduce((sum, item) => {
        const price = parseFloat(item.price?.replace(/[^0-9.]/g, '')) || 0;
        return sum + (price * (item.count || 1));
      }, 0);
      setTotalPrice(total);
    } catch (error) {
      setTotalPrice(0);
    }
  }, [cartItems]);

  const handleQuantityChange = (productId, newQuantity) => {
    dispatch(updateCartItem({ id: productId, count: newQuantity }));
  };

  const handleRemoveItem = (product) => {
    dispatch(removeFromCart(product.id));
    toast.success("Item removed from cart!");
  };

  const handleEmptyCart = () => {
    dispatch(clearCart());
    toast.success("Cart emptied!");
  };

  try {
    return (
      <>
        <Navbarr />
        <div
          className="shopping-cart-page"
        // style={{ backgroundImage: `url(${bgBanner})` }}
        
        >
          <div className="cart-container">
            <div className="cart-header">
              <h1>
                <FaShoppingCart />
                Shopping Cart
              </h1>
              <div className="cart-summary">
                <span className="item-count">{cartItems.length} items</span>
                <span className="total-price">Total: ${totalPrice.toFixed(2)}</span>
              </div>
              <button onClick={() => navigate('/')} className="close-button">
                <FaTimes />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <img src={emptyCartt} alt="Empty cart" />
                <h2>Your cart is empty</h2>
                <p>Looks like you haven't added any items to your cart yet.</p>
                <button
                  className="shop-now-btn"
                  onClick={() => navigate('/services')}
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="cart-content">
                <div className="cart-items">
                  {cartItems.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="item-image">
                        <img src={item.image || item.img} alt={item.title || item.name} />
                      </div>

                      <div className="item-details">
                        <h3>{item.title || item.name}</h3>
                        <p className="item-description">
                          {item.description || item.desc || 'No description available'}
                        </p>
                        <p className="item-price">
                          ${parseFloat(item.price?.replace(/[^0-9.]/g, '')) || 0}
                        </p>
                      </div>

                      <div className="item-quantity">
                        <label>Quantity:</label>
                        <select
                          value={item.count || 1}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                        >
                          {[...Array(10)].map((_, index) => (
                            <option key={index + 1} value={index + 1}>
                              {index + 1}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="item-total">
                        <span>
                          ${((parseFloat(item.price?.replace(/[^0-9.]/g, '')) || 0) * (item.count || 1)).toFixed(2)}
                        </span>
                      </div>

                      <button
                        className="remove-btn"
                        onClick={() => handleRemoveItem(item)}
                      >
                        <RiDeleteBin6Line />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-actions">
                  <div className="action-buttons">
                    <button
                      className="empty-cart-btn"
                      onClick={handleEmptyCart}
                    >
                      Empty Cart
                    </button>
                    <button
                      className="checkout-btn"
                      onClick={() => navigate('/checkout')}
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    );
  } catch (error) {
    return (
      <>
        <Navbarr />
        <div
          className="shopping-cart-page"
          style={{ backgroundImage: `url(${bgBanner})` }}
        >
          <div className="cart-container">
            <div className="cart-header">
              <h1>
                <FaShoppingCart />
                Shopping Cart
              </h1>
              <button onClick={() => navigate('/')} className="close-button">
                <FaTimes />
              </button>
            </div>
            <div className="empty-cart">
              <h2>Something went wrong</h2>
              <p>Please try refreshing the page or contact support.</p>
              <button
                className="shop-now-btn"
                onClick={() => window.location.reload()}
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }
};

export default ShoppingCartPage;
