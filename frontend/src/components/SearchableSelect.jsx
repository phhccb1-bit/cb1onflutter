import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search } from 'lucide-react';

const SearchableSelect = ({ options, value, onChange, placeholder = "Select...", disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const filteredOptions = options.filter(option =>
    option.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatLabel = (label) => {
    if (label === 'ALL_LOCATIONS') return '📊 Overall Summary';
    if (label === 'All Divisions') return '🏢 All Divisions';
    if (label === 'All States') return '🌍 All States';
    return label;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        onChange(filteredOptions[0]);
        setIsOpen(false);
        setSearchTerm('');
      }
    }
  };

  return (
    <div className={`relative w-full ${isOpen ? 'z-50' : 'z-auto'}`} ref={wrapperRef}>
       
       {/* Trigger Box */}
       <div
         className={`flex items-center justify-between w-full px-4 py-2.5 border rounded-xl shadow-sm cursor-pointer transition-all 
            ${disabled 
                ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-800' 
                : 'hover:border-blue-500 dark:hover:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 hover:shadow-md'
            } 
            ${isOpen 
                ? 'ring-2 ring-blue-100 dark:ring-blue-900 border-blue-500 dark:border-blue-400' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
            }`}
         onClick={() => !disabled && setIsOpen(!isOpen)}
       >
         <span className={`block truncate ${!value ? 'text-slate-400' : 'text-slate-800 dark:text-slate-100 font-semibold'}`}>
           {formatLabel(value || placeholder)}
         </span>
         <ChevronDown size={16} className={`text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''}`} />
       </div>

       {/* Dropdown Menu */}
       {isOpen && (
         <div className="absolute top-full left-0 z-50 w-full mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-80 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
           
           {/* Search Input Area */}
           <div className="p-2 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
             <div className="relative">
               <Search size={14} className="absolute left-3 top-3 text-slate-400" />
               <input
                 ref={inputRef}
                 type="text"
                 className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-medium"
                 placeholder="Type to search..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 onKeyDown={handleKeyDown}
                 onClick={(e) => e.stopPropagation()}
               />
             </div>
           </div>

           {/* List */}
           <div className="overflow-y-auto max-h-60 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600">
             {filteredOptions.length === 0 ? (
               <div className="px-4 py-8 text-sm text-slate-400 text-center italic">
                 No matches found
               </div>
             ) : (
               filteredOptions.map((option, index) => (
                 <div
                   key={option}
                   className={`px-4 py-2.5 text-sm cursor-pointer transition-colors border-l-4 ${
                     value === option 
                       ? 'bg-blue-50 dark:bg-slate-700/50 text-blue-800 dark:text-blue-200 border-blue-600 dark:border-blue-400 font-bold' 
                       : 'text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-500'
                   } ${index === 0 && searchTerm ? 'bg-slate-50 dark:bg-slate-700/30' : ''}`}
                   onClick={() => {
                     onChange(option);
                     setIsOpen(false);
                     setSearchTerm('');
                   }}
                 >
                   {formatLabel(option)}
                 </div>
               ))
             )}
           </div>
         </div>
       )}
    </div>
  );
};

export default SearchableSelect;