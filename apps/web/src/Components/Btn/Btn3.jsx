import React from 'react'
import './Btn3.scss'
import { useNavigate } from 'react-router-dom';
const Btn3 = ({ handle, style, content, to, type }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    if (to) {
      navigate(to); 
    } else if (handle) {
      handle(); 
    }
  };
  return (
    <div className={`btn3-outer ${style}`}>
    <button type={type} onClick={handleClick} className='btn3'>{content}</button>
    </div>
  )
}

export default Btn3