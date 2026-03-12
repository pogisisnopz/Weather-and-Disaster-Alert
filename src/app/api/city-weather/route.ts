import { NextRequest, NextResponse } from 'next/server';
import { getForecast } from '@/lib/weatherService';

// Mock DB for alerts (In a real app, use Supabase/Neon)
let mockAlerts: any[] = [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '14.5995');
  const lon = parseFloat(searchParams.get('lon') || '120.9842');
  const apiKey = process.env.OPENWEATHER_API_KEY;

  const data = await getForecast(lat, lon, apiKey);

  if (!data) {
    return NextResponse.json({ error: 'Failed to fetch weather data' }, { status: 500 });
  }

  // Disaster Detection Logic
  const condition = data.weather?.[0]?.main || '';
  const desc = data.weather?.[0]?.description || '';
  const windSpeed = (data.wind?.speed || 0) * 3.6; // km/h
  const locationName = data.name || 'Unknown';

  const newAlerts = [];

  // Typhoon Detection
  const isStormy = windSpeed > 60 || /typhoon|storm|cyclone/i.test(desc);
  if (isStormy) {
    newAlerts.push({
      title: 'Severe Wind Warning',
      type: 'TYPHOON/STORM',
      level: windSpeed > 118 ? 'Red Warning' : 'Orange Warning',
      description: `High wind speeds detected (${Math.round(windSpeed)} km/h) in ${locationName}. Seek shelter.`,
      severity_color: windSpeed > 118 ? 'red' : 'orange',
      affected_areas: [locationName],
      created_at: new Date().toISOString()
    });
  }

  // Flood Detection
  if (/heavy|violent/i.test(desc)) {
    newAlerts.push({
      title: 'Flood Advisory',
      type: 'FLOOD WARNING',
      level: 'Red Warning',
      description: `Heavy rainfall detected in ${locationName}. Serious flooding expected.`,
      severity_color: 'red',
      affected_areas: [locationName],
      created_at: new Date().toISOString()
    });
  }

  // Stormy weather
  if (/thunderstorm/i.test(condition) || /heavy intensity rain/i.test(desc)) {
      newAlerts.push({
        title: 'Severe Weather Detected',
        type: 'STORMY WEATHER',
        level: 'Orange Warning',
        description: `Real-time data indicates ${desc} in ${locationName}. Stay safe.`,
        severity_color: 'orange',
        affected_areas: [locationName],
        created_at: new Date().toISOString()
      });
  }

  // In this mock, we just prepend to mockAlerts (In production, write to DB)
  mockAlerts = [...newAlerts, ...mockAlerts].slice(0, 50);

  // Return data including local alerts
  return NextResponse.json({
    ...data,
    alerts: [...(data.alerts || []), ...newAlerts]
  });
}
