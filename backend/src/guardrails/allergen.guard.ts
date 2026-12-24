
import { ApiError } from "../utils/ApiError.js";

const ALLERGEN_ALIASES: Record<string, string> = {
  peanut: "peanut",
  peanuts: "peanut",
  groundnut: "peanut",
  groundnuts: "peanut",
  "ground nut": "peanut",
  "ground nuts": "peanut",

  milk: "dairy",
  dairy: "dairy",
  lactose: "dairy",
  casein: "dairy",
  whey: "dairy",

  egg: "egg",
  eggs: "egg",

  wheat: "wheat",
  gluten: "gluten",

  soy: "soy",
  soya: "soy",
  soybean: "soy",
  soybeans: "soy",
  "soy bean": "soy",

  "tree nut": "tree nut",
  "tree nuts": "tree nut",
  treenut: "tree nut",
  treenuts: "tree nut",

  almond: "almond",
  almonds: "almond",

  cashew: "cashew",
  cashews: "cashew",

  walnut: "walnut",
  walnuts: "walnut",

  pistachio: "pistachio",
  pistachios: "pistachio",

  hazelnut: "hazelnut",
  hazelnuts: "hazelnut",

  sesame: "sesame",
  "sesame seeds": "sesame",

  fish: "fish",

  shellfish: "shellfish",
  shrimp: "shrimp",
  shrimps: "shrimp",
  prawn: "shrimp",
  prawns: "shrimp",

  crab: "crab",
  crabs: "crab",

  lobster: "lobster",
  lobsters: "lobster",

  mustard: "mustard",

  sulphites: "sulfite",
  sulfites: "sulfite",
  sulphite: "sulfite",
  sulfite: "sulfite"
};

const ALLERGEN_GROUPS: Record<string, string[]> = {
  "tree nut": [
    "almond",
    "cashew",
    "walnut",
    "pistachio",
    "hazelnut"
  ],

  shellfish: [
    "shrimp",
    "crab",
    "lobster"
  ],

  gluten: [
    "wheat",
    "barley",
    "rye"
  ],

  nuts: [
    "peanut",
    "tree nut",
    "almond",
    "cashew",
    "walnut",
    "pistachio",
    "hazelnut"
  ]
};

export function normalizeAllergen(
  value: string
): string {

  const normalized = value
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ");

  return ALLERGEN_ALIASES[normalized]
    ?? normalized;
}

export function mergeAllergens(
  ...groups: string[][]
): string[] {

  return [
    ...new Set(
      groups
        .flat()
        .map(normalizeAllergen)
        .filter(Boolean)
    )
  ];
}

function expandAllergen(
  allergen: string
): Set<string> {

  const normalized =
    normalizeAllergen(allergen);

  return new Set([
    normalized,
    ...(ALLERGEN_GROUPS[normalized] ?? [])
  ]);
}

export function findAllergenConflicts(
  dishAllergens: string[],
  userAllergens: string[]
): string[] {

  const dish = mergeAllergens(
    dishAllergens
  );

  const user = mergeAllergens(
    userAllergens
  );

  return dish.filter(dishAllergen => {

    const dishGroup =
      expandAllergen(dishAllergen);

    return user.some(userAllergen => {

      const userGroup =
        expandAllergen(userAllergen);

      return [...dishGroup].some(
        value => userGroup.has(value)
      );
    });
  });
}

function hasValidAllergenData(
  value: unknown
): value is string[] {

  return (
    Array.isArray(value) &&
    value.every(
      item =>
        typeof item === "string" &&
        item.trim().length > 0 &&
        ![
          "unknown",
          "not specified",
          "not available"
        ].includes(item.trim().toLowerCase())
    )
  );
}

export function isAllergenSafe(
  dishAllergens: unknown,
  userAllergens: string[]
): boolean {

  if (!hasValidAllergenData(dishAllergens)) {
    return false;
  }

  return findAllergenConflicts(
    dishAllergens,
    userAllergens
  ).length === 0;
}

export function assertAllergenSafe(
  dishAllergens: unknown,
  userAllergens: string[]
): void {

  if (!hasValidAllergenData(dishAllergens)) {

    throw new ApiError(
      422,
      "Reliable allergen information is unavailable"
    );
  }

  const conflicts = findAllergenConflicts(
    dishAllergens,
    userAllergens
  );

  if (conflicts.length > 0) {

    throw new ApiError(
      422,
      `Allergen conflict: ${conflicts.join(", ")}`
    );
  }
}
