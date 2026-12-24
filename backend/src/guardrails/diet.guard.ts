
import { ApiError } from "../utils/ApiError.js";

export type Diet =
  | "veg"
  | "jain"
  | "eggetarian"
  | "nonveg";

interface DietDish {
  veg_type: string;
  jain_friendly: boolean;
}

export function isDietAllowed(
  dish: DietDish,
  diet: Diet
): boolean {

  switch (diet) {

    case "veg":
      return dish.veg_type === "veg";

    case "jain":
      return (
        dish.veg_type === "veg" &&
        dish.jain_friendly === true
      );

    case "eggetarian":
      return (
        dish.veg_type === "veg" ||
        dish.veg_type === "egg"
      );

    case "nonveg":
      return [
        "veg",
        "egg",
        "nonveg"
      ].includes(dish.veg_type);

    default:
      return false;
  }
}

export function assertDietAllowed(
  dish: DietDish,
  profileDiet: Diet,
  requestedDiet?: Diet
): void {

  if (!isDietAllowed(dish, profileDiet)) {
    throw new ApiError(
      422,
      "This dish violates your dietary preferences"
    );
  }

  if (
    requestedDiet &&
    !isDietAllowed(dish, requestedDiet)
  ) {
    throw new ApiError(
      422,
      "This dish violates the requested diet"
    );
  }
}
