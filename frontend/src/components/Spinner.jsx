import React from 'react';

const Spinner = ({ size = 'medium', fullPage = false }) => {
  const sizeClasses = {
    small: 'w-5 h-5 border-2',
    medium: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4',
  };

  const spinnerMarkup = (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div 
        className={`${sizeClasses[size]} border-slate-700 border-t-brand-500 rounded-full animate-spin`}
        role="status"
      />
      {fullPage && (
        <span className="text-sm font-medium text-slate-400 animate-pulse">
          Loading TaskFlow...
        </span>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
        {spinnerMarkup}
      </div>
    );
  }

  return spinnerMarkup;
};

export default Spinner;
