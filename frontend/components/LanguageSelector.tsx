"use client";

import { Languages } from "lucide-react";

import {
  LANGUAGES,
  type LanguageId,
} from "@/lib/languages";

interface LanguageSelectorProps {
  value: LanguageId;
  onChange: (language: LanguageId) => void;
}

export default function LanguageSelector({
  value,
  onChange,
}: LanguageSelectorProps) {
  return (
    <div
      className="flex items-center gap-2 rounded-xl
      border border-border bg-surface px-3 py-2"
    >
      <Languages size={17} className="text-primary" />

      <select
        aria-label="Chat language"
        value={value}
        onChange={(event) =>
          onChange(event.target.value as LanguageId)
        }
        className="cursor-pointer bg-surface
          text-sm text-foreground outline-none"
      >
        {LANGUAGES.map((language) => (
          <option
            key={language.id}
            value={language.id}
          >
            {language.label}
          </option>
        ))}
      </select>
    </div>
  );
}