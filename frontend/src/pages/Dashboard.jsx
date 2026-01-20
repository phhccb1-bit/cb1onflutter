import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NeuCard from '../components/NeuCard';
import SearchableSelect from '../components/SearchableSelect';
import { 
  LayoutDashboard, MapPin, Building2, Users, Gavel, 
  Download, Filter, Sun, Moon, ChevronRight, Lock, Upload, X, ShieldAlert 
} from 'lucide-react';
import { MagicCard } from '../components/MagicCard';
import { HyperText } from '../components/HyperText';

const Dashboard = () => {
  // --- AUTH STATES ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  
  // --- UPLOAD SECURITY STATES ---
  const [showUploadAuth, setShowUploadAuth] = useState(false);
  const [uploadPasswordInput, setUploadPasswordInput] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  // --- DASHBOARD STATES ---
  const [inventoryData, setInventoryData] = useState([]);
  const [filters, setFilters] = useState({ states: [], session_divisions: [], locations: [] });
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedSession, setSelectedSession] = useState('All Divisions');
  const [selectedLocation, setSelectedLocation] = useState('ALL_LOCATIONS');
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // --- MAIN LOGIN HANDLER ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "DCHInv2026") {
      setIsAuthenticated(true);
    } else {
      alert("Incorrect Access Key");
    }
  };

  // --- UPLOAD SECURITY HANDLER ---
  const handleUploadAuth = (e) => {
    e.preventDefault();
    if (uploadPasswordInput === "Jango#875") {
      setShowUploadAuth(false);
      setUploadPasswordInput('');
      setShowUpload(true);
    } else {
      alert("⛔ Access Denied: Incorrect Admin Password");
    }
  };

  // --- FILE UPLOAD HANDLER ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/upload', formData);
      alert("✅ Success: Data source updated. Reloading...");
      window.location.reload(); 
    } catch (error) {
      alert("Upload Failed: " + error.message);
    } finally {
      setUploading(false);
      setShowUpload(false);
    }
  };

  // --- THEME & DATA FETCHING ---
  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    document.documentElement.classList.toggle('dark');
    localStorage.theme = newMode ? 'dark' : 'light';
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchFilters = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/filters', {
          params: { state: selectedState, session_division: selectedSession }
        });
        setFilters(res.data || { states: [], session_divisions: [], locations: [] });
      } catch (error) { console.error("Filter Error:", error); }
    };
    fetchFilters();
  }, [selectedState, selectedSession, isAuthenticated]); 

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    axios.get('http://127.0.0.1:8000/api/inventory', {
      params: { state: selectedState, session_division: selectedSession, location: selectedLocation }
    })
    .then(res => { setInventoryData(res.data || []); setLoading(false); })
    .catch(err => { console.error("Data Error:", err); setLoading(false); });
  }, [selectedState, selectedSession, selectedLocation, isAuthenticated]);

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

  // --- CALCULATIONS ---
  const data = inventoryData || [];
  const uniqueLocationMap = Array.from(new Map(data.map(item => [item['Location_Name'], item])).values());
  
  const stats = {
    total: uniqueLocationMap.reduce((sum, item) => sum + (Number(item.Total_Courts) || 0), 0),
    reg: uniqueLocationMap.reduce((sum, item) => sum + (Number(item.Courts_Count) || 0), 0),
    fam: uniqueLocationMap.reduce((sum, item) => sum + (Number(item.Family_Courts) || 0), 0),
    tjo: uniqueLocationMap.reduce((sum, item) => sum + (Number(item.TJOs) || 0), 0)
  };

  const hardwareSummary = Object.values(data.reduce((acc, item) => {
    const key = item.Hardware_Item;
    if (!key) return acc;
    if (!acc[key]) acc[key] = { name: key, dist: 0, req: 0, bal: 0 };
    acc[key].dist += Number(item.Distributed_Qty) || 0;
    acc[key].req += Number(item.Required_Qty) || 0;
    acc[key].bal += Number(item.Balance_Qty) || 0;
    return acc;
  }, {}));

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#eef0f4] dark:bg-[#1a1f2c] transition-colors duration-500">
        <div className="w-full max-w-sm p-8 rounded-[40px] neu-flat text-center space-y-8 animate-in fade-in zoom-in-95">
          <div className="w-24 h-24 mx-auto rounded-3xl neu-pressed flex items-center justify-center text-blue-500"><Lock size={44} /></div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Access Locked</h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mt-2">DCH Inventory Management</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              placeholder="Enter Access Key"
              className="w-full neu-pressed p-4 rounded-2xl bg-transparent outline-none font-bold text-center text-slate-700 dark:text-white"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            <button type="submit" className="w-full p-4 rounded-2xl bg-blue-600 text-white font-black hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/30">
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#eef0f4] dark:bg-[#1a1f2c] transition-colors duration-500">
      
      {/* --- MOBILE STICKY BREADCRUMB (Updated with Actions) --- */}
      <div className="md:hidden sticky top-0 z-50 w-full p-2 bg-[#eef0f4]/80 dark:bg-[#1a1f2c]/80 backdrop-blur-md border-b border-white/20">
        <div className="p-3 rounded-xl neu-flat flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <MapPin size={14} className="text-blue-500 shrink-0" />
            <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 truncate">
              {selectedLocation === 'ALL_LOCATIONS' ? selectedSession : selectedLocation}
            </span>
          </div>
          <div className="flex gap-2">
            {/* Added: Upload Button (Triggers Security Check) */}
            <button onClick={() => setShowUploadAuth(true)} className="p-2 rounded-lg neu-flat text-emerald-600">
              <Upload size={14} />
            </button>
            {/* Added: Download Report Button */}
            <button onClick={downloadCSV} className="p-2 rounded-lg neu-flat text-blue-500">
              <Download size={14} />
            </button>
            
            <button onClick={toggleDarkMode} className="p-2 rounded-lg neu-flat text-slate-500 dark:text-yellow-400">
              {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="p-2 rounded-lg neu-flat text-slate-500"><Filter size={14}/></button>
          </div>
        </div>
        {mobileFiltersOpen && (
          <div className="mt-2 flex flex-col gap-3 p-2 animate-in slide-in-from-top-2 bg-[#eef0f4] dark:bg-[#1a1f2c] rounded-2xl shadow-xl">
             <SearchableSelect options={filters.states} value={selectedState} onChange={setSelectedState} placeholder="State" />
             <SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={setSelectedSession} placeholder="Division" />
             <SearchableSelect options={filters.locations} value={selectedLocation} onChange={setSelectedLocation} placeholder="Location" />
          </div>
        )}
      </div>

      {/* --- LAYER 1: ADMIN PASSWORD CHECK --- */}
      {showUploadAuth && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm p-8 rounded-[40px] neu-flat relative text-center space-y-6">
            <button onClick={() => setShowUploadAuth(false)} className="absolute top-6 right-6 p-2 rounded-xl neu-flat text-slate-400 hover:text-red-500"><X size={20}/></button>
            <div className="w-16 h-16 mx-auto rounded-2xl neu-pressed flex items-center justify-center text-red-500">
              <ShieldAlert size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white">Admin Authorization</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Restricted Action</p>
            </div>
            <form onSubmit={handleUploadAuth} className="space-y-4">
              <input 
                type="password" 
                placeholder="Enter Admin Password"
                className="w-full neu-pressed p-4 rounded-2xl bg-transparent outline-none font-bold text-center text-slate-700 dark:text-white placeholder:text-slate-300"
                value={uploadPasswordInput}
                onChange={(e) => setUploadPasswordInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="w-full p-4 rounded-2xl bg-slate-800 dark:bg-white dark:text-slate-900 text-white font-black hover:scale-[1.02] transition-transform">
                Verify
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- LAYER 2: UPLOAD OVERLAY --- */}
      {showUpload && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in zoom-in-95">
          <div className="w-full max-w-md p-8 rounded-[40px] neu-flat relative">
            <button onClick={() => setShowUpload(false)} className="absolute top-6 right-6 p-2 rounded-xl neu-flat text-slate-400 hover:text-red-500"><X size={20}/></button>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl neu-pressed flex items-center justify-center text-emerald-500"><Upload size={32}/></div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Update Data Source</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Select "data.xlsx" to update records.</p>
              <input type="file" accept=".xlsx" onChange={handleFileUpload} className="hidden" id="fileInput" />
              <label htmlFor="fileInput" className="mt-6 block w-full p-4 rounded-2xl bg-emerald-600 text-white font-black cursor-pointer hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20">
                {uploading ? "Updating..." : "Choose Excel File"}
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-10">
        
        {/* --- DESKTOP HEADER --- */}
        <div className="hidden md:flex p-6 rounded-3xl neu-flat flex-col space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-6">
               <div className="p-4 rounded-3xl neu-pressed text-blue-500"><LayoutDashboard size={32}/></div>
               <div>
                 <h1 className="text-4xl md:text-5xl font-light text-slate-800 dark:text-white tracking-tight">Court <span className="font-black text-blue-600">Inventory</span></h1>
                 <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-400 mt-1">Hardware Management</p>
               </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowUploadAuth(true)} className="p-4 rounded-2xl neu-flat text-emerald-600 hover:scale-105 transition-all"><Upload size={20}/></button>
              <button onClick={downloadCSV} className="p-4 rounded-2xl neu-flat text-blue-500 hover:scale-105 transition-all"><Download size={20}/></button>
              <button onClick={toggleDarkMode} className="p-4 rounded-2xl neu-flat text-slate-500 dark:text-yellow-400 hover:scale-105 transition-all">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 p-4 rounded-2xl neu-pressed">
             <div className="space-y-1">
               <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">State</label>
               <SearchableSelect options={filters.states} value={selectedState} onChange={setSelectedState} placeholder="Select State" />
             </div>
             <div className="space-y-1">
               <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Division</label>
               <SearchableSelect options={filters.session_divisions} value={selectedSession} onChange={setSelectedSession} placeholder="Select Division" />
             </div>
             <div className="space-y-1">
               <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Location</label>
               <SearchableSelect options={filters.locations} value={selectedLocation} onChange={setSelectedLocation} placeholder="Select Location" />
             </div>
          </div>
        </div>

        {/* --- METRICS --- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Total Courts" value={stats.total} icon={<Building2 size={20}/>} color="blue" />
          <MetricCard title="Regular Cts" value={stats.reg} icon={<Gavel size={20}/>} color="slate" />
          <MetricCard title="Family Cts" value={stats.fam} icon={<Users size={20}/>} color="indigo" />
          <MetricCard title="TJOs" value={stats.tjo} icon={<MapPin size={20}/>} color="emerald" />
        </div>

        {/* --- HARDWARE CARDS --- */}
        <div className="space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-2 flex items-center gap-2">
            📦 Hardware Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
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
  <MagicCard 
    className="p-6 h-36 hover:scale-[1.02] transition-transform duration-300 shadow-lg dark:shadow-none"
    gradientColor={`var(--${color}-500)`} // Optional: dynamic gradient based on color
  >
    <div className="flex flex-col justify-between h-full">
      <div className={`p-2 rounded-xl bg-white/50 dark:bg-white/5 self-start text-${color}-500 backdrop-blur-sm`}>
        {icon}
      </div>
      <div>
        <div className="text-3xl font-light text-slate-800 dark:text-white leading-none">{value}</div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">{title}</div>
      </div>
    </div>
  </MagicCard>
);

export default Dashboard;