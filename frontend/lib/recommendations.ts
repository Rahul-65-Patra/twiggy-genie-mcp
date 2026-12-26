export type MealPeriod =
  | "breakfast"
  | "lunch"
  | "snacks"
  | "dinner"
  | "late-night";

export interface WeatherData {
  city: string;
  temperature: number;
  weatherCode: number;
  condition: string;
  isRainy: boolean;
  isHot: boolean;
  isCold: boolean;
  observedAt: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  prompt: string;
}

export interface MealContext {
  period: MealPeriod;
  greeting: string;
  title: string;
  description: string;
  icon: string;
  foods: string;
}

// ==========================================
// INDIAN LOCAL TIME
// ==========================================

export function getIndianHour(
  date = new Date()
): number {
  return Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23"
    }).format(date)
  );
}

// ==========================================
// MEAL PERIOD
// ==========================================

export function getMealContext(
  hour = getIndianHour()
): MealContext {

  if (hour >= 5 && hour < 11) {
    return {
      period: "breakfast",
      greeting: "Good morning",
      title: "Breakfast specials",
      description:
        "Start your day with a delicious meal.",
      icon: "coffee",
      foods:
        "upma, poha, idli, dosa or other breakfast dishes"
    };
  }

  if (hour >= 11 && hour < 16) {
    return {
      period: "lunch",
      greeting: "Good afternoon",
      title: "Lunch specials",
      description:
        "Find a satisfying midday meal.",
      icon: "sun",
      foods:
        "rice bowls, thalis, dal, roti or other lunch meals"
    };
  }

  if (hour >= 16 && hour < 19) {
    return {
      period: "snacks",
      greeting: "Good evening",
      title: "Evening cravings",
      description:
        "Enjoy something light and tasty.",
      icon: "cookie",
      foods:
        "chaat, sandwiches, momos or light snacks"
    };
  }

  if (hour >= 19 && hour < 23) {
    return {
      period: "dinner",
      greeting: "Good evening",
      title: "Dinner specials",
      description:
        "End your day with a comforting meal.",
      icon: "moon",
      foods:
        "biryani, curry, noodles, rice or dinner combinations"
    };
  }

  return {
    period: "late-night",
    greeting: "Still awake?",
    title: "Late-night cravings",
    description:
      "Explore food from restaurants still open.",
    icon: "moon",
    foods:
      "light meals, sandwiches, soups or available late-night food"
  };
}

// ==========================================
// WEATHER CONDITION
// ==========================================

export function getWeatherCondition(
  code: number
): string {

  if (code === 0) return "Clear sky";

  if ([1, 2].includes(code)) {
    return "Partly cloudy";
  }

  if (code === 3) return "Cloudy";

  if ([45, 48].includes(code)) {
    return "Foggy";
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return "Drizzle";
  }

  if ([61, 63, 65, 66, 67].includes(code)) {
    return "Rainy";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "Snow";
  }

  if ([80, 81, 82].includes(code)) {
    return "Rain showers";
  }

  if ([95, 96, 99].includes(code)) {
    return "Thunderstorm";
  }

  return "Unknown conditions";
}

// ==========================================
// SMART RECOMMENDATIONS
// ==========================================

export function buildRecommendations(
  meal: MealContext,
  budget: number,
  weather: WeatherData | null
): Recommendation[] {

  const safeBudget =
    Number.isFinite(budget) && budget > 0
      ? budget
      : null;

  const budgetInstruction =
    safeBudget === null
      ? "Stay within my saved meal budget."
      : `Keep the total within ₹${safeBudget}.`;

  const safetyInstruction =
    "Respect my saved diet and allergens. " +
    "Use the available MCP catalogue tools. " +
    "Only suggest currently available food. " +
    "Do not modify my cart or place an order.";

  const recommendations: Recommendation[] = [
    {
      id: "meal",
      title: meal.title,
      description: meal.description,
      icon: meal.icon,
      color: "orange",

      prompt:
        `Recommend ${meal.foods}. ` +
        budgetInstruction + " " +
        safetyInstruction
    },

    {
      id: "budget",
      title: "Budget-friendly bites",
      description:
        "Find affordable food that fits your meal budget.",
      icon: "wallet",
      color: "green",

      prompt:
        "Find affordable meals with good value. " +
        budgetInstruction + " " +
        safetyInstruction
    },

    {
      id: "quick",
      title: "Quick delivery",
      description:
        "Find something delicious arriving within 30 minutes.",
      icon: "truck",
      color: "blue",

      prompt:
        "Find meals with a delivery ETA of at most 30 minutes. " +
        budgetInstruction + " " +
        safetyInstruction
    },

    {
      id: "popular",
      title: "Top-rated food",
      description:
        "Explore highly rated restaurants and dishes.",
      icon: "star",
      color: "amber",

      prompt:
        "Recommend highly rated available meals in my city. " +
        budgetInstruction + " " +
        safetyInstruction
    }
  ];

  // WEATHER-BASED SUGGESTIONS

  if (weather?.isRainy) {

    recommendations.splice(1, 0, {
      id: "rain",
      title: "Rainy day cravings",
      description:
        "Warm snacks and comforting meals.",
      icon: "rain",
      color: "blue",

      prompt:
        "It is raining in my city. " +
        "Recommend warm snacks, soups or comforting meals. " +
        budgetInstruction + " " +
        safetyInstruction
    });

  } else if (weather?.isHot) {

    recommendations.splice(1, 0, {
      id: "hot",
      title: "Beat the heat",
      description:
        "Refreshing drinks and lighter meals.",
      icon: "cold",
      color: "blue",

      prompt:
        "The weather is hot. " +
        "Recommend refreshing drinks or light meals if available. " +
        budgetInstruction + " " +
        safetyInstruction
    });

  } else if (weather?.isCold) {

    recommendations.splice(1, 0, {
      id: "cold",
      title: "Warm and comforting",
      description:
        "Discover hot meals and comforting food.",
      icon: "flame",
      color: "orange",

      prompt:
        "The weather is cold. " +
        "Recommend warm soups or comforting meals. " +
        budgetInstruction + " " +
        safetyInstruction
    });

  }

  return recommendations;
}