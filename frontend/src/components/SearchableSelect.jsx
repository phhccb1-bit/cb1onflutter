import React from 'react';
import { ChevronDown } from 'lucide-react';

const SearchableSelect = ({ options, value, onChange, placeholder }) => {
  return (
    <div className="relative w-full">
      <label className="absolute -top-2.5 left-4 px-1 bg-[#eef0f4] dark:bg-[#1a1f2c] text-[10px] font-black text-slate-400 uppercase tracking-widest z-10 transition-colors">
        {placeholder}
      </label>
      
      <div className="relative flex items-center neu-pressed p-0.5">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent py-3 px-4 outline-none font-bold text-slate-700 dark:text-slate-200 appearance-none cursor-pointer text-sm leading-tight"
        >
          {options?.map((opt) => (
            <option key={opt} value={opt} className="bg-[#eef0f4] dark:bg-[#1a1f2c] text-slate-700 dark:text-slate-200 font-semibold">
              {opt}
            </option>
          ))}
        </select>
        <div className="absolute right-3 pointer-events-none text-blue-500">
          <ChevronDown size={16} strokeWidth={3} />
        </div>
      </div>
    </div>
  );
};

export default SearchableSelect;