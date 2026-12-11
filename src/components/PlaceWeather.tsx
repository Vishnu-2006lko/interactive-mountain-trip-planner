"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun } from "lucide-react";
import type { Place } from "@/lib/types";

interface Weather {
  source: string;
  sourceUrl: string;
  timezone: string;
  current: {
    time: string;
    temperatureC: number;
    feelsLikeC: number;
    humidity: number;
    precipitationMm: number;
    weatherCode: number;
    windKmh: number;
  };
  forecast: Array<{
    date: string;
    weatherCode: number;
    highC: number;
    lowC: number;
    precipitationProbability: number;
  }>;
}

type WeatherState =
  | { key: string; status: "loading" }
  | { key: string; status: "loaded"; weather: Weather }
  | { key: string; status: "error"; message: string };

function condition(code: number) {
  if (code === 0) return { label: "Clear sky", Icon: Sun };
  if (code === 1) return { label: "Mostly clear", Icon: Sun };
  if (code === 2) return { label: "Partly cloudy", Icon: Cloud };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if (code === 45 || code === 48) return { label: "Fog", Icon: CloudFog };
  if (code >= 51 && code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code >= 61 && code <= 67) return { label: "Rain", Icon: CloudRain };
  if (code >= 71 && code <= 77) return { label: "Snow", Icon: CloudSnow };
  if (code >= 80 && code <= 82) return { label: "Rain showers", Icon: CloudRain };
  if (code === 85 || code === 86) return { label: "Snow showers", Icon: CloudSnow };
  if (code >= 95) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Mixed conditions", Icon: Cloud };
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatForecastDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export default function PlaceWeather({ place }: { place: Pick<Place, "lat" | "lng"> }) {
  const key = `${place.lat},${place.lng}`;
  const [state, setState] = useState<WeatherState>({ key: "", status: "loading" });
  const current = state.key === key ? state : { key, status: "loading" as const };

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ lat: String(place.lat), lon: String(place.lng) });

    fetch(`/api/weather?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as Weather & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Could not load the weather forecast.");
        if (!result.current || !Array.isArray(result.forecast)) throw new Error("Weather forecast returned an invalid response.");
        setState({ key, status: "loaded", weather: result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          message: error instanceof Error ? error.message : "Could not load the weather forecast.",
        });
      });

    return () => controller.abort();
  }, [key, place.lat, place.lng]);

  return (
    <section className="rounded-2xl border border-line bg-[color-mix(in_oklab,var(--panel-strong)_55%,transparent)] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-lg text-ink">Weather forecast</h3>
        <span className="text-[10px] text-ink-faint">Open-Meteo · model estimates</span>
      </div>
      {current.status === "loading" && <p className="mt-2 text-xs text-ink-soft" role="status">Loading forecast…</p>}
      {current.status === "error" && <p className="mt-2 text-xs text-rose" role="alert">{current.message}</p>}
      {current.status === "loaded" && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {(() => {
              const { Icon, label } = condition(current.weather.current.weatherCode);
              return (
                <div className="flex items-center gap-2">
                  <Icon className="h-7 w-7 text-accent" strokeWidth={1.6} />
                  <span className="text-sm font-medium text-ink">{label}</span>
                </div>
              );
            })()}
            <p className="font-serif text-2xl text-ink">
              {Math.round(current.weather.current.temperatureC)}°C
              <span className="ml-2 font-sans text-xs text-ink-faint">feels like {Math.round(current.weather.current.feelsLikeC)}°C</span>
            </p>
          </div>
          <p className="mt-2 text-[11px] text-ink-soft">
            Humidity {current.weather.current.humidity}% · Wind {Math.round(current.weather.current.windKmh)} km/h · Rain {current.weather.current.precipitationMm} mm
          </p>
          {current.weather.forecast.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {current.weather.forecast.map((day) => {
                const { Icon, label } = condition(day.weatherCode);
                return (
                  <li key={day.date} className="rounded-xl border border-line px-2.5 py-2">
                    <p className="text-[10px] font-medium text-ink-faint">{formatForecastDate(day.date)}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Icon className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.7} />
                      <span className="truncate text-[10px] text-ink-soft">{label}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-ink">
                      {Math.round(day.highC)}° / {Math.round(day.lowC)}°C
                    </p>
                    <p className="text-[10px] text-ink-faint">Rain chance {day.precipitationProbability}%</p>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-3 text-[10px] leading-relaxed text-ink-faint">
            Forecast model values for {current.weather.current.time} ({current.weather.timezone}); not on-site observations or road/trail conditions. Source:{" "}
            <a href={current.weather.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{current.weather.source}</a>.
          </p>
        </>
      )}
    </section>
  );
}
