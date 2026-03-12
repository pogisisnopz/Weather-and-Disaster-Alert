'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Search, Filter } from 'lucide-react';

export default function HistoryPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      // For now, let's mock initial data since we don't have a DB yet
      setLogs([
        { id: 1, location_name: 'Manila', temp: 28, description: 'Clear sky', created_at: new Date().toISOString() },
        { id: 2, location_name: 'Cebu', lat: 10.3157, lon: 123.8854, temp: 30, description: 'Partly cloudy', created_at: new Date().toISOString() },
      ]);
    } catch (error) {
      console.error('Failed to fetch logs', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
            <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-black uppercase tracking-widest mb-4">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter">
               WEATHER <span className="text-blue-500">ARCHIVE</span>
            </h1>
            <p className="text-slate-400 font-medium mt-2">Historical data tracking for real-time analysis.</p>
        </div>

        <div className="bg-slate-900/50 rounded-3xl border border-white/5 overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                        type="text" 
                        placeholder="Search locations..." 
                        className="w-full bg-slate-800 border-none rounded-2xl py-3 pl-12 pr-6 text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button className="flex-1 md:flex-none px-6 py-3 bg-slate-800 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest hover:bg-slate-700 transition-all">
                        <Filter className="w-4 h-4" /> Filter
                    </button>
                    <button className="flex-1 md:flex-none px-6 py-3 bg-blue-600 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all">
                        Export CSV
                    </button>
                </div>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-white/[0.01]">
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Index</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Location</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Condition</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Temperature</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                                <td className="px-8 py-6">
                                    <span className="text-xs font-black text-slate-600">#{log.id.toString().padStart(4, '0')}</span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">{log.location_name}</div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-bold text-slate-400 capitalize">{log.description}</span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="text-xl font-black text-white">{log.temp}°C</div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                        <Clock className="w-3 h-3" />
                                        {new Date(log.created_at).toLocaleString()}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>

             {logs.length === 0 && !loading && (
                 <div className="py-20 text-center">
                    <p className="font-black uppercase tracking-widest text-[10px] text-slate-600">Database Empty</p>
                 </div>
             )}
        </div>
      </div>
    </div>
  );
}
