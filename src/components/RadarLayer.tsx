'use client';

import { useEffect, useState } from 'react';
import { useMap, TileLayer } from 'react-leaflet';

export default function RadarLayer() {
  const [radarUrl, setRadarUrl] = useState<string | null>(null);
  const map = useMap();

  useEffect(() => {
    async function fetchRadar() {
      try {
        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await response.json();
        const latest = data.radar.past[data.radar.past.length - 1];
        setRadarUrl(`https://tilecache.rainviewer.com/v2/radar/${latest.time}/256/{z}/{x}/{y}/2/1_1.png`);
      } catch (error) {
        console.error('Radar fetch failed', error);
      }
    }
    fetchRadar();
    const interval = setInterval(fetchRadar, 600000); // Update every 10 min
    return () => clearInterval(interval);
  }, []);

  if (!radarUrl) return null;

  return (
    <TileLayer
      url={radarUrl}
      opacity={0.6}
      attribution="Radar &copy; RainViewer"
    />
  );
}
