import React from 'react';
import './Loader.css';

const Loader = ({ size = 40 }) => {
  return (
    <div className="loader-container">
      <svg
        className="loader-spinner"
        width={size}
        height={size}
        viewBox="0 0 50 50"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="loader-path"
          cx="25"
          cy="25"
          r="20"
          fill="none"
          strokeWidth="4"
        />
      </svg>
    </div>
  );
};

export default Loader;
