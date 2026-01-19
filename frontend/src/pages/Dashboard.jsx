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

  // --- DOWNLOAD CSV LOGIC ---
  const downloadCSV = () => {
    if (inventoryData.length === 0) return;
    const headers = Object.keys(inventoryData[0]).join(",");
    const rows = inventoryData.map(row => Object.values(row).map(value => `"${value}"`).join(",")).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Court_Report_${selectedLocation}_${new Date().toISOString().slice(0,10)}.csv`);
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

  const getActiveLocationText = () => {
    if (selectedLocation !== 'ALL_LOCATIONS') return selectedLocation;
    if (selectedSession !== 'All Divisions') return selectedSession;
    return selectedState === 'All States' ? 'Overall Summary' : selectedState;
  };

  return (
    <div className="min-h-screen bg-[#eef0f4] dark:bg-[#1a1f2c] text-slate-700 dark:text-slate-300 transition-colors duration-300">
      
      {/* --- STICKY BREADCRUMB NAVIGATION --- */}
      <div className="sticky top-0 z-50 w-full p-3 md:px-8 bg-[#eef0f4]/70 dark:bg-[#1a1f2c]/70 backdrop-blur-lg border-b border-white/20 dark:border-white/5">
        <div className="max-w-[1600px] mx-auto">
          <div className="p-3 rounded-2xl neu-flat flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 rounded-xl neu-pressed text-blue-500 shrink-0">
                <MapPin size={18} />
              </div>
              <div className="flex items-center gap-2 text-[10px] md:text-xs font-black uppercase tracking-widest whitespace-nowrap overflow-hidden">
                <span className="text-slate-400 hidden sm:inline">{selectedState}</span>
                <ChevronRight size={12} className="text-slate-300 hidden sm:inline" />
                <span className="text-slate-400 hidden md:inline">{selectedSession}</span>
                <ChevronRight size={12} className="text-slate-300 hidden md:inline" />
                <span className="text-blue-600 dark:text-blue-400 truncate">
                  {selectedLocation === 'ALL_LOCATIONS' ? 'All Locations' : selectedLocation}
                </span>
              </div>
            </div>
            
            <div className="flex gap-2">
               {/* Desktop Report Button */}
               <button onClick={downloadCSV} className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20">
                  <Download size={16} /> Report
               </button>

               <button onClick={toggleDarkMode} className="p-2 rounded-xl neu-flat text-slate-500 dark:text-yellow-400 transition-transform active:scale-95">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
               </button>
               <button 
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} 
                className={`p-2 rounded-xl transition-all ${mobileFiltersOpen ? 'neu-pressed text-blue-500' : 'neu-flat text-slate-500'}`}
               >
                <Filter size={18}/>
               </button>
            </div>
          </div>

          {/* Collapsible Filter Panel + Mobile Report Button */}
          <div className={`${mobileFiltersOpen ? 'flex' : 'hidden'} mt-4 flex-col md:flex-row gap-4 pb-2 animate-in fade-in slide-in-from-top-1`}>
               <div className="w-full md:w-48"><SearchableSelect options={filters.states} value={selectedState} onChange={setSelectedState} placeholder="State" /></div>
               <div className="w-full md:w-64"><SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={setSelectedSession} placeholder="Division" /></div>
               <div className="w-full md:w-64"><SearchableSelect options={filters.locations} value={selectedLocation} onChange={setSelectedLocation} placeholder="Location" /></div>
               
               {/* Mobile Only Report Button */}
               <button onClick={downloadCSV} className="md:hidden w-full flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">
                    <Download size={18} /> Generate Report
               </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-10 pt-6">
        
        {/* --- MAIN PAGE TITLE --- */}
        <div className="flex items-center gap-6 px-2">
          <div className="p-4 rounded-3xl neu-pressed text-blue-500 shadow-inner">
            <LayoutDashboard size={32} />
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight">Court Inventory</h1>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-1">Management Dashboard</p>
          </div>
        </div>

        {/* --- METRICS --- */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <MetricCard title="Total Courts" value={stats.total} icon={<Building2 size={20} />} color="blue" />
          <MetricCard title="Regular Cts" value={stats.reg} icon={<Gavel size={20} />} color="slate" />
          <MetricCard title="Family Cts" value={stats.fam} icon={<Users size={20} />} color="indigo" />
          <MetricCard title="TJOs" value={stats.tjo} icon={<MapPin size={20} />} color="emerald" />
        </div>

        {/* --- HARDWARE --- */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">📦 Hardware Assets</h2>
            <div className="h-[1px] flex-grow mx-4 bg-slate-200 dark:bg-slate-800 hidden md:block"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {hardwareSummary.map((item) => (
              <NeuCard key={item.name} title={item.name} distributed={item.dist} required={item.req} balance={item.bal} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, color }) => (
  <div className="p-6 rounded-3xl neu-flat flex flex-col justify-between h-36 transform transition-transform hover:scale-[1.02]">
    <div className={`p-2 rounded-xl neu-pressed self-start text-${color}-500 shadow-inner`}>{icon}</div>
    <div>
      <div className="text-3xl font-black text-slate-800 dark:text-white leading-none">{value}</div>
      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">{title}</div>
    </div>
  </div>
);

export default Dashboard;