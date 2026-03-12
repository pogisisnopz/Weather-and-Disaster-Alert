'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, ShieldCheck, RefreshCcw } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
           <div className="space-y-2">
            <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-black uppercase tracking-widest mb-4">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-blue-500">
               PAGASA <span className="text-white">BULLETINS</span>
            </h1>
            <p className="text-slate-400 font-medium">Nationwide weather disturbances and disaster advisories.</p>
           </div>
           
           <div className="flex gap-3">
              <button 
                onClick={fetchAlerts}
                className="px-6 py-3 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-2 font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
              >
                  <RefreshCcw className="w-4 h-4" />
                  Refresh
              </button>
              <div className="px-6 py-3 bg-blue-600 rounded-2xl flex items-center gap-2 font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20">
                  <ShieldCheck className="w-4 h-4" />
                  Verified
              </div>
           </div>
        </div>

        {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1,2,3].map(i => (
                    <div key={i} className="h-64 bg-slate-900 rounded-3xl" />
                ))}
             </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alerts.length > 0 ? alerts.map((alert, i) => (
              <div 
                key={i} 
                className={`group relative overflow-hidden bg-slate-900 rounded-3xl p-8 border-2 transition-all duration-500 hover:scale-[1.02] ${
                   alert.severity_color === 'red' ? 'border-red-500/50 hover:bg-red-950/20' : 
                   alert.severity_color === 'orange' ? 'border-orange-500/50 hover:bg-orange-950/20' : 
                   'border-blue-500/50 hover:bg-blue-950/20'
                }`}
              >
                <div className={`absolute top-0 right-0 px-4 py-2 rounded-bl-2xl font-black text-[10px] uppercase tracking-widest ${
                   alert.severity_color === 'red' ? 'bg-red-500 text-white' : 
                   alert.severity_color === 'orange' ? 'bg-orange-500 text-white' : 
                   'bg-blue-500 text-white'
                }`}>
                   {alert.type}
                </div>

                <div className="space-y-4 pt-4">
                    <div className={`text-xs font-black uppercase tracking-[0.2em] mb-2 ${
                        alert.severity_color === 'red' ? 'text-red-400' : 
                        alert.severity_color === 'orange' ? 'text-orange-400' : 
                        'text-blue-400'
                    }`}>
                        {alert.level || 'Advisory'}
                    </div>
                    <h2 className="text-2xl font-black leading-none group-hover:text-blue-400 transition-colors">
                        {alert.title}
                    </h2>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">
                        {alert.description}
                    </p>
                    
                    <div className="pt-6 mt-6 border-t border-slate-800">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">Affected Areas</span>
                        <div className="flex flex-wrap gap-2">
                            {alert.affected_areas?.map((area: string, j: number) => (
                                <span key={j} className="text-[10px] font-bold px-2.5 py-1 bg-slate-800 rounded-md text-slate-300">
                                    {area}
                                </span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="mt-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                        Logged: {new Date(alert.created_at).toLocaleString()}
                    </div>
                </div>
              </div>
            )) : (
                <div className="col-span-full py-32 text-center text-slate-500">
                     <AlertTriangle className="w-16 h-16 mx-auto mb-6 text-slate-800" />
                     <h3 className="text-2xl font-black text-slate-700">NO ACTIVE ALERTS</h3>
                     <p className="font-bold uppercase tracking-widest text-[10px] mt-2">All sectors clear under continuous monitoring</p>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
