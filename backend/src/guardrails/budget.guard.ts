
import { ApiError } from "../utils/ApiError.js";

export function toPaise(
  amount: number
): number {

  if (
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    throw new ApiError(
      400,
      "Invalid monetary amount"
    );
  }

  const paise = Math.round(amount * 100);

  if (!Number.isSafeInteger(paise)) {
    throw new ApiError(
      400,
      "Monetary amount exceeds supported range"
    );
  }

  return paise;
}

export function fromPaise(
  amount: number
): number {

  return amount / 100;
}

export function getEffectiveBudget(
  profileBudget: number,
  requestedBudget?: number | null
): number {

  const profile = toPaise(profileBudget);

  if (profile <= 0) {
    throw new ApiError(
      400,
      "Profile budget must be positive"
    );
  }

  if (requestedBudget == null) {
    return fromPaise(profile);
  }

  const requested = toPaise(
    requestedBudget
  );

  if (requested <= 0) {
    throw new ApiError(
      400,
      "Requested budget must be positive"
    );
  }

  return fromPaise(
    Math.min(profile, requested)
  );
}

export function assertWithinBudget(
  total: number,
  budget: number
): void {

  const totalPaise = toPaise(total);
  const budgetPaise = toPaise(budget);

  if (totalPaise > budgetPaise) {

    const excess = fromPaise(
      totalPaise - budgetPaise
    );

    throw new ApiError(
      422,
      `Budget exceeded by ₹${excess.toFixed(2)}`
    );
  }
}

export function requiresHighValueConfirmation(
  total: number,
  threshold = 2000
): boolean {

  return toPaise(total) >
    toPaise(threshold);
}
