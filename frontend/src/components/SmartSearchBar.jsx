import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import axios from 'axios';

const SmartSearchBar = ({ onResult, onClear }) => {
  const [query, setQuery] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const res = await axios.get(`http://127.0.0.1:8000/api/ask`, { params: { query } });
    onResult(res.data);
  };

  return (
    <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-10">
      <div className="flex items-center p-2 neu-pressed">
        <Search className="ml-4 text-blue-500" size={20} />
        <input 
          className="w-full bg-transparent p-3 outline-none font-medium text-slate-700 placeholder-slate-400"
          placeholder="Search hardware items..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && <X className="mr-2 cursor-pointer text-slate-400" onClick={() => {setQuery(''); onClear();}} />}
        <button className="px-6 py-2 ml-2 text-white bg-blue-500 rounded-xl font-bold shadow-[2px_2px_5px_#bec8d9] hover:bg-blue-600 transition-colors">
          Search
        </button>
      </div>
    </form>
  );
};

export default SmartSearchBar;