import React from 'react';

const Dialog2 = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-70 flex">
      <div className="relative p-8 bg-white w-full max-w-lg justify-center items-center m-auto flex-col flex rounded-lg">
        <span className="absolute top-0 right-0 p-4">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            X
          </button>
        </span>
        <h2 className="text-2xl mb-4">{title}</h2>
        <div className="content">
          {children}
        </div>
        <div className="mt-4">
        </div>
      </div>
    </div>
  );
};

export default Dialog2;
