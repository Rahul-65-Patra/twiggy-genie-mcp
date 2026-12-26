import {
  NextRequest,
  NextResponse
} from "next/server";

import {
  getWeatherCondition
} from "@/lib/recommendations";

export const runtime = "nodejs";

// ==========================================
// SUPPORTED CITY COORDINATES
// ==========================================

const cities: Record<
  string,
  {
    name: string;
    latitude: number;
    longitude: number;
  }
> = {
  bangalore: {
    name: "Bengaluru",
    latitude: 12.9716,
    longitude: 77.5946
  },

  bengaluru: {
    name: "Bengaluru",
    latitude: 12.9716,
    longitude: 77.5946
  },

  hyderabad: {
    name: "Hyderabad",
    latitude: 17.385,
    longitude: 78.4867
  },

  mumbai: {
    name: "Mumbai",
    latitude: 19.076,
    longitude: 72.8777
  },

  delhi: {
    name: "Delhi",
    latitude: 28.6139,
    longitude: 77.209
  },

  "new delhi": {
    name: "Delhi",
    latitude: 28.6139,
    longitude: 77.209
  },

  pune: {
    name: "Pune",
    latitude: 18.5204,
    longitude: 73.8567
  },

  chennai: {
    name: "Chennai",
    latitude: 13.0827,
    longitude: 80.2707
  },

  kolkata: {
    name: "Kolkata",
    latitude: 22.5726,
    longitude: 88.3639
  },

  gurgaon: {
    name: "Gurugram",
    latitude: 28.4595,
    longitude: 77.0266
  },

  gurugram: {
    name: "Gurugram",
    latitude: 28.4595,
    longitude: 77.0266
  },

  noida: {
    name: "Noida",
    latitude: 28.5355,
    longitude: 77.391
  }
};

// ==========================================
// WEATHER API
// ==========================================

export async function GET(
  request: NextRequest
) {

  const city =
    request.nextUrl.searchParams
      .get("city")
      ?.trim()
      .toLowerCase();

  if (
    !city ||
    !Object.prototype.hasOwnProperty.call(
      cities,
      city
    )
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Unsupported weather city"
      },
      {
        status: 400
      }
    );
  }

  const location = cities[city];

  try {

    const params = new URLSearchParams({
      latitude:
        String(location.latitude),

      longitude:
        String(location.longitude),

      current:
        "temperature_2m,weather_code",

      temperature_unit: "celsius",

      timezone: "Asia/Kolkata"
    });

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params}`,

      {
        next: {
          revalidate: 900
        },

        signal: AbortSignal.timeout(8000)
      }
    );

    if (!response.ok) {
      throw new Error(
        "Weather provider unavailable"
      );
    }

    const data = await response.json();

    const temperature =
      data.current?.temperature_2m;

    const weatherCode =
      data.current?.weather_code;

    const observedAt =
      data.current?.time;

    if (
      typeof temperature !== "number" ||
      !Number.isFinite(temperature) ||
      typeof weatherCode !== "number" ||
      !Number.isInteger(weatherCode) ||
      typeof observedAt !== "string"
    ) {
      throw new Error(
        "Invalid weather response"
      );
    }

    const isRainy = [
      51, 53, 55,
      56, 57,
      61, 63, 65,
      66, 67,
      80, 81, 82,
      95, 96, 99
    ].includes(weatherCode);

    return NextResponse.json(
      {
        success: true,

        weather: {
          city: location.name,

          temperature,

          weatherCode,

          condition:
            getWeatherCondition(weatherCode),

          isRainy,

          isHot: temperature >= 32,

          isCold: temperature <= 18,

          observedAt
        }
      },

      {
        headers: {
          "Cache-Control":
            "public, max-age=300, s-maxage=900"
        }
      }
    );

  } catch {

    return NextResponse.json(
      {
        success: false,

        error:
          "Weather information is temporarily unavailable"
      },

      {
        status: 503
      }
    );
  }
}