import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import axios from 'axios';

const SmartSearchBar = ({ onResult, onClear }) => {
  const [query, setQuery] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/ask`, { params: { query } });
      onResult(res.data);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  return (
    <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative group">
      <div className="flex items-center bg-[#eef0f4] rounded-2xl shadow-[inset_5px_5px_10px_#d1d9e6,inset_-5px_-5px_10px_#ffffff] p-1">
        <Search className="ml-4 text-blue-500" size={20} />
        <input 
          className="w-full bg-transparent p-3 outline-none font-medium text-slate-700"
          placeholder="Search hardware (e.g., 'AIO' or 'Scanners')..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <X 
            className="mr-4 cursor-pointer text-slate-400 hover:text-red-500" 
            onClick={() => { setQuery(''); onClear(); }} 
          />
        )}
        <button className="bg-blue-500 text-white px-6 py-2 rounded-xl mr-1 font-bold shadow-[3px_3px_6px_#d1d9e6] hover:bg-blue-600 transition-all">
          Search
        </button>
      </div>
    </form>
  );
};

export default SmartSearchBar;