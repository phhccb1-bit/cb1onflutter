import React from 'react';

const NeuCard = ({ title, distributed, required, balance }) => {
  return (
    <div className="p-5 rounded-3xl neu-flat flex flex-col h-full space-y-4">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 h-8 line-clamp-2">
        {title}
      </h3>
      
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-black text-slate-800">{distributed}</p>
          <p className="text-[9px] font-bold text-slate-400 uppercase">Distributed</p>
        </div>
        
        <div className={`w-12 h-12 rounded-2xl neu-pressed flex items-center justify-center font-black text-sm
          ${balance < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
          {balance > 0 ? `+${balance}` : balance}
        </div>
      </div>

      <div className="pt-2 border-t border-white/20">
        <p className="text-[9px] font-bold text-slate-400 uppercase">
          Required: <span className="text-slate-600">{required}</span>
        </p>
      </div>
    </div>
  );
};

export default NeuCard;