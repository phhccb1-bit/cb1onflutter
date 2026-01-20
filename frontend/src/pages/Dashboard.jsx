import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NeuCard from '../components/NeuCard';
import SearchableSelect from '../components/SearchableSelect';
import { 
  LayoutDashboard, MapPin, Building2, Users, Gavel, 
  Download, Filter, Sun, Moon, ChevronRight 
} from 'lucide-react';

const Dashboard = () => {
  const [inventoryData, setInventoryData] = useState([]);
  const [filters, setFilters] = useState({ states: [], session_divisions: [], locations: [] });
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedSession, setSelectedSession] = useState('All Divisions');
  const [selectedLocation, setSelectedLocation] = useState('ALL_LOCATIONS');
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // --- DARK MODE LOGIC ---
  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    document.documentElement.classList.toggle('dark');
    localStorage.theme = newMode ? 'dark' : 'light';
  };

  // 1. Fetch Filters
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/filters', {
          params: { state: selectedState, session_division: selectedSession }
        });
        setFilters(res.data);
      } catch (error) { console.error("Filter Error:", error); }
    };
    fetchFilters();
  }, [selectedState, selectedSession]); 

  // 2. Fetch Data
  useEffect(() => {
    setLoading(true);
    axios.get('http://127.0.0.1:8000/api/inventory', {
      params: { state: selectedState, session_division: selectedSession, location: selectedLocation }
    })
    .then(res => { setInventoryData(res.data); setLoading(false); })
    .catch(err => { console.error("Data Error:", err); setLoading(false); });
  }, [selectedState, selectedSession, selectedLocation]);

  const downloadCSV = () => {
    if (inventoryData.length === 0) return;
    const headers = Object.keys(inventoryData[0]).join(",");
    const rows = inventoryData.map(row => Object.values(row).map(value => `"${value}"`).join(",")).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Report_${selectedLocation}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const uniqueLocations = Array.from(new Map(inventoryData.map(item => [item['Location_Name'], item])).values());
  const stats = {
    total: uniqueLocations.reduce((sum, item) => sum + (item.Total_Courts || 0), 0),
    reg: uniqueLocations.reduce((sum, item) => sum + (item.Courts_Count || 0), 0),
    fam: uniqueLocations.reduce((sum, item) => sum + (item.Family_Courts || 0), 0),
    tjo: uniqueLocations.reduce((sum, item) => sum + (item.TJOs || 0), 0)
  };

  const hardwareSummary = Object.values(inventoryData.reduce((acc, item) => {
    const key = item.Hardware_Item;
    if (!key) return acc;
    if (!acc[key]) acc[key] = { name: key, dist: 0, req: 0, bal: 0 };
    acc[key].dist += item.Distributed_Qty || 0;
    acc[key].req += item.Required_Qty || 0;
    acc[key].bal += item.Balance_Qty || 0;
    return acc;
  }, {}));

  return (
    <div className="min-h-screen bg-[#eef0f4] dark:bg-[#1a1f2c] transition-colors duration-500">
      
      {/* --- MOBILE-ONLY STICKY BREADCRUMB --- */}
      <div className="md:hidden sticky top-0 z-50 w-full p-2 bg-[#eef0f4]/80 dark:bg-[#1a1f2c]/80 backdrop-blur-md border-b border-white/20">
        <div className="p-3 rounded-xl neu-flat flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <MapPin size={14} className="text-blue-500 shrink-0" />
            <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 truncate">
              {selectedLocation === 'ALL_LOCATIONS' ? selectedSession : selectedLocation}
            </span>
          </div>
          <div className="flex gap-2">
            <button onClick={toggleDarkMode} className="p-2 rounded-lg neu-flat text-slate-500"><Sun size={14} /></button>
            <button onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="p-2 rounded-lg neu-flat text-slate-500"><Filter size={14}/></button>
          </div>
        </div>
        <div className={`${mobileFiltersOpen ? 'flex' : 'hidden'} mt-2 flex-col gap-3 p-2 animate-in slide-in-from-top-2`}>
           <SearchableSelect options={filters.states} value={selectedState} onChange={setSelectedState} placeholder="State" />
           <SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={setSelectedSession} placeholder="Division" />
           <SearchableSelect options={filters.locations} value={selectedLocation} onChange={setSelectedLocation} placeholder="Location" />
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-10">
        
        {/* --- DESKTOP HEADER --- */}
        <div className="hidden md:flex p-6 rounded-3xl neu-flat justify-between items-center">
          <div>
            <h1 className="text-4xl font-light text-slate-800 dark:text-white tracking-tight">Court <span className="font-black text-blue-600">Inventory</span></h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-400">Gold Master Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <SearchableSelect options={filters.states} value={selectedState} onChange={setSelectedState} placeholder="State" />
            <SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={setSelectedSession} placeholder="Division" />
            <SearchableSelect options={filters.locations} value={selectedLocation} onChange={setSelectedLocation} placeholder="Location" />
            <button onClick={downloadCSV} className="p-3 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"><Download size={20}/></button>
            <button onClick={toggleDarkMode} className="p-4 rounded-2xl neu-flat text-slate-500 dark:text-yellow-400 transition-all hover:scale-105 active:scale-95">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>

        {/* --- ANIMATED METRICS (Pop up enabled) --- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Total Courts" value={stats.total} icon={<Building2 size={20} />} color="blue" />
          <MetricCard title="Regular Cts" value={stats.reg} icon={<Gavel size={20} />} color="slate" />
          <MetricCard title="Family Cts" value={stats.fam} icon={<Users size={20} />} color="indigo" />
          <MetricCard title="TJOs" value={stats.tjo} icon={<MapPin size={20} />} color="emerald" />
        </div>

        {/* --- HARDWARE CARDS (Side-by-side Mobile) --- */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {hardwareSummary.map((item) => (
            <NeuCard key={item.name} title={item.name} distributed={item.dist} required={item.req} balance={item.bal} />
          ))}
        </div>
      </div>
    </div>
  );
};

// --- UPDATED METRIC CARD WITH ANIMATION ---
const MetricCard = ({ title, value, icon, color }) => (
  <div className="p-6 rounded-3xl neu-flat flex flex-col justify-between h-36 transform transition-all duration-300 hover:scale-[1.05] hover:shadow-xl active:scale-[0.98] cursor-default">
    <div className={`p-2 rounded-xl neu-pressed self-start text-${color}-500 shadow-inner`}>{icon}</div>
    <div>
      <div className="text-3xl font-light text-slate-800 dark:text-white leading-none">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">{title}</div>
    </div>
  </div>
);

export default Dashboard;