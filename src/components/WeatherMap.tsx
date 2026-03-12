'use client';

import { useEffect, useState } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  Circle, 
  LayersControl, 
  useMapEvents 
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import RadarLayer from './RadarLayer';

// Fix for default marker icons in Leaflet
const fixLeafletIcons = () => {
  // @ts-ignore
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
};

interface WeatherMapProps {
  lat: number;
  lon: number;
  onLocationClick: (lat: number, lon: number) => void;
  cityData: any[];
}

function MapEvents({ onClick }: { onClick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function WeatherMap({ lat, lon, onLocationClick, cityData }: WeatherMapProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  const createBroadcastIcon = (name: string, temp: number, icon: string, isSelected = false) => {
    return L.divIcon({
      className: 'custom-weather-icon',
      html: `
        <div style="background: rgba(0,0,0,0.8); color: white; padding: 5px; border-radius: 8px; text-align: center; border: 2px solid ${isSelected ? '#4caf50' : 'rgba(255,255,255,0.2)'}; width: 90px; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">
          <div style="font-weight: bold; font-size: 11px; color: ${isSelected ? '#4caf50' : '#ffeb3b'}; overflow: hidden; white-space: nowrap;">${name}</div>
          <div style="display: flex; align-items: center; justify-content: center; gap: 2px;">
            <img src="http://openweathermap.org/img/wn/${icon}.png" style="width: 30px; height: 30px;">
            <span style="font-size: 18px; font-weight: bold;">${Math.round(temp)}°</span>
          </div>
        </div>
      `,
      iconSize: [95, 65],
      iconAnchor: [47, 32]
    });
  };

  return (
    <div className="h-full w-full relative">
      <MapContainer center={[lat, lon]} zoom={6} className="h-full w-full" zoomControl={false}>
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Satellite">
            <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Street Map">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </LayersControl.BaseLayer>
          
          <LayersControl.Overlay checked name="Labels">
            <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />
          </LayersControl.Overlay>

          <LayersControl.Overlay checked name="🌧️ Live Radar">
            <RadarLayer />
          </LayersControl.Overlay>
        </LayersControl>

        <MapEvents onClick={onLocationClick} />

        {cityData.map((city, idx) => (
          <Marker 
            key={`${city.name}-${idx}`} 
            position={[city.lat, city.lon]} 
            icon={createBroadcastIcon(city.name, city.temp, city.icon)}
            eventHandlers={{ click: () => onLocationClick(city.lat, city.lon) }}
          />
        ))}

        <Marker position={[lat, lon]} icon={createBroadcastIcon('Selected', 0, '01d', true)}>
            <Popup>Viewing detailed forecast.</Popup>
        </Marker>
        <Circle center={[lat, lon]} radius={5000} pathOptions={{ color: '#4caf50', fillColor: '#4caf50', fillOpacity: 0.1 }} />
      </MapContainer>
    </div>
  );
}
