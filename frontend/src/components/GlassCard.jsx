import React from 'react';

const GlassCard = ({ title, distributed, required, balance }) => {
  let badgeClass = "bg-gray-100 text-gray-700 border-gray-200";
  let badgeText = "Balanced";

  if (balance > 0) {
    badgeClass = "bg-green-100 text-green-800 border-green-200";
    badgeText = "Surplus";
  } else if (balance < 0) {
    badgeClass = "bg-red-100 text-red-800 border-red-200";
    badgeText = "Shortfall";
  }

  return (
    <div className="relative bg-white/45 backdrop-blur-xl border border-white/70 rounded-2xl p-5 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] hover:shadow-lg transition-shadow duration-300">
      <div className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-2">
        {title}
      </div>
      <div className="text-gray-900 text-2xl font-extrabold mb-3">
        {Math.floor(distributed)} <span className="text-gray-400 text-lg font-normal">/ {Math.floor(required)}</span>
      </div>
      <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${badgeClass}`}>
        {badgeText}: {Math.abs(Math.floor(balance))}
      </span>
    </div>
  );
};

export default GlassCard;