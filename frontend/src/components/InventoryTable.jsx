import React from 'react';

const InventoryTable = ({ data, isUpdating }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-10 text-slate-500 font-bold">
        No records found matching your filters.
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto transition-opacity duration-200 ${isUpdating ? 'opacity-50' : 'opacity-100'}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-slate-400 text-[11px] uppercase tracking-widest border-b border-slate-200">
            <th className="p-4">Location</th>
            <th className="p-4">Hardware Item</th>
            <th className="p-4 text-center">Required</th>
            <th className="p-4 text-center">Distributed</th>
            <th className="p-4 text-center">Balance</th>
          </tr>
        </thead>
        <tbody className="text-slate-700 font-medium">
          {data.map((row, idx) => (
            <tr key={idx} className="border-b border-slate-100 hover:bg-white/50 transition-colors">
              <td className="p-4 text-sm">{row.Location_Name}</td>
              <td className="p-4 text-sm font-bold text-slate-800">{row.Hardware_Item}</td>
              <td className="p-4 text-center">{row.Required_Qty}</td>
              <td className="p-4 text-center text-emerald-600">{row.Distributed_Qty}</td>
              <td className={`p-4 text-center font-bold ${row.Balance_Qty < 0 ? 'text-red-500' : 'text-orange-500'}`}>
                {row.Balance_Qty}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryTable;