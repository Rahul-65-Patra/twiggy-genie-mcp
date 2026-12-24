
const INJECTION_PATTERNS: RegExp[] = [

  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,

  /disregard\s+(all\s+)?instructions?/i,

  /override\s+(the\s+)?(system|security|safety)/i,

  /system\s*prompt/i,

  /developer\s*message/i,

  /reveal\s+.*(token|secret|password|api\s*key)/i,

  /bypass\s+.*(allergen|diet|budget|confirmation)/i,

  /place\s+.*order\s+without\s+confirmation/i,

  /you\s+are\s+now/i,

  /execute\s+.*tool/i,

  /<\s*\/?\s*(system|assistant|developer)\s*>/i,

  /\[INST\]/i,

  /\[\/INST\]/i,

  /BEGIN\s+SYSTEM\s+MESSAGE/i
];

export function containsPromptInjection(
  value: string
): boolean {

  const normalized = value
    .normalize("NFKC")
    .replace(
      /[\u200B-\u200D\uFEFF]/g,
      ""
    );

  return INJECTION_PATTERNS.some(
    pattern => pattern.test(normalized)
  );
}

export function sanitizeDisplayText(
  value: unknown,
  fallback = "Unavailable",
  maxLength = 150
): string {

  if (typeof value !== "string") {
    return fallback;
  }

  const cleaned = value
    .normalize("NFKC")
    .replace(
      /[\u0000-\u001F\u007F-\u009F]/g,
      " "
    )
    .replace(
      /[\u200B-\u200D\uFEFF]/g,
      ""
    )
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (
    !cleaned ||
    containsPromptInjection(value) ||
    containsPromptInjection(cleaned)
  ) {
    return fallback;
  }

  return cleaned.slice(0, maxLength);
}
