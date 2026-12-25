"use client";

import { useState } from "react";
import {
  Users,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";

interface GroupOrderProps {
  onSubmit: (prompt: string) => void;
}

export default function GroupOrder({
  onSubmit,
}: GroupOrderProps) {
  const [people, setPeople] = useState(4);
  const [budget, setBudget] = useState("1200");
  const [diet, setDiet] = useState("veg");
  const [allergies, setAllergies] = useState("");

  const totalBudget = Number(budget);

  const validBudget =
    Number.isFinite(totalBudget) &&
    totalBudget > 0;

  function handleSubmit() {
    if (!validBudget) return;

    onSubmit(
      `Help me plan a group meal for ${people} people.
       Total budget: ₹${totalBudget}, including fees.
       Requested dietary preference: ${diet}.
       Group allergies: ${
         allergies.trim() || "Not specified"
       }.
       Ask about any unknown allergies.
       Respect my saved dietary restrictions.
       Suggest suitable portions and show the total.
       Do not place an order without confirmation.`
    );
  }

  return (
    <div
      className="space-y-5 rounded-3xl border
      border-border bg-surface p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div
          className="rounded-xl bg-orange-500/10
          p-3 text-orange-500"
        >
          <Users size={24} />
        </div>

        <div>
          <h2 className="font-bold">
            Plan a group meal
          </h2>
          <p className="text-sm text-muted">
            Good food is better together.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          Number of people
        </span>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Remove person"
            onClick={() =>
              setPeople((value) =>
                Math.max(2, value - 1)
              )
            }
            className="rounded-lg border
              border-border p-2"
          >
            <Minus size={17} />
          </button>

          <span className="font-bold">
            {people}
          </span>

          <button
            type="button"
            aria-label="Add person"
            onClick={() =>
              setPeople((value) =>
                Math.min(50, value + 1)
              )
            }
            className="rounded-lg border
              border-border p-2"
          >
            <Plus size={17} />
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="group-budget"
          className="text-sm font-medium"
        >
          Total budget (₹)
        </label>

        <input
          id="group-budget"
          type="number"
          min={1}
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="mt-2 w-full rounded-xl border
            border-border bg-background p-3
            outline-none focus:border-primary"
        />
      </div>

      <div>
        <label
          htmlFor="group-diet"
          className="text-sm font-medium"
        >
          Food preference
        </label>

        <select
          id="group-diet"
          value={diet}
          onChange={(e) => setDiet(e.target.value)}
          className="mt-2 w-full rounded-xl border
            border-border bg-background p-3"
        >
          <option value="veg">Vegetarian</option>
          <option value="jain">Jain</option>
          <option value="eggetarian">
            Eggetarian
          </option>
          <option value="nonveg">
            Non-vegetarian options allowed
          </option>
        </select>
      </div>

      <div>
        <label
          htmlFor="group-allergies"
          className="text-sm font-medium"
        >
          Group allergies
        </label>

        <input
          id="group-allergies"
          value={allergies}
          onChange={(e) =>
            setAllergies(e.target.value)
          }
          placeholder="Peanut, dairy, gluten..."
          className="mt-2 w-full rounded-xl border
            border-border bg-background p-3"
        />
      </div>

      <div
        className="flex items-center justify-between
        rounded-xl bg-green-500/10 p-3"
      >
        <span className="text-sm">
          Budget per person
        </span>

        <span className="font-bold text-green-500">
          ₹
          {validBudget
            ? (totalBudget / people).toFixed(2)
            : "0"}
        </span>
      </div>

      <button
        type="button"
        disabled={!validBudget}
        onClick={handleSubmit}
        className="flex w-full items-center
          justify-center gap-2 rounded-xl
          bg-primary py-3 font-semibold text-white
          disabled:opacity-40"
      >
        <Sparkles size={18} />
        Generate meal plan
      </button>
    </div>
  );
}