import React from 'react';

export const ChickIcon: React.FC<{className?: string}> = ({className = 'w-6 h-6'}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 4a4 4 0 0 1 3.7 5.5c2 1.2 3.3 3.3 3.3 5.7 0 3.2-2.6 5.8-6 5.8h-2c-3.4 0-6-2.6-6-5.8 0-2.4 1.3-4.5 3.3-5.7A4 4 0 0 1 12 4Z" />
    <path d="M10.5 7.5h.01" />
    <path d="M7.8 8 5 9l2.5 1.4" />
    <path d="M10 21v-2" />
    <path d="M14 21v-2" />
  </svg>
);

export const RoosterIcon: React.FC<{className?: string}> = ({className = 'w-6 h-6'}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M9 5c0-1.5 1.2-2.5 2.5-2.5.8 0 1.4.4 1.8 1 .5-.3 1.2-.5 1.9-.3 1 .3 1.6 1.2 1.5 2.2-.1 1-.8 1.6-1.7 1.8" />
    <path d="M6.5 9.5 4 10.5l2.3 1.3" />
    <path d="M6.5 9.5A3.5 3.5 0 0 1 10 6h2c2.5 0 4.5 2 4.5 4.5 0 1-.3 1.9-.9 2.6 1.8-.8 4.4-.2 5.4 1.7-1.4.6-2.5 1.7-3 3.1-.7 2-2.5 3.1-4.8 3.1H11c-2.8 0-5-2.2-5-5 0-2.1 1.2-3.9 3-4.7" />
    <path d="M9.5 9h.01" />
    <path d="M10 21v-2" />
    <path d="M14 21v-2" />
  </svg>
);

export const FeedBagIcon: React.FC<{className?: string}> = ({className = 'w-6 h-6'}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M9 4h6l-1.2 2.8h-3.6L9 4Z" />
    <path d="M8.5 7h7c2.4 2.4 3.5 5.4 3.5 9.2 0 2.6-1.8 4.8-4.5 4.8h-5C6.8 21 5 18.8 5 16.2 5 12.4 6.1 9.4 8.5 7Z" />
    <path d="M12 11.5v5" />
    <path d="M10 13.5c.6.8 1.3 1.2 2 1.2s1.4-.4 2-1.2" />
  </svg>
);
