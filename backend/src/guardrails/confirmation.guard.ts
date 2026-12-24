
import { ApiError } from "../utils/ApiError.js";

interface ConfirmationData {

  userId: unknown;

  used: boolean;

  expiresAt: Date;

  requiresExtraConfirmation: boolean;

  firstApprovedAt?: Date | null;

  extraApprovedAt?: Date | null;
}

export function assertConfirmationValid(
  confirmation: ConfirmationData,
  userId: string
): void {

  if (
    String(confirmation.userId) !== userId
  ) {

    throw new ApiError(
      409,
      "Invalid confirmation owner"
    );
  }

  if (confirmation.used) {

    throw new ApiError(
      409,
      "Confirmation already used"
    );
  }

  if (
    confirmation.expiresAt.getTime() <=
    Date.now()
  ) {

    throw new ApiError(
      409,
      "Confirmation expired"
    );
  }
}

export function assertHighValueApproval(
  confirmation: ConfirmationData
): void {

  if (
    !confirmation.requiresExtraConfirmation
  ) {
    return;
  }

  if (
    !confirmation.firstApprovedAt ||
    !confirmation.extraApprovedAt
  ) {

    throw new ApiError(
      422,
      "High-value order requires two approval steps"
    );
  }

  if (
    confirmation.extraApprovedAt.getTime() <
    confirmation.firstApprovedAt.getTime()
  ) {

    throw new ApiError(
      422,
      "Invalid approval sequence"
    );
  }
}
