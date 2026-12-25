"use client";

import { useEffect, useState } from "react";

import {
  Coffee,
  Sun,
  Moon,
  Utensils,
  Sparkles,
} from "lucide-react";

function getRecommendation() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Kolkata",
    }).format(new Date())
  );

  if (hour >= 5 && hour < 11) {
    return {
      title: "Good morning!",
      description: "Start your day with a tasty breakfast.",
      prompt: "Suggest a healthy breakfast for me.",
      icon: Coffee,
    };
  }

  if (hour >= 11 && hour < 16) {
    return {
      title: "It's lunchtime!",
      description: "Discover a satisfying lunch.",
      prompt: "Find a delicious lunch within my budget.",
      icon: Sun,
    };
  }

  if (hour >= 16 && hour < 19) {
    return {
      title: "Evening cravings?",
      description: "Enjoy a delicious evening snack.",
      prompt: "Suggest a light evening snack.",
      icon: Utensils,
    };
  }

  return {
    title: "Ready for dinner?",
    description: "End your day with something delicious.",
    prompt: "Suggest a satisfying dinner for me.",
    icon: Moon,
  };
}

interface SmartRecommendationsProps {
  onSelect: (prompt: string) => void;
}

export default function SmartRecommendations({
  onSelect,
}: SmartRecommendationsProps) {
  const [recommendation, setRecommendation] =
    useState<ReturnType<
      typeof getRecommendation
    > | null>(null);

  useEffect(() => {
    const update = () =>
      setRecommendation(getRecommendation());

    update();

    const timer = window.setInterval(update, 60000);

    return () => window.clearInterval(timer);
  }, []);

  if (!recommendation) return null;

  const Icon = recommendation.icon;

  return (
    <div
      className="rounded-3xl bg-gradient-to-br
      from-orange-600 to-amber-500 p-6 text-white"
    >
      <Icon size={32} />

      <h2 className="mt-4 text-2xl font-bold">
        {recommendation.title}
      </h2>

      <p className="mt-2 text-sm text-white/80">
        {recommendation.description}
      </p>

      <button
        type="button"
        onClick={() =>
          onSelect(recommendation.prompt)
        }
        className="mt-5 flex items-center gap-2
          rounded-xl bg-white px-4 py-3
          text-sm font-semibold text-orange-600"
      >
        <Sparkles size={17} />
        Ask Genie
      </button>
    </div>
  );
}