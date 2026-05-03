import React from 'react';

interface LogoProps {
  className?: string;
  size?: number | string;
}

export default function Logo({ className = "", size = 48 }: LogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className}`}
    >
      <rect width="100" height="100" rx="24" fill="#16a34a" />
      <path 
        d="M30 75V55M50 75V35M70 75V15" 
        stroke="white" 
        strokeWidth="10" 
        strokeLinecap="round" 
      />
      <circle cx="30" cy="82" r="4" fill="white" opacity="0.3" />
      <circle cx="50" cy="82" r="4" fill="white" opacity="0.3" />
      <circle cx="70" cy="82" r="4" fill="white" opacity="0.3" />
    </svg>
  );
}
