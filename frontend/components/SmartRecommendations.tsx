"use client";

import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Sparkles,
  Sun,
  Moon,
  Coffee,
  Cookie,
  Wallet,
  CloudRain,
  CloudSun,
  Snowflake,
  Flame,
  Truck,
  Star,
  ArrowUpRight,
  RefreshCw,
  MapPin,
  Leaf,
  ShieldCheck,
  Clock
} from "lucide-react";

import {
  useAuth
} from "@/context/AuthContext";

import {
  getMealContext,
  getIndianHour,
  buildRecommendations
} from "@/lib/recommendations";

import type {
  WeatherData
} from "@/lib/recommendations";

interface SmartRecommendationsProps {
  onSelect:
    (prompt: string) => void | Promise<void>;

  disabled?: boolean;
}

// ==========================================
// ICON CONFIGURATION
// ==========================================

const icons = {
  coffee: Coffee,
  sun: Sun,
  moon: Moon,
  cookie: Cookie,
  wallet: Wallet,
  rain: CloudRain,
  cold: Snowflake,
  flame: Flame,
  truck: Truck,
  star: Star
};

const colors: Record<string, string> = {
  orange:
    "bg-orange-500/10 text-orange-500",

  green:
    "bg-emerald-500/10 text-emerald-500",

  blue:
    "bg-blue-500/10 text-blue-500",

  amber:
    "bg-amber-500/10 text-amber-500"
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SmartRecommendations({
  onSelect,
  disabled = false
}: SmartRecommendationsProps) {

  const { user } = useAuth();

  const [hour, setHour] =
    useState<number | null>(null);

  const [weather, setWeather] =
    useState<WeatherData | null>(null);

  const [weatherLoading, setWeatherLoading] =
    useState(false);

  const [weatherError, setWeatherError] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const city = user?.city?.trim() ?? "";

  const budget = user?.budget ?? 0;

  // ========================================
  // LIVE TIME UPDATE
  // ========================================

  useEffect(() => {

    function updateTime() {
      setHour(getIndianHour());
    }

    updateTime();

    const timer = setInterval(
      updateTime,
      60000
    );

    return () => clearInterval(timer);

  }, []);

  // ========================================
  // WEATHER FETCH
  // ========================================

  useEffect(() => {

    setWeather(null);
    setWeatherError(false);

    if (!city) {
      setWeatherLoading(false);
      return;
    }

    const controller =
      new AbortController();

    let active = true;

    async function loadWeather() {

      setWeatherLoading(true);

      try {

        const response = await fetch(
          `/api/weather?city=${encodeURIComponent(city)}`,

          {
            signal: controller.signal,
            cache: "no-store"
          }
        );

        if (!response.ok) {
          throw new Error(
            "Weather unavailable"
          );
        }

        const data =
          await response.json();

        if (
          !data.success ||
          !data.weather ||
          typeof data.weather.temperature !== "number"
        ) {
          throw new Error(
            "Invalid weather data"
          );
        }

        if (active) {
          setWeather(data.weather);
          setWeatherError(false);
        }

      } catch {

        if (
          active &&
          !controller.signal.aborted
        ) {
          setWeather(null);
          setWeatherError(true);
        }

      } finally {

        if (active) {
          setWeatherLoading(false);
        }

      }
    }

    void loadWeather();

    return () => {
      active = false;
      controller.abort();
    };

  }, [city, refreshKey]);

  // ========================================
  // AUTO REFRESH WEATHER
  // ========================================

  useEffect(() => {

    if (!city) return;

    const timer = setInterval(() => {

      if (!document.hidden) {
        setRefreshKey(value => value + 1);
      }

    }, 15 * 60 * 1000);

    return () => clearInterval(timer);

  }, [city]);

  // ========================================
  // GENERATE RECOMMENDATIONS
  // ========================================

  const meal = useMemo(
    () => getMealContext(hour ?? 12),
    [hour]
  );

  const recommendations = useMemo(
    () =>
      buildRecommendations(
        meal,
        budget,
        weather
      ),

    [meal, budget, weather]
  );

  const WeatherIcon =
    weather?.isRainy
      ? CloudRain
      : weather?.isHot
        ? Sun
        : weather?.isCold
          ? Snowflake
          : CloudSun;

  const firstName =
    user?.name?.trim().split(/\s+/)[0];

  if (hour === null) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-6 text-left">
        <div className="h-5 w-40 animate-pulse rounded bg-primary/10" />
        <div className="mt-4 h-24 animate-pulse rounded-2xl bg-background" />
      </div>
    );
  }

  return (

    <section className="space-y-5 text-left">

      {/* SMART RECOMMENDATION HEADER */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">

            <Sparkles size={23} />

          </div>

          <div>

            <h2 className="text-lg font-black text-foreground">

              Smart recommendations

            </h2>

            <p className="text-xs text-muted">

              Personalized for your next meal

            </p>

          </div>

        </div>

        <button
          type="button"
          aria-label="Refresh weather recommendations"
          title="Refresh weather"
          disabled={weatherLoading || !city}
          onClick={() =>
            setRefreshKey(value => value + 1)
          }
          className="rounded-xl border border-border bg-surface p-2.5 text-muted transition hover:border-primary hover:text-primary disabled:opacity-50"
        >

          <RefreshCw
            size={17}
            className={
              weatherLoading
                ? "animate-spin"
                : ""
            }
          />

        </button>

      </div>

      {/* PERSONALIZED HERO */}

      <div className="relative overflow-hidden rounded-3xl border border-orange-500/15 bg-gradient-to-br from-orange-500/10 via-surface to-amber-500/5 p-5 sm:p-6">

        <WeatherIcon
          size={150}
          className="pointer-events-none absolute -bottom-8 -right-6 text-orange-500 opacity-[0.07]"
        />

        <div className="relative">

          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary">

            <Sparkles size={12} />

            Your food assistant

          </div>

          <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">

            {meal.greeting}

            {firstName
              ? `, ${firstName}!`
              : "!"
            }

          </h3>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">

            {meal.description}
            {" "}
            Discover meals that fit
            your preferences and budget.

          </p>

          {/* PROFILE INFORMATION */}

          <div className="mt-5 flex flex-wrap gap-2">

            <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground">

              <Clock
                size={14}
                className="text-primary"
              />

              {meal.title}

            </div>

            {budget > 0 && (

              <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground">

                <Wallet
                  size={14}
                  className="text-emerald-500"
                />

                ₹{budget.toLocaleString("en-IN")}

                {" "}budget

              </div>

            )}

            {user?.diet && (

              <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium capitalize text-foreground">

                <Leaf
                  size={14}
                  className="text-emerald-500"
                />

                {user.diet}

              </div>

            )}

          </div>

          {/* WEATHER INFORMATION */}

          <div className="mt-5 rounded-2xl border border-border bg-surface/80 p-4">

            {weatherLoading ? (

              <div className="flex items-center gap-2 text-xs text-muted">

                <RefreshCw
                  size={15}
                  className="animate-spin text-primary"
                />

                Updating local weather...

              </div>

            ) : weather ? (

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">

                    <WeatherIcon size={28} />

                  </div>

                  <div>

                    <div className="text-2xl font-black text-foreground">

                      {Math.round(weather.temperature)}°C

                    </div>

                    <p className="text-xs text-muted">

                      {weather.condition}

                    </p>

                  </div>

                </div>

                <div className="text-right">

                  <div className="flex items-center justify-end gap-1 text-xs font-semibold text-foreground">

                    <MapPin
                      size={13}
                      className="text-primary"
                    />

                    {weather.city}

                  </div>

                  <p className="mt-1 text-[10px] text-muted">

                    Current weather estimate

                  </p>

                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-muted underline"
                  >

                    Weather by Open-Meteo

                  </a>

                </div>

              </div>

            ) : (

              <div className="flex items-center gap-3">

                <CloudSun
                  size={25}
                  className="text-muted"
                />

                <div>

                  <p className="text-xs font-semibold text-foreground">

                    {weatherError
                      ? "Weather temporarily unavailable"
                      : "Weather not available"
                    }

                  </p>

                  <p className="mt-1 text-[11px] text-muted">

                    Time-based recommendations
                    are still available.

                  </p>

                </div>

              </div>

            )}

          </div>

        </div>

      </div>

      {/* RECOMMENDATION CARDS */}

      <div className="grid gap-3 sm:grid-cols-2">

        {recommendations.map(item => {

          const Icon =
            icons[
              item.icon as keyof typeof icons
            ] ?? Sparkles;

          return (

            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                void onSelect(item.prompt);
              }}
              className="group flex min-h-36 flex-col rounded-2xl border border-border bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >

              <div className="flex items-start justify-between gap-3">

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[item.color] ?? colors.orange}`}
                >

                  <Icon size={23} />

                </div>

                <ArrowUpRight
                  size={17}
                  className="text-muted transition group-hover:text-primary"
                />

              </div>

              <h3 className="mt-4 text-sm font-black text-foreground">

                {item.title}

              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">

                {item.description}

              </p>

              <span className="mt-auto pt-3 text-[11px] font-bold text-primary">

                Ask Genie

              </span>

            </button>

          );
        })}

      </div>

      {/* SAFETY INFORMATION */}

      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-3">

        <ShieldCheck
          size={18}
          className="shrink-0 text-emerald-500"
        />

        <p className="text-[11px] leading-relaxed text-muted">

          Recommendations respect your saved diet,
          allergens and meal budget.
          Food availability is verified through
          Genie before ordering.

        </p>

      </div>

    </section>
  );
}
