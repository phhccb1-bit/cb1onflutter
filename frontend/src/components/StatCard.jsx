import React from 'react';

const StatCard = ({ title, value, color }) => {
  const colors = {
    blue: "text-blue-600", purple: "text-purple-600", 
    emerald: "text-emerald-600", red: "text-red-600", orange: "text-orange-600"
  };

  return (
    <div className="p-6 neu-flat text-center border-none">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{title}</p>
      <p className={`text-3xl font-black ${colors[color]}`}>{value.toLocaleString()}</p>
    </div>
  );
};

export default StatCard;