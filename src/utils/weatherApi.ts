import type { DiaryWeather } from '../types';

const WMO: Record<number, string> = {
  0: 'Jasno', 1: 'Převážně jasno', 2: 'Polojasno', 3: 'Zataženo',
  45: 'Mlha', 48: 'Ledová mlha',
  51: 'Slabé mrholení', 53: 'Mrholení', 55: 'Silné mrholení',
  61: 'Slabý déšť', 63: 'Déšť', 65: 'Silný déšť',
  71: 'Slabé sněžení', 73: 'Sněžení', 75: 'Silné sněžení',
  80: 'Přeháňky', 81: 'Silné přeháňky', 82: 'Velmi silné přeháňky',
  95: 'Bouřka', 96: 'Bouřka s kroupami', 99: 'Silná bouřka',
};

export function weatherEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 55) return '🌧️';
  if (code <= 65) return '🌧️';
  if (code <= 75) return '❄️';
  if (code <= 82) return '🌦️';
  return '⛈️';
}

export async function fetchWeatherByPsc(psc: string, date: string): Promise<DiaryWeather> {
  const clean = psc.replace(/\s/g, '');

  const geoResp = await fetch(
    `https://nominatim.openstreetmap.org/search?postalcode=${clean}&country=CZ&format=json&limit=1`,
    { headers: { 'User-Agent': 'TesgrupHarmonogram/1.0' } }
  );
  const geoData = await geoResp.json();
  if (!geoData.length) throw new Error('PSČ nenalezeno');

  const { lat, lon } = geoData[0];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
    + `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max`
    + `&timezone=Europe%2FPrague&start_date=${date}&end_date=${date}`;

  const wResp = await fetch(url);
  const wData = await wResp.json();
  const d = wData.daily;
  const code: number = d.weathercode[0] ?? 0;

  return {
    temp: Math.round((d.temperature_2m_max[0] + d.temperature_2m_min[0]) / 2),
    tempMin: Math.round(d.temperature_2m_min[0]),
    tempMax: Math.round(d.temperature_2m_max[0]),
    condition: WMO[code] ?? 'Neznámo',
    windSpeed: Math.round(d.windspeed_10m_max[0] ?? 0),
    precipitation: Math.round((d.precipitation_sum[0] ?? 0) * 10) / 10,
    code,
  };
}
