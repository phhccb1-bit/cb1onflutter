import React from 'react';
import { ChevronDown } from 'lucide-react';

const FilterSection = ({ filters, selectedState, setSelectedState, selectedSession, setSelectedSession, selectedLocation, setSelectedLocation }) => {
  const fields = [
    { label: "State", val: selectedState, set: setSelectedState, options: filters.states },
    { label: "Division", val: selectedSession, set: setSelectedSession, options: filters.session_divisions },
    { label: "Location", val: selectedLocation, set: setSelectedLocation, options: filters.locations }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      {fields.map((f, i) => (
        <div key={i} className="p-4 neu-flat relative">
          <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">{f.label}</label>
          <select 
            value={f.val} 
            onChange={(e) => f.set(e.target.value)}
            className="w-full bg-transparent outline-none font-bold text-slate-700 appearance-none cursor-pointer"
          >
            {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <ChevronDown size={16} className="absolute right-4 bottom-5 text-blue-500 pointer-events-none" />
        </div>
      ))}
    </div>
  );
};

export default FilterSection;