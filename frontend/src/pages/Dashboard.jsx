import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GlassCard from '../components/GlassCard';
import { LayoutDashboard, MapPin, Building2, Users, Gavel } from 'lucide-react';

const Dashboard = () => {
  const [inventoryData, setInventoryData] = useState([]);
  const [filters, setFilters] = useState({ states: [], locations: [] });
  
  // DEFAULT STATES MATCHING BACKEND
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedLocation, setSelectedLocation] = useState('ALL_LOCATIONS');
  
  const [loading, setLoading] = useState(true);

  // 1. Fetch Filters
  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/filters?state=${selectedState}`)
      .then(res => {
        setFilters(res.data);
        // If current location selection isn't valid for new state, reset to ALL
        if (!res.data.locations.includes(selectedLocation)) {
            setSelectedLocation('ALL_LOCATIONS');
        }
      })
      .catch(err => console.error("Filter Error:", err));
  }, [selectedState]);

  // 2. Fetch Data
  useEffect(() => {
    setLoading(true);
    axios.get('http://127.0.0.1:8000/api/inventory', {
      params: { state: selectedState, location: selectedLocation }
    })
    .then(res => {
        setInventoryData(res.data);
        setLoading(false);
    })
    .catch(err => {
        console.error("Data Error:", err);
        setLoading(false);
    });
  }, [selectedState, selectedLocation]);

  // --- CALCULATIONS ---
  // Deduplicate locations to prevent overcounting courts
  const uniqueLocations = Array.from(new Map(inventoryData.map(item => [item['Location_Name'], item])).values());
  
  const totalCourts = uniqueLocations.reduce((sum, item) => sum + (item.Total_Courts || 0), 0);
  const regularCourts = uniqueLocations.reduce((sum, item) => sum + (item.Courts_Count || 0), 0);
  const familyCourts = uniqueLocations.reduce((sum, item) => sum + (item.Family_Courts || 0), 0);
  const tjoCourts = uniqueLocations.reduce((sum, item) => sum + (item.TJOs || 0), 0);

  // Aggregate Hardware Items
  const hardwareSummary = Object.values(inventoryData.reduce((acc, item) => {
    const key = item.Hardware_Item;
    if (!key) return acc;
    if (!acc[key]) acc[key] = { name: key, dist: 0, req: 0, bal: 0 };
    
    acc[key].dist += item.Distributed_Qty || 0;
    acc[key].req += item.Required_Qty || 0;
    acc[key].bal += item.Balance_Qty || 0;
    return acc;
  }, {}));

  const locationMeta = inventoryData.length > 0 ? inventoryData[0] : {};

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-600/20">
                <LayoutDashboard size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-black text-slate-800">Court Inventory</h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hardware Dashboard</p>
            </div>
        </div>

        {/* CONTROLS */}
        <div className="flex gap-3 mt-4 md:mt-0">
          <select 
            className="px-4 py-2 bg-slate-100 rounded-lg font-medium text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
          >
            {filters.states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select 
            className="px-4 py-2 bg-slate-100 rounded-lg font-medium text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
          >
            {filters.locations.map(l => (
              <option key={l} value={l}>
                {l === 'ALL_LOCATIONS' ? '📊 Overall Summary' : l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <MetricCard title="Total Courts" value={totalCourts} icon={<Building2 size={18} />} color="blue" />
        <MetricCard title="Regular Cts" value={regularCourts} icon={<Gavel size={18} />} color="slate" />
        <MetricCard title="Family Cts" value={familyCourts} icon={<Users size={18} />} color="indigo" />
        <MetricCard title="TJOs" value={tjoCourts} icon={<MapPin size={18} />} color="emerald" />
      </div>

      {/* HARDWARE GRID */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-slate-700 mb-4 px-2">📦 Hardware Status</h2>
        
        {loading ? (
            <div className="text-center py-20 text-slate-400 italic">Loading data...</div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {hardwareSummary.map((item) => (
                    <GlassCard 
                        key={item.name} 
                        title={item.name} 
                        distributed={item.dist} 
                        required={item.req} 
                        balance={item.bal} 
                    />
                ))}
            </div>
        )}
      </div>

      {/* DETAIL TABLE (Visible only when specific location selected) */}
      {selectedLocation !== 'ALL_LOCATIONS' && !loading && (
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-4 text-sm text-slate-600 font-medium">
                 <span>Location Type: <span className="text-slate-900">{locationMeta.Location_Type}</span></span>
            </div>
            <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b">
                    <tr>
                        <th className="px-6 py-4">Item</th>
                        <th className="px-6 py-4">Required</th>
                        <th className="px-6 py-4">Distributed</th>
                        <th className="px-6 py-4">Balance</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {inventoryData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-6 py-3 font-medium text-slate-900">{row.Hardware_Item}</td>
                            <td className="px-6 py-3">{row.Required_Qty}</td>
                            <td className="px-6 py-3">{row.Distributed_Qty}</td>
                            <td className={`px-6 py-3 font-bold ${row.Balance_Qty < 0 ? 'text-red-500' : 'text-green-600'}`}>
                                {row.Balance_Qty > 0 ? '+' : ''}{row.Balance_Qty}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}
    </div>
  );
};

const MetricCard = ({ title, value, icon, color }) => (
  <div className={`bg-white p-5 rounded-2xl border border-${color}-100 shadow-sm flex flex-col justify-between`}>
    <div className={`self-start p-2 rounded-lg bg-${color}-50 text-${color}-600 mb-2`}>{icon}</div>
    <div>
        <div className="text-3xl font-black text-slate-800">{value}</div>
        <div className="text-xs font-bold text-slate-400 uppercase">{title}</div>
    </div>
  </div>
);

export default Dashboard;