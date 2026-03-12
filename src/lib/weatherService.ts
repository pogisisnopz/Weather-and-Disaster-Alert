export interface WeatherData {
  name: string;
  coord: { lat: number; lon: number };
  weather: Array<{ main: string; description: string; icon: string }>;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: { speed: number };
  daily?: any[];
  hourly?: any[];
  is_simulated?: boolean;
  alerts?: any[];
}

const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5/';

export async function getCurrentWeather(lat: number, lon: number, apiKey?: string) {
  // 1. Try OpenWeatherMap if Key exists
  if (apiKey) {
    try {
      const response = await fetch(`${OPENWEATHER_BASE_URL}weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
      const data = await response.json();
      if (data && data.cod === 200) return data;
    } catch (error) {
      console.error('OWM Current Weather Error:', error);
    }
  }

  // 2. Fallback to Open-Meteo
  return getOpenMeteoData(lat, lon);
}

export async function getForecast(lat: number, lon: number, apiKey?: string) {
  if (apiKey) {
    try {
      // Version 3.0 OneCall requires subscription, fallback to 2.5 if needed or just use Open-Meteo
      const response = await fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely&appid=${apiKey}&units=metric`);
      const data = await response.json();
      if (data && !data.cod) return data;
    } catch (error) {
      console.error('OWM OneCall Error:', error);
    }
  }

  return getOpenMeteoData(lat, lon);
}

async function getOpenMeteoData(lat: number, lon: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max&hourly=temperature_2m,weathercode,precipitation_probability,relative_humidity_2m&timezone=auto`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.current_weather) {
      return getSimulatedData(lat, lon);
    }

    const wmoCode = data.current_weather.weathercode;
    const isDay = data.current_weather.is_day ?? 1;
    const mapped = mapWmoToOwm(wmoCode, isDay);

    // Daily
    const daily = data.daily?.time?.map((date: string, index: number) => {
      const code = data.daily.weathercode[index] ?? 0;
      const dailyMapped = mapWmoToOwm(code, 1);
      return {
        dt: Math.floor(new Date(date).getTime() / 1000),
        temp: {
          min: data.daily.temperature_2m_min[index],
          max: data.daily.temperature_2m_max[index],
        },
        precipitation_probability: data.daily.precipitation_probability_max[index] ?? 0,
        weather: [dailyMapped]
      };
    }).slice(0, 7);

    // Hourly
    const hourly = processHourlyData(data.hourly ?? {}, data.timezone ?? 'Asia/Manila');

    return {
      is_simulated: false,
      weather: [mapped],
      main: {
        temp: data.current_weather.temperature,
        feels_like: data.current_weather.temperature,
        humidity: data.hourly?.relative_humidity_2m?.[0] ?? 0,
      },
      wind: {
        speed: data.current_weather.windspeed / 3.6 // km/h to m/s
      },
      name: 'Location (Open-Meteo)',
      coord: { lat, lon },
      timezone: data.timezone ?? 'Asia/Manila',
      daily,
      hourly
    };
  } catch (error) {
    return getSimulatedData(lat, lon);
  }
}

function processHourlyData(rawHourly: any, timezone: string) {
  if (!rawHourly.time) return [];
  
  const now = Math.floor(Date.now() / 1000);
  const processed = [];

  for (let i = 0; i < rawHourly.time.length; i++) {
    const timestamp = Math.floor(new Date(rawHourly.time[i]).getTime() / 1000);
    
    if (timestamp < now - 3600) continue;
    if (timestamp > now + 86400) break;

    const code = rawHourly.weathercode[i] ?? 0;
    const date = new Date(rawHourly.time[i]);
    const localHour = date.getHours();
    const isDay = localHour >= 6 && localHour < 18;
    const mapped = mapWmoToOwm(code, isDay);

    processed.push({
      time: date.toLocaleString('en-US', { hour: 'numeric', hour12: true }),
      temp: Math.round(rawHourly.temperature_2m[i]),
      precipitation_probability: rawHourly.precipitation_probability[i] ?? 0,
      icon: mapped.icon,
      main: mapped.main
    });
  }
  return processed;
}

function mapWmoToOwm(code: number, isDay: number | boolean) {
  const suffix = isDay ? 'd' : 'n';
  switch (code) {
    case 0: return { main: 'Clear', description: 'clear sky', icon: '01' + suffix };
    case 1: return { main: 'Clear', description: 'mainly clear', icon: '01' + suffix };
    case 2: return { main: 'Clouds', description: 'partly cloudy', icon: '02' + suffix };
    case 3: return { main: 'Clouds', description: 'overcast', icon: '04' + suffix };
    case 45: case 48: return { main: 'Fog', description: 'fog', icon: '50' + suffix };
    case 51: case 53: case 55: return { main: 'Drizzle', description: 'drizzle', icon: '09' + suffix };
    case 61: case 63: return { main: 'Rain', description: 'moderate rain', icon: '10' + suffix };
    case 65: return { main: 'Rain', description: 'heavy intensity rain', icon: '10' + suffix };
    case 80: case 81: return { main: 'Rain', description: 'rain showers', icon: '09' + suffix };
    case 82: return { main: 'Rain', description: 'violent rain showers', icon: '09' + suffix };
    case 95: case 96: case 99: return { main: 'Thunderstorm', description: 'thunderstorm', icon: '11' + suffix };
    default: return { main: 'Clear', description: 'unknown', icon: '01' + suffix };
  }
}

export function getSimulatedData(lat: number, lon: number): WeatherData {
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;
  const suffix = isDay ? 'd' : 'n';

  return {
    is_simulated: true,
    weather: [{ main: 'Clear', description: 'clear sky (backup mode)', icon: '01' + suffix }],
    main: { temp: 26, feels_like: 26, humidity: 60 },
    wind: { speed: 2.0 },
    name: 'Location (Backup Mode)',
    coord: { lat, lon },
    daily: Array.from({ length: 7 }).map((_, i) => ({
      dt: Math.floor(Date.now() / 1000) + i * 86400,
      temp: { min: 24, max: 31 },
      precipitation_probability: i % 3 === 0 ? 20 : 0,
      weather: [{ main: 'Clear', description: 'clear', icon: '01d' }]
    })),
    hourly: Array.from({ length: 24 }).map((_, i) => ({
      time: new Date(Date.now() + i * 3600000).toLocaleString('en-US', { hour: 'numeric', hour12: true }),
      temp: 26,
      precipitation_probability: i % 8 === 0 ? 10 : 0,
      icon: '01' + suffix,
      main: 'Clear'
    }))
  };
}
