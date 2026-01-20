import React from 'react';
import { Monitor, Printer, HardDrive, Video, Mic2, Tv, Camera } from 'lucide-react';

const NeuCard = ({ title, distributed, required, balance }) => {
  // Mapping for friendly names and specific icons
  const hardwareMap = {
    'AIO': { name: 'All-in-One Computer', icon: <Monitor size={18} /> },
    'MFP': { name: 'Multi-Function Printer', icon: <Printer size={18} /> },
    'Scanners': { name: 'Document Scanners', icon: <HardDrive size={18} /> },
    'VC Setup Complete set': { name: 'Video Conferencing', icon: <Video size={18} /> },
    'VC Camera only': { name: 'VC Camera', icon: <Camera size={18} /> },
    'PAS': { name: 'Public Address System', icon: <Mic2 size={18} /> },
    'Display Board': { name: 'Digital Display Board', icon: <Tv size={18} /> },
    'DLP': { name: 'DLP Projector', icon: <Monitor size={18} /> }
  };

  const info = hardwareMap[title] || { name: title, icon: <HardDrive size={18} /> };

  return (
    <div className="p-5 rounded-3xl neu-flat flex flex-col h-full space-y-4 hover:scale-[1.03] transition-transform cursor-default">
      <div className="flex justify-between items-start">
        <div className="p-2 rounded-xl neu-pressed text-blue-500">
          {info.icon}
        </div>
        <div className={`text-[10px] font-black px-2 py-1 rounded-lg ${balance < 0 ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
          {balance >= 0 ? 'OK' : 'Shortfall'}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
          {info.name}
        </h3>
        <p className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          {distributed} <span className="text-xs font-medium text-slate-400 uppercase">Dist.</span>
        </p>
      </div>
      
      <div className="flex items-center justify-between pt-2 border-t border-white/20 dark:border-white/5">
        <p className="text-[10px] font-bold text-slate-400 uppercase">Req: {required}</p>
        <div className={`text-xs font-black ${balance < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
          {balance > 0 ? `+${balance}` : balance}
        </div>
      </div>
    </div>
  );
};

export default NeuCard;