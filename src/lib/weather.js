// Live weather from Open-Meteo (https://open-meteo.com): free, no API key.
// Step 1: geocoding API turns a town name into latitude/longitude.
// Step 2: forecast API returns current conditions + a 16-day daily forecast.

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather service responded with ${res.status}`);
  return res.json();
}

export async function geocodeTown(town) {
  const params = new URLSearchParams({ name: town, count: '1', language: 'en', format: 'json', countryCode: 'GB' });
  const data = await getJson(`${GEOCODE_URL}?${params}`);
  const place = data.results?.[0];
  if (!place) return null;
  return { name: place.name, region: place.admin1 || '', latitude: place.latitude, longitude: place.longitude };
}

export async function getForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Europe/London',
    forecast_days: '16',
    wind_speed_unit: 'mph',
  });
  return getJson(`${FORECAST_URL}?${params}`);
}

// One call per town: geocode, then forecast.
export async function getTownWeather(town) {
  const place = await geocodeTown(town);
  if (!place) return { town, notFound: true };
  const forecast = await getForecast(place.latitude, place.longitude);
  return { town, place, forecast };
}

// "Castlehill, Edinburgh" -> "Edinburgh" (the last comma-separated part).
export function townFromLocation(location) {
  if (!location) return '';
  const parts = location.split(',').map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] || '';
}

// WMO weather codes used by Open-Meteo.
const CODES = [
  [[0], 'Clear sky', '☀️'],
  [[1], 'Mainly clear', '🌤️'],
  [[2], 'Partly cloudy', '⛅'],
  [[3], 'Overcast', '☁️'],
  [[45, 48], 'Fog', '🌫️'],
  [[51, 53, 55, 56, 57], 'Drizzle', '🌦️'],
  [[61, 63, 65, 66, 67], 'Rain', '🌧️'],
  [[71, 73, 75, 77], 'Snow', '❄️'],
  [[80, 81, 82], 'Rain showers', '🌦️'],
  [[85, 86], 'Snow showers', '🌨️'],
  [[95, 96, 99], 'Thunderstorms', '⛈️'],
];

export function describeWeather(code) {
  const match = CODES.find(([codes]) => codes.includes(code));
  return match ? { label: match[1], icon: match[2] } : { label: 'Unknown', icon: '🌡️' };
}

export const cToF = (c) => Math.round((c * 9) / 5 + 32);
