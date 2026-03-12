'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Wind, Droplets, Thermometer, MapPin, AlertTriangle, History, Navigation, Activity } from 'lucide-react';

const WeatherMap = dynamic(() => import('./WeatherMap'), { ssr: false });

export default function WeatherDashboard() {
  const [lat, setLat] = useState(14.5995);
  const [lon, setLon] = useState(120.9842);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cityMarkers, setCityMarkers] = useState<any[]>([]);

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
    }, 300000); // 5 min
    
    return () => clearInterval(interval);
  }, [fetchWeather]);

  const handleDetect = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        fetchWeather(pos.coords.latitude, pos.coords.longitude);
      });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white overflow-hidden">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <WeatherMap lat={lat} lon={lon} onLocationClick={fetchWeather} cityData={cityMarkers} />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 p-4 pointer-events-none h-full flex flex-col items-end">
        <div className="w-full max-w-sm pointer-events-auto transition-all duration-300">
          
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-6 text-slate-900 border border-white/20">
            <div className="flex justify-between items-center mb-4">
               <div>
                  <h1 className="text-xl font-black text-blue-600 tracking-tight leading-none">WEATHER & ALERT</h1>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Real-time Satellite Data</p>
               </div>
               <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-100 border border-green-200 rounded-full">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                  <span className="text-[10px] font-black text-green-700 uppercase">Live</span>
               </div>
            </div>

            {loading && !weatherData ? (
              <div className="flex flex-col items-center py-10">
                <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">Fetching real-time data...</p>
              </div>
            ) : weatherData && (
              <>
                {/* Alerts Section */}
                <div className="space-y-3 mb-6">
                  {weatherData.alerts?.map((alert: any, i: number) => (
                    <div 
                      key={i} 
                      className={`p-3 rounded-xl border-l-4 animate-in fade-in slide-in-from-top-2 duration-500 ${
                        alert.severity_color === 'red' ? 'bg-red-50 border-red-500 text-red-900' : 
                        alert.severity_color === 'orange' ? 'bg-orange-50 border-orange-500 text-orange-900' : 
                        'bg-blue-50 border-blue-500 text-blue-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-black text-xs mb-1">
                        <AlertTriangle className="w-4 h-4" />
                        {alert.type} {alert.level}
                      </div>
                      <p className="text-xs font-medium leading-relaxed">{alert.description}</p>
                    </div>
                  ))}
                </div>

                {/* Weather Main Info */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-1">
                            {weatherData.name}
                            <MapPin className="w-4 h-4 text-slate-400" />
                        </h2>
                        <span className="text-xs font-bold text-blue-500 uppercase px-2 py-0.5 bg-blue-50 rounded-md border border-blue-100">
                           {weatherData.is_simulated ? 'Backup Mode' : '✓ Verified Source'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex flex-col items-center">
                        <img 
                            src={`http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`} 
                            className="w-20 h-20 -my-4 drop-shadow-xl"
                            alt="Weather"
                        />
                        <span className="text-sm font-black text-slate-600 capitalize">{weatherData.weather[0].main}</span>
                    </div>
                    <div className="text-6xl font-black text-slate-800 tracking-tighter drop-shadow-sm">
                        {Math.round(weatherData.main.temp)}°
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                            <Droplets className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Humidity</span>
                        </div>
                        <div className="text-lg font-black text-slate-800">{weatherData.main.humidity}%</div>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                            <Wind className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Wind</span>
                        </div>
                        <div className="text-lg font-black text-slate-800">{Math.round(weatherData.wind.speed * 3.6)} <span className="text-[10px]">KM/H</span></div>
                    </div>
                </div>

                {/* Forecast Timeline (Hourly) */}
                <div className="mb-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 flex justify-between">
                        <span>Hourly Forecast</span>
                        <span className="text-blue-500 font-black">Next 24H</span>
                    </h3>
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                        {weatherData.hourly?.map((h: any, i: number) => (
                            <div key={i} className="flex flex-col items-center min-w-[50px] p-2 rounded-xl border border-transparent hover:bg-slate-50 hover:border-slate-100 transition-all cursor-default group">
                                <span className="text-[9px] font-black text-slate-400 uppercase group-hover:text-slate-600">{h.time}</span>
                                <img src={`http://openweathermap.org/img/wn/${h.icon}.png`} className="w-8 h-8 group-hover:scale-110 transition-transform" />
                                <span className="text-sm font-black text-slate-800 tracking-tighter">{h.temp}°</span>
                                {h.precipitation_probability > 0 && (
                                    <span className="text-[9px] font-black text-blue-500 mt-1">{h.precipitation_probability}%</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100">
                    <button onClick={handleDetect} className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors group">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
                            <Navigation className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-center">Detect</span>
                    </button>
                    <a href="/alerts" className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors group">
                        <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all">
                            <AlertTriangle className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-center">Alerts</span>
                    </a>
                    <a href="/history" className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors group">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-800 group-hover:text-white transition-all">
                            <Activity className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-center">Logs</span>
                    </a>
                </div>
              </>
            )}
            
            <button 
                onClick={handleDetect}
                className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl flex items-center justify-center gap-3 active:scale-[0.98]"
            >
                <MapPin className="w-4 h-4" /> Use GPS Location
            </button>
          </div>
          
          <div className="mt-4 text-[10px] text-white/50 font-bold uppercase tracking-[0.3em] text-center w-full">
               PAGASA Real-Time Network v2.0
          </div>
        </div>
      </div>
    </div>
  );
}
