import React from "react";

interface BrandLogoProps {
  className?: string;
  size?: number;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ className = "", size = 34 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#0F172A" />
      <rect x="1" y="1" width="38" height="38" rx="9" stroke="white" strokeOpacity="0.12" strokeWidth="1" />
      <path d="M10 14.5V11.5C10 10.6716 10.6716 10 11.5 10H14.5" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
      <path d="M25.5 10H28.5C29.3284 10 30 10.6716 30 11.5V14.5" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 25.5V28.5C10 29.3284 10.6716 30 11.5 30H14.5" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
      <path d="M25.5 30H28.5C29.3284 30 30 29.3284 30 28.5V25.5" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
      <path d="M11.5 20C13.6 15.9 16.7 14 20 14C23.3 14 26.4 15.9 28.5 20C26.4 24.1 23.3 26 20 26C16.7 26 13.6 24.1 11.5 20Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="3" fill="#2563EB" stroke="white" strokeWidth="1.4" />
      <line x1="9" y1="20" x2="31" y2="20" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

export default BrandLogo;
