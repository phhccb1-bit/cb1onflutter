import React from 'react';
import { MapPin, Landmark, Scale } from 'lucide-react';

const CourtDetailsCard = ({ data }) => {
  if (!data || data.length === 0) return null;

  // Extract info from the first row of current selection
  const info = data[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-[#eef0f4] p-5 rounded-2xl shadow-[5px_5px_10px_#d1d9e6,-5px_-5px_10px_#ffffff] flex items-center gap-4">
        <div className="p-3 bg-white rounded-xl shadow-inner text-blue-500">
          <MapPin size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase">Location Type</p>
          <p className="text-lg font-bold text-slate-700">{info.Location_Type || 'N/A'}</p>
        </div>
      </div>

      <div className="bg-[#eef0f4] p-5 rounded-2xl shadow-[5px_5px_10px_#d1d9e6,-5px_-5px_10px_#ffffff] flex items-center gap-4">
        <div className="p-3 bg-white rounded-xl shadow-inner text-purple-500">
          <Landmark size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase">Division</p>
          <p className="text-lg font-bold text-slate-700">{info.Session_Division_Name || 'N/A'}</p>
        </div>
      </div>

      <div className="bg-[#eef0f4] p-5 rounded-2xl shadow-[5px_5px_10px_#d1d9e6,-5px_-5px_10px_#ffffff] flex items-center gap-4">
        <div className="p-3 bg-white rounded-xl shadow-inner text-emerald-500">
          <Scale size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase">Total Courts</p>
          <p className="text-lg font-bold text-slate-700">{info.Total_Courts || '0'}</p>
        </div>
      </div>
    </div>
  );
};

export default CourtDetailsCard;