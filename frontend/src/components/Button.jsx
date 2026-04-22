import React from 'react';
import './Button.css';

const Button = ({ children, variant = 'primary', type = 'button', onClick, fullWidth, disabled, className = '' }) => {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${fullWidth ? 'btn-full' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
