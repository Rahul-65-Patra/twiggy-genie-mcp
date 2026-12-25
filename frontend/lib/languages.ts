export const LANGUAGES = [
  {
    id: "en",
    label: "English",
    locale: "en-IN",
    instruction: "Respond in English.",
  },
  {
    id: "hi",
    label: "हिन्दी",
    locale: "hi-IN",
    instruction: "Respond in Hindi.",
  },
  {
    id: "bn",
    label: "বাংলা",
    locale: "bn-IN",
    instruction: "Respond in Bengali.",
  },
  {
    id: "hinglish",
    label: "Hinglish",
    locale: "hi-IN",
    instruction:
      "Respond in natural Roman-script Hinglish.",
  },
] as const;

export type LanguageId =
  (typeof LANGUAGES)[number]["id"];

export function getLanguage(id: LanguageId) {
  return (
    LANGUAGES.find((language) => language.id === id) ??
    LANGUAGES[0]
  );
}