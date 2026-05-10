import React, { useState, useRef, useEffect } from 'react';

const ConfirmPopover = ({ children, onConfirm, message = "Delete this item? This cannot be undone.", position = "bottom", className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleConfirm = (e) => {
    e.stopPropagation();
    onConfirm();
    setIsOpen(false);
  };

  const handleCancel = (e) => {
    e.stopPropagation();
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={popoverRef}>
      <div onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }} className="h-full w-full">
        {children}
      </div>

      {isOpen && (
        <div 
          className={`absolute z-50 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-4 ${
            position === 'top' ? 'bottom-full mb-2 right-0' : 'top-full mt-2 right-0'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-sm text-slate-800 dark:text-slate-200 mb-4 leading-snug">
            {message}
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfirmPopover;
