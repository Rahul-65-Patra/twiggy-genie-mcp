import {
  describe,
  it,
  expect
} from "vitest";

import {
  getIndianHour,
  getMealContext,
  getWeatherCondition,
  buildRecommendations
} from "../lib/recommendations";

import type {
  WeatherData
} from "../lib/recommendations";

const baseWeather: WeatherData = {
  city: "Bengaluru",
  temperature: 25,
  weatherCode: 0,
  condition: "Clear sky",
  isRainy: false,
  isHot: false,
  isCold: false,
  observedAt: "2026-12-26T12:00"
};

describe("Indian local time", () => {

  it("converts UTC to Indian time", () => {

    const date = new Date(
      "2026-12-26T02:00:00Z"
    );

    expect(getIndianHour(date))
      .toBe(7);

  });

});

describe("Meal period", () => {

  it.each([
    [5, "breakfast"],
    [10, "breakfast"],
    [11, "lunch"],
    [15, "lunch"],
    [16, "snacks"],
    [18, "snacks"],
    [19, "dinner"],
    [22, "dinner"],
    [23, "late-night"],
    [0, "late-night"],
    [4, "late-night"]
  ])(
    "classifies hour %s as %s",
    (hour, expected) => {

      expect(
        getMealContext(Number(hour)).period
      ).toBe(expected);

    }
  );

});

describe("Weather conditions", () => {

  it("recognizes clear sky", () => {

    expect(
      getWeatherCondition(0)
    ).toBe("Clear sky");

  });

  it("recognizes rain", () => {

    expect(
      getWeatherCondition(61)
    ).toBe("Rainy");

  });

  it("recognizes thunderstorm", () => {

    expect(
      getWeatherCondition(95)
    ).toBe("Thunderstorm");

  });

  it("handles unknown weather", () => {

    expect(
      getWeatherCondition(999)
    ).toBe("Unknown conditions");

  });

});

describe("Smart recommendations", () => {

  const meal = getMealContext(13);

  it("works without weather", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        null
      );

    expect(result).toHaveLength(4);

  });

  it("recommends rainy day food", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        {
          ...baseWeather,
          weatherCode: 61,
          isRainy: true
        }
      );

    expect(
      result.some(
        item => item.id === "rain"
      )
    ).toBe(true);

  });

  it("recommends food for hot weather", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        {
          ...baseWeather,
          temperature: 36,
          isHot: true
        }
      );

    expect(
      result.some(
        item => item.id === "hot"
      )
    ).toBe(true);

  });

  it("recommends food for cold weather", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        {
          ...baseWeather,
          temperature: 12,
          isCold: true
        }
      );

    expect(
      result.some(
        item => item.id === "cold"
      )
    ).toBe(true);

  });

  it("includes budget constraints", () => {

    const result =
      buildRecommendations(
        meal,
        300,
        null
      );

    for (const item of result) {

      expect(item.prompt)
        .toContain("₹300");

    }

  });

  it("does not invent a missing budget", () => {

    const result =
      buildRecommendations(
        meal,
        0,
        null
      );

    for (const item of result) {

      expect(item.prompt)
        .toContain("saved meal budget");

    }

  });

  it("includes diet and allergen instructions", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        null
      );

    for (const item of result) {

      expect(item.prompt)
        .toContain("diet and allergens");

    }

  });

  it("does not authorize automatic ordering", () => {

    const result =
      buildRecommendations(
        meal,
        500,
        null
      );

    for (const item of result) {

      expect(item.prompt)
        .toContain(
          "Do not modify my cart or place an order"
        );

    }

  });

});