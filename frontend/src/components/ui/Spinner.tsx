import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => (
  <div
    className={`${sizeMap[size]} ${className} animate-spin rounded-full border-2 border-current border-t-transparent opacity-70`}
    role="status"
    aria-label="Loading"
  />
);

export default Spinner;
