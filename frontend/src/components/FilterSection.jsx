import React from 'react';
import { ChevronDown } from 'lucide-react';

const FilterSection = ({ filters, selectedState, setSelectedState, selectedSession, setSelectedSession, selectedLocation, setSelectedLocation }) => {
  const config = [
    { label: "State", value: selectedState, setter: setSelectedState, options: filters.states },
    { label: "Division", value: selectedSession, setter: setSelectedSession, options: filters.session_divisions },
    { label: "Location", value: selectedLocation, setter: setSelectedLocation, options: filters.locations },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {config.map((f, i) => (
        <div key={i} className="bg-[#eef0f4] rounded-2xl shadow-[5px_5px_10px_#d1d9e6,-5px_-5px_10px_#ffffff] p-4 relative">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
            {f.label}
          </label>
          <div className="relative">
            <select
              value={f.value}
              onChange={(e) => f.setter(e.target.value)}
              className="w-full bg-transparent outline-none font-bold text-slate-700 appearance-none cursor-pointer pr-8"
            >
              {f.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDown size={16} className="absolute right-0 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default FilterSection;