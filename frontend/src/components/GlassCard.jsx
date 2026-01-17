import React from 'react';

const GlassCard = ({ title, distributed, required, balance }) => {
  // Determine color status
  const isSurplus = balance > 0;
  const isShortfall = balance < 0;
  
  // Dynamic border color based on status
  const statusColor = isSurplus ? 'border-green-400' : isShortfall ? 'border-red-400' : 'border-slate-200 dark:border-slate-700';

  return (
    <div className={`
      relative overflow-hidden rounded-2xl p-5 border-l-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg
      bg-white dark:bg-slate-800 
      ${statusColor}
      border-t border-r border-b border-slate-100 dark:border-slate-700
    `}>
      
      {/* Title */}
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 truncate">
        {title}
      </h3>

      {/* Grid for values */}
      <div className="grid grid-cols-2 gap-y-2 text-sm">
        
        {/* Dist */}
        <div>
           <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Dist</div>
           <div className="font-bold text-slate-700 dark:text-slate-200">{distributed}</div>
        </div>

        {/* Req */}
        <div>
           <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Req</div>
           <div className="font-bold text-slate-700 dark:text-slate-200">{required}</div>
        </div>

        {/* Balance (Full Width) */}
        <div className="col-span-2 pt-2 mt-1 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
           <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Balance</span>
           <span className={`text-lg font-black ${isSurplus ? 'text-green-500' : isShortfall ? 'text-red-500' : 'text-slate-300 dark:text-slate-600'}`}>
              {balance > 0 ? '+' : ''}{balance}
           </span>
        </div>
      </div>
    </div>
  );
};

export default GlassCard;