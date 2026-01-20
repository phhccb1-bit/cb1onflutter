import React from 'react';
import { MagicCard } from './MagicCard';
import { Monitor, Printer, HardDrive, Video, Mic2, Tv, Camera } from 'lucide-react';

const NeuCard = ({ title, distributed, required, balance }) => {
  const hardwareMap = {
    'AIO': { name: 'All-in-One Computer', icon: <Monitor size={18} /> },
    'MFP': { name: 'Multi-Function Printer', icon: <Printer size={18} /> },
    'Scanners': { name: 'Document Scanners', icon: <HardDrive size={18} /> },
    'VC Setup Complete set': { name: 'VC Complete Set', icon: <Video size={18} /> },
    'VC Camera only': { name: 'VC Camera Only', icon: <Camera size={18} /> },
    'PAS': { name: 'Public Address System', icon: <Mic2 size={18} /> },
    'Display Board': { name: 'Digital Display Board', icon: <Tv size={18} /> },
    'DLP': { name: 'Duplex Laser Printer', icon: <Printer size={18} /> }
  };

  const info = hardwareMap[title] || { name: title, icon: <HardDrive size={18} /> };

  return (
    // Replaced standard div with MagicCard
    <MagicCard 
      className="p-4 md:p-5 hover:scale-[1.02] transition-transform duration-300 cursor-default shadow-lg dark:shadow-none"
      gradientColor={balance < 0 ? "#ef444420" : "#10b98120"} // Red glow if shortfall, Green if OK
    >
      <div className="flex flex-col h-full space-y-3 md:space-y-4">
        
        {/* Top Row */}
        <div className="flex justify-between items-start">
          <div className="p-2 rounded-xl bg-white/50 dark:bg-white/5 text-blue-500 backdrop-blur-sm">
            {React.cloneElement(info.icon, { size: 16, className: "md:w-[18px] md:h-[18px]" })}
          </div>
          <div className={`text-[10px] md:text-xs font-black px-2 py-1 rounded-lg ${balance < 0 ? 'bg-red-50 text-red-500 dark:bg-red-500/20' : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-500/20'}`}>
            {balance >= 0 ? 'OK' : 'Shortfall'}
          </div>
        </div>

        {/* Middle Row */}
        <div className="min-h-[40px] md:min-h-[auto] flex-grow">
          <h3 className="text-xs md:text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 line-clamp-2 leading-tight">
            {info.name}
          </h3>
          <p className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white leading-none mt-1">
            {distributed} 
            <span className="text-[10px] md:text-xs font-bold text-slate-400 uppercase ml-1">Supplied</span>
          </p>
        </div>
        
        {/* Bottom Row */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
          <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-tight">
            Req: {required}
          </p>
          <div className={`text-sm font-black ${balance < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
            {balance > 0 ? `+${balance}` : balance}
          </div>
        </div>
      </div>
    </MagicCard>
  );
};

export default NeuCard;