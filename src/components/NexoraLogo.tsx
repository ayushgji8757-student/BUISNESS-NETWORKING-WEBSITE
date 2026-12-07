import React from 'react';

interface NexoraLogoProps {
  compact?: boolean;
}

export const NexoraLogo: React.FC<NexoraLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="nexoraGradMain" x1="4" y1="6" x2="36" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="52%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="nexoraGradRib" x1="8" y1="32" x2="34" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        {/* Left vertical pillar */}
        <path
          d="M7.5 31.5V10.5C7.5 8.5 9.8 7.4 11.4 8.6L14.2 10.8V31.5C14.2 33 13 34.2 11.5 34.2H10.2C8.7 34.2 7.5 33 7.5 31.5Z"
          fill="url(#nexoraGradRib)"
        />
        {/* Diagonal flowing ribbon */}
        <path
          d="M9.6 8.3C11.1 7.2 13.1 7.4 14.4 8.7L30.8 25.4C32.1 26.7 32.3 28.8 31.1 30.3L28.7 33.1C27.4 34.5 25.2 34.4 23.9 33L7.9 15.8C6.7 14.5 6.8 12.4 8 11.1L9.6 8.3Z"
          fill="url(#nexoraGradMain)"
        />
        {/* Right vertical pillar */}
        <path
          d="M25.8 8.5C25.8 7 27 5.8 28.5 5.8H29.8C31.3 5.8 32.5 7 32.5 8.5V29.5C32.5 31.5 30.2 32.6 28.6 31.4L25.8 29.2V8.5Z"
          fill="url(#nexoraGradMain)"
        />
        {/* Subtle orbital curve accent */}
        <path
          d="M5 24.5C11.5 28.2 27.5 18.8 35 12.2"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
      </svg>
      <span
        className={`font-display font-bold tracking-[0.14em] text-white ${
          compact ? 'text-[17px]' : 'text-[20px]'
        }`}
      >
        NEXORA
      </span>
    </span>
  );
};
