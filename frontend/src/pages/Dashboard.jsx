import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GlassCard from '../components/GlassCard';
import SearchableSelect from '../components/SearchableSelect';
import { 
  LayoutDashboard, MapPin, Building2, Users, Gavel, 
  Download, FileSpreadsheet, Filter, ChevronUp, Sun, Moon 
} from 'lucide-react';

const Dashboard = () => {
  const [inventoryData, setInventoryData] = useState([]);
  const [filters, setFilters] = useState({ states: [], session_divisions: [], locations: [] });
  
  // FILTERS
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedSession, setSelectedSession] = useState('All Divisions');
  const [selectedLocation, setSelectedLocation] = useState('ALL_LOCATIONS');
  
  // UI STATES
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
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setDarkMode(true);
    }
  };

  // 1. Fetch Filters
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/filters', {
          params: { state: selectedState, session_division: selectedSession }
        });
        setFilters(res.data);
        if (res.data.session_divisions && !res.data.session_divisions.includes(selectedSession)) {
            setSelectedSession('All Divisions');
        }
        if (res.data.locations && !res.data.locations.includes(selectedLocation)) {
            setSelectedLocation('ALL_LOCATIONS');
        }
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

  // --- DOWNLOAD ---
  const downloadCSV = () => {
    if (inventoryData.length === 0) return;
    const headers = Object.keys(inventoryData[0]).join(",");
    const rows = inventoryData.map(row => Object.values(row).map(value => `"${value}"`).join(",")).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `court_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- CALCULATIONS ---
  const uniqueLocations = Array.from(new Map(inventoryData.map(item => [item['Location_Name'], item])).values());
  const totalCourts = uniqueLocations.reduce((sum, item) => sum + (item.Total_Courts || 0), 0);
  const regularCourts = uniqueLocations.reduce((sum, item) => sum + (item.Courts_Count || 0), 0);
  const familyCourts = uniqueLocations.reduce((sum, item) => sum + (item.Family_Courts || 0), 0);
  const tjoCourts = uniqueLocations.reduce((sum, item) => sum + (item.TJOs || 0), 0);
  const hardwareSummary = Object.values(inventoryData.reduce((acc, item) => {
    const key = item.Hardware_Item;
    if (!key) return acc;
    if (!acc[key]) acc[key] = { name: key, dist: 0, req: 0, bal: 0 };
    acc[key].dist += item.Distributed_Qty || 0;
    acc[key].req += item.Required_Qty || 0;
    acc[key].bal += item.Balance_Qty || 0;
    return acc;
  }, {}));

  const showDetailTable = selectedSession !== 'All Divisions' || selectedLocation !== 'ALL_LOCATIONS';
  const getActiveLocationText = () => {
    if (selectedLocation !== 'ALL_LOCATIONS') return selectedLocation;
    if (selectedSession !== 'All Divisions') return selectedSession;
    return selectedState === 'All States' ? 'Overall Summary' : selectedState;
  };

  return (
    <div className="min-h-screen font-sans transition-colors duration-300 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      
      {/* --- STICKY HEADER --- */}
      <div className="sticky top-0 z-40 shadow-sm border-b transition-all duration-300 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800">
        <div className="p-4 max-w-[1600px] mx-auto">
            
            {/* Top Row */}
            <div className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg text-white shadow-lg bg-blue-600 shadow-blue-600/20 dark:bg-blue-500 dark:shadow-blue-500/20">
                        <LayoutDashboard size={20} />
                    </div>
                    <div>
                        <h1 className="text-xl md:text-2xl font-black leading-none text-slate-800 dark:text-white">Court Inventory</h1>
                        <p className="hidden md:block text-xs font-bold uppercase tracking-wider mt-1 text-slate-400 dark:text-slate-500">Hardware Dashboard</p>
                        {!mobileFiltersOpen && (
                            <div className="md:hidden flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full mt-1 border self-start text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">
                                <MapPin size={10} /> {getActiveLocationText()}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Controls */}
                <div className="flex gap-2">
                    <button 
                        onClick={toggleDarkMode}
                        className="p-2 rounded-lg border transition-colors bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                        title="Toggle Theme"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    <button 
                        onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                        className="md:hidden p-2 rounded-lg border transition-colors bg-slate-100 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                    >
                        {mobileFiltersOpen ? <ChevronUp size={20}/> : <Filter size={20}/>}
                    </button>
                </div>
            </div>

            {/* Filter Row - THE FIX IS IN THIS LINE BELOW */}
            <div className={`mt-4 flex flex-col md:flex-row gap-3 items-center w-full transition-all duration-300 md:overflow-visible 
                ${mobileFiltersOpen ? 'max-h-[800px] opacity-100 pb-2 overflow-visible' : 'max-h-0 opacity-0 overflow-hidden md:max-h-none md:opacity-100 md:pb-0'}`}>
                
                <div className="w-full md:w-48 relative">
                    <SearchableSelect options={filters.states} value={selectedState} onChange={(val) => { setSelectedState(val); setSelectedSession('All Divisions'); }} placeholder="State"/>
                </div>
                <div className="w-full md:w-64 relative">
                    <SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={(val) => { setSelectedSession(val); setSelectedLocation('ALL_LOCATIONS'); }} placeholder="Session Division"/>
                </div>
                <div className="w-full md:w-64 relative">
                    <SearchableSelect options={filters.locations} value={selectedLocation} onChange={(val) => setSelectedLocation(val)} placeholder="Location"/>
                </div>
                <div className="w-full md:w-auto md:ml-auto">
                    <button onClick={downloadCSV} className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500">
                        <Download size={16} /> Report
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* --- CONTENT --- */}
      <div className="p-4 md:p-6 max-w-[1600px] mx-auto space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard title="Total Courts" value={totalCourts} icon={<Building2 size={18} />} color="blue" />
            <MetricCard title="Regular Cts" value={regularCourts} icon={<Gavel size={18} />} color="slate" />
            <MetricCard title="Family Cts" value={familyCourts} icon={<Users size={18} />} color="indigo" />
            <MetricCard title="TJOs" value={tjoCourts} icon={<MapPin size={18} />} color="emerald" />
        </div>

        <div>
            <h2 className="text-lg font-bold mb-4 px-2 text-slate-700 dark:text-slate-300">📦 Hardware Status</h2>
            {loading ? (
                <div className="text-center py-20 italic text-slate-400 dark:text-slate-500">Loading data...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {hardwareSummary.map((item) => <GlassCard key={item.name} title={item.name} distributed={item.dist} required={item.req} balance={item.bal} />)}
                </div>
            )}
        </div>

        {showDetailTable && !loading && (
            <div className="rounded-2xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 border">
                <div className="p-4 border-b flex flex-col md:flex-row gap-4 text-sm font-medium justify-between items-center bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <div className="flex gap-2 items-center">
                        <FileSpreadsheet size={18} className="text-slate-400 dark:text-slate-500"/>
                        <span>Detailed Records for: <span className="font-bold text-slate-900 dark:text-white">{selectedLocation === 'ALL_LOCATIONS' ? selectedSession : selectedLocation}</span></span>
                    </div>
                    <div className="text-xs px-2 py-1 rounded border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                        Showing {inventoryData.length} records
                    </div>
                </div>
                <div className="overflow-x-auto max-h-[500px]">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
                        <thead className="text-xs font-bold uppercase border-b sticky top-0 bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Item</th>
                                <th className="px-6 py-4 text-center">Req.</th>
                                <th className="px-6 py-4 text-center">Dist.</th>
                                <th className="px-6 py-4 text-center">Balance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {inventoryData.map((row, idx) => (
                                <tr key={idx} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="px-6 py-3 font-bold text-slate-800 dark:text-slate-200">{row.Location_Name}</td>
                                    <td className="px-6 py-3 text-xs">{row.Location_Type}</td>
                                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">{row.Hardware_Item}</td>
                                    <td className="px-6 py-3 text-center">{row.Required_Qty}</td>
                                    <td className="px-6 py-3 text-center">{row.Distributed_Qty}</td>
                                    <td className="px-6 py-3 text-center font-bold">
                                        <span className={`px-2 py-1 rounded-md ${row.Balance_Qty < 0 ? 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400' : row.Balance_Qty > 0 ? 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'text-slate-400 dark:text-slate-600'}`}>
                                            {row.Balance_Qty > 0 ? '+' : ''}{row.Balance_Qty}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, color }) => (
  <div className={`p-5 rounded-2xl shadow-sm flex flex-col justify-between cursor-default transform transition-all duration-300 hover:-translate-y-1 hover:shadow-lg bg-white border border-${color}-100 hover:border-${color}-300 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-${color}-500`}>
    <div className={`self-start p-2 rounded-lg mb-2 bg-${color}-50 text-${color}-600 dark:bg-${color}-900/30 dark:text-${color}-400`}>{icon}</div>
    <div>
        <div className="text-3xl font-black text-slate-800 dark:text-white">{value}</div>
        <div className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500">{title}</div>
    </div>
  </div>
);

export default Dashboard;