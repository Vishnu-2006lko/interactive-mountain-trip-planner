interface OpenMeteoResponse {
  current?: {
    time?: unknown;
    temperature_2m?: unknown;
    apparent_temperature?: unknown;
    relative_humidity_2m?: unknown;
    precipitation?: unknown;
    weather_code?: unknown;
    wind_speed_10m?: unknown;
  };
  daily?: {
    time?: unknown[];
    weather_code?: unknown[];
    temperature_2m_max?: unknown[];
    temperature_2m_min?: unknown[];
    precipitation_probability_max?: unknown[];
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const latParam = params.get("lat");
  const lonParam = params.get("lon");
  const lat = Number(latParam);
  const lon = Number(lonParam);

  if (
    !latParam?.trim() ||
    !lonParam?.trim() ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return Response.json({ error: "A valid destination latitude and longitude are required." }, { status: 400 });
  }

  const weatherParams = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "4",
    timezone: "auto",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm",
  });

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
      next: { revalidate: 1800 },
    });

    if (!response.ok) {
      console.error("Open-Meteo forecast failed with status:", response.status);
      return Response.json({ error: "The weather forecast is temporarily unavailable. Please try again shortly." }, { status: 502 });
    }

    const result: unknown = await response.json();
    if (!isRecord(result)) {
      console.error("Open-Meteo returned an unexpected forecast response.");
      return Response.json({ error: "The weather forecast returned an unexpected response." }, { status: 502 });
    }

    const data = result as OpenMeteoResponse;
    const current = data.current;
    const daily = data.daily;
    if (
      !current ||
      typeof current.time !== "string" ||
      !isFiniteNumber(current.temperature_2m) ||
      !isFiniteNumber(current.apparent_temperature) ||
      !isFiniteNumber(current.relative_humidity_2m) ||
      !isFiniteNumber(current.precipitation) ||
      !isFiniteNumber(current.weather_code) ||
      !isFiniteNumber(current.wind_speed_10m) ||
      !daily ||
      !Array.isArray(daily.time) ||
      !Array.isArray(daily.weather_code) ||
      !Array.isArray(daily.temperature_2m_max) ||
      !Array.isArray(daily.temperature_2m_min) ||
      !Array.isArray(daily.precipitation_probability_max)
    ) {
      console.error("Open-Meteo returned incomplete forecast data.");
      return Response.json({ error: "The weather forecast returned incomplete data." }, { status: 502 });
    }

    const forecast = daily.time.flatMap((date, index) => {
      const code = daily.weather_code?.[index];
      const high = daily.temperature_2m_max?.[index];
      const low = daily.temperature_2m_min?.[index];
      const precipitationProbability = daily.precipitation_probability_max?.[index];
      if (
        typeof date !== "string" ||
        !isFiniteNumber(code) ||
        !isFiniteNumber(high) ||
        !isFiniteNumber(low) ||
        !isFiniteNumber(precipitationProbability)
      ) {
        return [];
      }

      return [{ date, weatherCode: code, highC: high, lowC: low, precipitationProbability }];
    });

    return Response.json(
      {
        source: "Open-Meteo",
        sourceUrl: "https://open-meteo.com/",
        timezone: typeof result.timezone === "string" ? result.timezone : "auto",
        current: {
          time: current.time,
          temperatureC: current.temperature_2m,
          feelsLikeC: current.apparent_temperature,
          humidity: current.relative_humidity_2m,
          precipitationMm: current.precipitation,
          weatherCode: current.weather_code,
          windKmh: current.wind_speed_10m,
        },
        forecast,
      },
      { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
    );
  } catch (error) {
    console.error("Open-Meteo forecast request failed:", error);
    return Response.json({ error: "The weather forecast is temporarily unavailable. Please try again shortly." }, { status: 502 });
  }
}
