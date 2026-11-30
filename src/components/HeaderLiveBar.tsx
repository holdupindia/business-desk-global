'use client';

import { useState, useEffect } from 'react';

// Convert English numerals to Bengali digits
function toBengaliNumerals(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num
    .toString()
    .split('')
    .map((char) => (char >= '0' && char <= '9' ? bnDigits[parseInt(char, 10)] : char))
    .join('');
}

// AQI Status Category in Bengali
function getAQILabel(aqi: number): string {
  if (aqi <= 50) return 'ভালো';
  if (aqi <= 100) return 'সন্তোষজনক';
  if (aqi <= 200) return 'পরিমিত';
  if (aqi <= 300) return 'খারাপ';
  return 'খুব খারাপ';
}

export default function HeaderLiveBar({ defaultEdition }: { defaultEdition: string }) {
  const [dateStr, setDateStr] = useState<string>('');
  const [weatherText, setWeatherText] = useState<string>('কলকাতা লোড হচ্ছে...');

  useEffect(() => {
    // 1. Live Bengali Date in client's local timezone (IST)
    try {
      const formatted = new Intl.DateTimeFormat('bn-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date());
      setDateStr(formatted);
    } catch {
      setDateStr(new Date().toLocaleDateString('bn-IN'));
    }

    // 2. Fetch Live Weather & AQI from free Open-Meteo API (Kolkata Coordinates)
    async function fetchLiveWeather() {
      // Check session storage first for 15-minute cache to avoid lagging page transitions
      const cachedWeather = sessionStorage.getItem('br_weather_cache');
      const cachedTime = sessionStorage.getItem('br_weather_time');
      if (cachedWeather && cachedTime && Date.now() - parseInt(cachedTime, 10) < 15 * 60 * 1000) {
        setWeatherText(cachedWeather);
        return;
      }

      try {
        const [weatherRes, aqiRes] = await Promise.all([
          fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=22.5726&longitude=88.3639&current=temperature_2m'
          ),
          fetch(
            'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=22.5726&longitude=88.3639&current=us_aqi'
          ),
        ]);

        const weatherData = await weatherRes.json();
        const aqiData = await aqiRes.json();

        const tempRaw = weatherData?.current?.temperature_2m;
        const aqiRaw = aqiData?.current?.us_aqi;

        if (typeof tempRaw === 'number') {
          const tempRounded = Math.round(tempRaw);
          const tempBn = toBengaliNumerals(tempRounded);

          if (typeof aqiRaw === 'number') {
            const aqiBn = toBengaliNumerals(Math.round(aqiRaw));
            const aqiLabel = getAQILabel(aqiRaw);
            const text = `কলকাতা ${tempBn}° সে • বায়ুমান সূচক ${aqiBn} (${aqiLabel})`;
            setWeatherText(text);
            sessionStorage.setItem('br_weather_cache', text);
            sessionStorage.setItem('br_weather_time', Date.now().toString());
          } else {
            const text = `কলকাতা ${tempBn}° সে`;
            setWeatherText(text);
            sessionStorage.setItem('br_weather_cache', text);
            sessionStorage.setItem('br_weather_time', Date.now().toString());
          }
        } else {
          setWeatherText('কলকাতা ২৬° সে • বায়ুমান সূচক ৯৮ (সন্তোষজনক)');
        }
      } catch (e) {
        console.error('Failed to fetch live weather/aqi:', e);
        setWeatherText('কলকাতা ২৬° সে • বায়ুমান সূচক ৯৮ (সন্তোষজনক)');
      }
    }

    fetchLiveWeather();
    // Refresh weather every 15 minutes
    const interval = setInterval(fetchLiveWeather, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center space-x-3">
      {/* Date */}
      <span className="font-semibold text-neutral-800">
        {dateStr || '...'}
      </span>

      <span className="hidden sm:inline text-neutral-300">|</span>

      {/* Edition */}
      <div className="hidden sm:flex items-center space-x-1">
        <span className="text-neutral-500">সংস্করণ:</span>
        <span className="font-bold text-neutral-800">{defaultEdition}</span>
      </div>

      <span className="hidden md:inline text-neutral-300">|</span>

      {/* Live Weather & AQI */}
      <span className="hidden md:inline text-neutral-600 font-medium">
        {weatherText}
      </span>
    </div>
  );
}

