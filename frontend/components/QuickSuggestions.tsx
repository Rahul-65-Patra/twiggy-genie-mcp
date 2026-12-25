"use client";

import {
  Flame,
  Wallet,
  Leaf,
  Timer,
  Users,
  CakeSlice,
  ArrowUpRight,
} from "lucide-react";

const suggestions = [
  {
    title: "Something spicy",
    description: "Find your perfect spicy meal",
    prompt: "Suggest a spicy meal for me.",
    icon: Flame,
    color: "text-orange-500 bg-orange-500/10",
  },
  {
    title: "Under ₹300",
    description: "Delicious budget meals",
    prompt: "Find me a meal under ₹300 including fees.",
    icon: Wallet,
    color: "text-green-500 bg-green-500/10",
  },
  {
    title: "Pure vegetarian",
    description: "Explore vegetarian options",
    prompt: "Suggest a delicious vegetarian meal.",
    icon: Leaf,
    color: "text-emerald-500 bg-emerald-500/10",
  },
  {
    title: "Quick delivery",
    description: "Meals within 30 minutes",
    prompt: "Find food with delivery ETA within 30 minutes.",
    icon: Timer,
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    title: "Group meals",
    description: "Food for friends and family",
    prompt: "Help me plan a group meal.",
    icon: Users,
    color: "text-purple-500 bg-purple-500/10",
  },
  {
    title: "Sweet cravings",
    description: "Explore tasty desserts",
    prompt: "Suggest a dessert within my budget.",
    icon: CakeSlice,
    color: "text-pink-500 bg-pink-500/10",
  },
];

interface QuickSuggestionsProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

export default function QuickSuggestions({
  onSelect,
  disabled,
}: QuickSuggestionsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {suggestions.map((item) => {
        const Icon = item.icon;

        return (
          <button
            type="button"
            key={item.title}
            disabled={disabled}
            onClick={() => onSelect(item.prompt)}
            className="group rounded-2xl border
              border-border bg-surface p-4 text-left
              transition-all hover:-translate-y-0.5
              hover:border-primary/50 hover:shadow-md
              disabled:opacity-50"
          >
            <div className="flex justify-between">
              <div
                className={`rounded-xl p-2.5 ${item.color}`}
              >
                <Icon size={21} />
              </div>

              <ArrowUpRight
                size={17}
                className="text-muted
                  group-hover:text-primary"
              />
            </div>

            <h3 className="mt-3 text-sm font-semibold">
              {item.title}
            </h3>

            <p className="mt-1 text-xs text-muted">
              {item.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}