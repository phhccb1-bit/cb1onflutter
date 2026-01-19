import React from 'react';

const StatCard = ({ title, value, color }) => {
  const colorMap = {
    blue: "text-blue-600",
    purple: "text-purple-600",
    emerald: "text-emerald-600",
    red: "text-red-600",
    orange: "text-orange-600"
  };

  return (
    <div className="bg-[#eef0f4] p-6 rounded-2xl shadow-[5px_5px_10px_#d1d9e6,-5px_-5px_10px_#ffffff] text-center transition-transform hover:scale-105">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className={`text-3xl font-black ${colorMap[color] || 'text-slate-800'}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
    </div>
  );
};

export default StatCard;