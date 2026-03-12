'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Wind, Droplets, MapPin, AlertTriangle, History, Navigation, Activity, PhoneCall, ShieldAlert, X, ChevronDown, ChevronUp } from 'lucide-react';

const WeatherMap = dynamic(() => import('./WeatherMap'), { ssr: false });

export default function WeatherDashboard() {
  const [lat, setLat] = useState(14.5995);
  const [lon, setLon] = useState(120.9842);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cityMarkers, setCityMarkers] = useState<any[]>([]);
  const [showEmergency, setShowEmergency] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const fetchWeather = useCallback(async (targetLat: number, targetLon: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/city-weather?lat=${targetLat}&lon=${targetLon}`);
      const data = await res.json();
      setWeatherData(data);
      setLat(targetLat);
      setLon(targetLon);
    } catch (error) {
      console.error('Failed to fetch weather', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCityMarkers = async () => {
    const cities = [
      { name: "Manila", lat: 14.5995, lon: 120.9842 },
      { name: "Cebu", lat: 10.3157, lon: 123.8854 },
      { name: "Davao", lat: 7.1907, lon: 125.4553 },
      { name: "Baguio", lat: 16.4023, lon: 120.5960 },
      { name: "Legazpi", lat: 13.1391, lon: 123.7438 }
    ];

    const results = await Promise.all(cities.map(async (city) => {
      try {
        const res = await fetch(`/api/city-weather?lat=${city.lat}&lon=${city.lon}`);
        const data = await res.json();
        return { ...city, temp: data.main.temp, icon: data.weather[0].icon };
      } catch {
        return { ...city, temp: 0, icon: '01d' };
      }
    }));
    setCityMarkers(results);
  };

  useEffect(() => {
    fetchWeather(lat, lon);
    fetchCityMarkers();
    
    const interval = setInterval(() => {
        fetchWeather(lat, lon);
        fetchCityMarkers();
    }, 300000); 
    
    return () => clearInterval(interval);
  }, [fetchWeather]);

  const handleDetect = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        fetchWeather(pos.coords.latitude, pos.coords.longitude);
      });
    }
  };

  const emergencyNumbers = [
    { label: "National Emergency", phone: "911", icon: <ShieldAlert className="w-5 h-5 text-red-500" /> },
    { label: "NDRRMC", phone: "02-8911-1406", icon: <AlertTriangle className="w-5 h-5 text-orange-500" /> },
    { label: "Red Cross", phone: "143", icon: <Activity className="w-5 h-5 text-red-600" /> },
    { label: "PAGASA", phone: "02-8284-0800", icon: <Wind className="w-5 h-5 text-blue-500" /> },
    { label: "Philippine Coast Guard", phone: "02-8527-8481", icon: <Droplets className="w-5 h-5 text-blue-700" /> }
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <WeatherMap lat={lat} lon={lon} onLocationClick={fetchWeather} cityData={cityMarkers} />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 p-2 md:p-6 pointer-events-none h-full flex flex-col items-center md:items-end justify-end md:justify-start overflow-hidden">
        
        {/* Mobile Toggle Handle */}
        <div className="md:hidden pointer-events-auto w-full flex justify-center mb-2">
            <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="bg-white/90 backdrop-blur-md px-6 py-2 rounded-full shadow-lg border border-white/20 flex items-center gap-2 text-slate-900 font-black text-[10px] uppercase tracking-widest"
            >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                {isExpanded ? 'Hide Details' : 'Show Weather Dashboard'}
            </button>
        </div>

        <div className={`w-full max-w-full md:max-w-sm pointer-events-auto transition-all duration-500 ease-in-out transform ${isExpanded ? 'translate-y-0 opacity-100' : 'translate-y-[90%] md:translate-y-0 opacity-100 md:opacity-100'}`}>
          
          {/* Main Dashboard Widget */}
          <div className="bg-white/95 backdrop-blur-md rounded-[32px] md:rounded-3xl shadow-2xl p-5 md:p-6 text-slate-900 border border-white/20 mb-4 overflow-y-auto max-h-[70vh] md:max-h-none scrollbar-hide relative group">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-5">
               <div>
                  <h1 className="text-lg md:text-xl font-black text-blue-600 tracking-tight leading-none uppercase">WEATHER & ALERT</h1>
                  <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Satellite Network v3.0</p>
               </div>
               <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 border border-green-200 rounded-full">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-[9px] font-black text-green-700 uppercase">Live</span>
               </div>
            </div>

            {loading && !weatherData ? (
              <div className="flex flex-col items-center py-20">
                <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-black text-xs uppercase tracking-widest">Scanning Satellite...</p>
              </div>
            ) : weatherData && (
              <>
                {/* DISASTER ALERTS */}
                <div className="space-y-3 mb-6">
                  {weatherData.alerts && weatherData.alerts.length > 0 ? weatherData.alerts.map((alert: any, i: number) => (
                    <div 
                      key={i} 
                      className={`p-4 rounded-2xl border-l-[6px] shadow-sm ${
                        alert.severity_color === 'red' ? 'bg-red-50 border-red-500 text-red-900' : 
                        alert.severity_color === 'orange' ? 'bg-orange-50 border-orange-500 text-orange-900' : 
                        'bg-blue-50 border-blue-500 text-blue-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-black text-xs mb-1 uppercase tracking-wider">
                        <AlertTriangle className={`w-4 h-4 ${alert.severity_color === 'red' ? 'animate-bounce' : ''}`} />
                        {alert.type} {alert.level}
                      </div>
                      <p className="text-xs font-bold leading-relaxed">{alert.description}</p>
                    </div>
                  )) : (
                    <div className="py-2 px-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2">
                        <ShieldAlert className="w-3 h-3 text-blue-500" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Continuous real-time monitoring: Safe</span>
                    </div>
                  )}
                </div>

                {/* Weather Info */}
                <div className="flex justify-between items-end mb-6">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tighter flex items-center gap-2">
                            {weatherData.name}
                            <MapPin className="w-5 h-5 text-blue-500" />
                        </h2>
                        <div className="flex gap-2 mt-2">
                            <span className="text-[10px] font-black text-white bg-blue-600 px-2.5 py-1 rounded-lg shadow-sm uppercase tracking-wider">Verified</span>
                            <span className="text-[10px] font-black text-slate-400 border border-slate-200 px-2.5 py-1 rounded-lg uppercase tracking-wider">Updated Now</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <div className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
                            {Math.round(weatherData.main.temp)}°
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 mr-1">Celsius</span>
                    </div>
                </div>

                {/* Condition Icon */}
                <div className="bg-gradient-to-br from-slate-50 to-white p-4 rounded-3xl border border-slate-100 shadow-inner flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <img 
                            src={`http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`} 
                            className="w-20 h-20 -my-4 drop-shadow-xl"
                            alt="Weather"
                        />
                        <div>
                            <div className="text-sm font-black text-slate-800 capitalize leading-none mb-1">{weatherData.weather[0].description}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sky Conditions</div>
                        </div>
                    </div>
                    <Activity className="w-6 h-6 text-blue-500/20" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Droplets className="w-4 h-4 text-blue-500" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Humidity</span>
                        </div>
                        <div className="text-xl font-black text-slate-800">{weatherData.main.humidity}%</div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Wind className="w-4 h-4 text-teal-500" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Wind</span>
                        </div>
                        <div className="text-xl font-black text-slate-800">{Math.round(weatherData.wind.speed * 3.6)} <span className="text-xs uppercase">kph</span></div>
                    </div>
                </div>

                {/* Hourly */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-4 px-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">24H Forecast</span>
                        <div className="flex-1 border-b border-dashed border-slate-200 mx-3"></div>
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Live Feed</span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-1 px-1">
                        {weatherData.hourly?.map((h: any, i: number) => (
                            <div key={i} className="flex flex-col items-center min-w-[60px] p-3 rounded-2xl border border-slate-100 bg-white hover:bg-blue-50 transition-all shadow-sm">
                                <span className="text-[9px] font-black text-slate-400 uppercase">{h.time}</span>
                                <img src={`http://openweathermap.org/img/wn/${h.icon}.png`} className="w-10 h-10 my-1" />
                                <span className="text-sm font-black text-slate-800">{h.temp}°</span>
                                {h.precipitation_probability > 0 && (
                                    <span className="text-[8px] font-black text-blue-500 mt-1">{h.precipitation_probability}%</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100">
                    <button onClick={handleDetect} className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 transition-colors group">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                            <Navigation className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 group-hover:text-slate-800">Target</span>
                    </button>
                    <a href="/alerts" className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 transition-colors group">
                        <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all shadow-sm">
                            <AlertTriangle className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 group-hover:text-slate-800">Alerts</span>
                    </a>
                    <a href="/history" className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 transition-colors group">
                        <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                            <History className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 group-hover:text-slate-800">Archive</span>
                    </a>
                </div>
              </>
            )}
            
            {/* EMERGENCY CALL */}
            <button 
                onClick={() => setShowEmergency(true)}
                className="w-full mt-5 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-xl shadow-red-200 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
                <PhoneCall className="w-5 h-5 animate-pulse" /> Emergency Call
            </button>
          </div>
          
          <div className="hidden md:block mt-3 text-[10px] text-white/40 font-black uppercase tracking-[0.4em] text-center w-full">
               GLOBAL POSITIONING SYSTEM // PAGASA.GOV.PH
          </div>
        </div>
      </div>

      {/* EMERGENCY MODAL */}
      {showEmergency && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowEmergency(false)}></div>
           <div className="relative bg-white w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="bg-red-600 p-8 text-center relative overflow-hidden">
                 <button 
                    onClick={() => setShowEmergency(false)}
                    className="absolute top-6 right-6 p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors"
                 >
                    <X className="w-5 h-5 text-white" />
                 </button>
                 <div className="bg-white/20 w-16 h-16 rounded-3xl mx-auto flex items-center justify-center mb-4">
                    <PhoneCall className="w-8 h-8 text-white" />
                 </div>
                 <h2 className="text-2xl font-black text-white tracking-tighter mb-1 uppercase italic">Emergency Hotlines</h2>
                 <p className="text-red-100 font-bold text-[10px] uppercase tracking-widest">Tap to dial immediately</p>
              </div>

              <div className="p-6 space-y-2">
                 {emergencyNumbers.map((item, idx) => (
                    <a 
                      key={idx}
                      href={`tel:${item.phone}`}
                      className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-all group active:scale-[0.98]"
                    >
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                             {item.icon}
                          </div>
                          <div>
                             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</div>
                             <div className="text-lg font-black text-slate-800 tracking-tight">{item.phone}</div>
                          </div>
                       </div>
                       <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                          <Navigation className="w-4 h-4 rotate-90" />
                       </div>
                    </a>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
