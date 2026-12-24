import mongoose from "mongoose";

import {
  randomUUID,
  createHash
} from "node:crypto";

import { Cart } from "../models/Cart.js";
import { User } from "../models/User.js";
import { Order } from "../models/Order.js";

import {
  Confirmation
} from "../models/Confirmation.js";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

import {
  getOrCreateCart,
  validateCart
} from "./cart.service.js";

import type {
  PlaceOrderInput,
  FirstApprovalInput,
  ExtraApprovalInput
} from "../schemas/commerce.schema.js";

import {
  assertConfirmationValid,
  assertHighValueApproval
} from "../guardrails/confirmation.guard.js";

import {
  generateSecureToken,
  hashToken,
  secureCompare
} from "../utils/security.js";

import {
  requiresHighValueConfirmation
} from "../guardrails/budget.guard.js";

type CartSnapshot = Awaited<
  ReturnType<typeof validateCart>
>;

function createCartHash(
  snapshot: CartSnapshot
): string {

  const payload = JSON.stringify({
    cartId: snapshot.cartId,
    version: snapshot.version,

    items: [...snapshot.items].sort(
      (a, b) =>
        a.dishId.localeCompare(b.dishId)
    ),

    total: snapshot.total,
    etaMinutes: snapshot.etaMinutes,

    profile: snapshot.profile,

    constraints: snapshot.constraints
  });

  return createHash("sha256")
    .update(payload)
    .digest("hex");
}

// ======================================
// PREVIEW ORDER
// ======================================

export async function previewOrder(
  userId: string
) {

  const cart = await getOrCreateCart(userId);

  if (cart.items.length === 0) {
    throw new ApiError(422, "Cart is empty");
  }

  const snapshot = await validateCart(
    userId,
    cart
  );

  if (!snapshot.profile.address.trim()) {
    throw new ApiError(
      422,
      "Delivery address is required"
    );
  }

  const confirmationId = randomUUID();

  const expiresAt = new Date(
    Date.now() +
    env.CONFIRMATION_TTL_SECONDS * 1000
  );

  const requiresExtraConfirmation =
    requiresHighValueConfirmation(
      snapshot.total,
      env.HIGH_VALUE_ORDER_LIMIT
    );

  await Confirmation.create({
    confirmationId,

    userId,

    cartId: cart._id,

    cartVersion: cart.version,

    cartHash: createCartHash(snapshot),

    total: snapshot.total,

    requiresExtraConfirmation,

    expiresAt,

    used: false
  });

  return {
    confirmationId,

    expiresAt,

    requiresConfirmation: true,

    requiresExtraConfirmation,

    items: snapshot.items,

    subtotal: snapshot.subtotal,

    deliveryFee: snapshot.deliveryFee,

    total: snapshot.total,

    etaMinutes: snapshot.etaMinutes,

    address: snapshot.profile.address,

    message: requiresExtraConfirmation
      ? "High-value order. Additional confirmation required."
      : "Review your order and confirm before placing it."
  };
}

// ======================================
// FIRST APPROVAL
// ======================================

export async function approveOrder(
  userId: string,
  input: FirstApprovalInput
) {
  const confirmation = await Confirmation.findOne({
    confirmationId: input.confirmationId,
    userId
  });

  if (!confirmation) {
    throw new ApiError(409, "Invalid confirmation");
  }

  assertConfirmationValid(confirmation, userId);

  const cart = await Cart.findOne({
    _id: confirmation.cartId,
    userId
  });

  if (!cart || cart.version !== confirmation.cartVersion) {
    throw new ApiError(409, "Cart changed. Preview again.");
  }

  const snapshot = await validateCart(userId, cart);

  if (createCartHash(snapshot) !== confirmation.cartHash) {
    throw new ApiError(409, "Order details changed. Preview again.");
  }

  const challenge = confirmation.requiresExtraConfirmation
    ? generateSecureToken()
    : null;

  const now = new Date();

  const updated = await Confirmation.findOneAndUpdate(
    {
      _id: confirmation._id,
      userId,
      used: false,
      firstApprovedAt: null,
      expiresAt: { $gt: now }
    },
    {
      $set: {
        firstApprovedAt: now,
        extraApprovedAt: null,
        approvalChallengeHash: challenge ? hashToken(challenge) : null
      }
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(409, "Confirmation already approved or expired");
  }

  return {
    confirmationId: confirmation.confirmationId,
    total: confirmation.total,
    approved: true,
    requiresExtraConfirmation: confirmation.requiresExtraConfirmation,
    approvalChallenge: challenge,
    message: confirmation.requiresExtraConfirmation
      ? "Please confirm this high-value order again."
      : "Order approved."
  };
}

// ======================================
// EXTRA APPROVAL
// ======================================

export async function approveHighValueOrder(
  userId: string,
  input: ExtraApprovalInput
) {
  const confirmation = await Confirmation.findOne({
    confirmationId: input.confirmationId,
    userId
  });

  if (!confirmation) {
    throw new ApiError(409, "Invalid confirmation");
  }

  assertConfirmationValid(confirmation, userId);

  if (!confirmation.requiresExtraConfirmation) {
    throw new ApiError(400, "Extra approval is not required");
  }

  if (!confirmation.firstApprovedAt || !confirmation.approvalChallengeHash) {
    throw new ApiError(409, "First approval is required");
  }

  if (confirmation.extraApprovedAt) {
    throw new ApiError(409, "Extra approval already completed");
  }

  const incomingHash = hashToken(input.approvalChallenge);

  if (!secureCompare(incomingHash, confirmation.approvalChallengeHash)) {
    throw new ApiError(409, "Invalid approval challenge");
  }

  const now = new Date();

  const result = await Confirmation.updateOne(
    {
      _id: confirmation._id,
      userId,
      used: false,
      extraApprovedAt: null,
      approvalChallengeHash: incomingHash,
      expiresAt: { $gt: now }
    },
    {
      $set: {
        extraApprovedAt: now,
        approvalChallengeHash: null
      }
    }
  );

  if (result.modifiedCount !== 1) {
    throw new ApiError(409, "Approval expired or already used");
  }

  return {
    confirmationId: confirmation.confirmationId,
    approved: true,
    extraApproved: true,
    message: "High-value order approval completed."
  };
}

// ======================================
// PLACE ORDER
// ======================================

export async function placeOrder(
  userId: string,
  input: PlaceOrderInput
) {

  const session = await mongoose.startSession();

  const orderId = randomUUID();

  try {

    const result = await session.withTransaction(
      async () => {

        const confirmation =
          await Confirmation.findOne({
            confirmationId: input.confirmationId,
            userId
          }).session(session);

        if (!confirmation) {
          throw new ApiError(
            409,
            "Invalid confirmation ID"
          );
        }

        assertConfirmationValid(confirmation, userId);
        assertHighValueApproval(confirmation);

        const cart = await Cart.findOne({
          _id: confirmation.cartId,
          userId
        }).session(session);

        if (!cart || cart.items.length === 0) {
          throw new ApiError(
            409,
            "Cart is empty or unavailable"
          );
        }

        if (
          cart.version !==
          confirmation.cartVersion
        ) {
          throw new ApiError(
            409,
            "Cart has changed. Preview your order again."
          );
        }

        const snapshot = await validateCart(
          userId,
          cart,
          session
        );

        if (
          createCartHash(snapshot) !==
          confirmation.cartHash
        ) {
          throw new ApiError(
            409,
            "Order details have changed. Generate a new preview."
          );
        }

        if (
          snapshot.total !== confirmation.total
        ) {
          throw new ApiError(
            409,
            "Order total has changed"
          );
        }

        if (
          requiresHighValueConfirmation(
            snapshot.total,
            env.HIGH_VALUE_ORDER_LIMIT
          )
        ) {
          if (!confirmation.requiresExtraConfirmation) {
            throw new ApiError(
              409,
              "High-value order requires a new preview"
            );
          }

          assertHighValueApproval(confirmation);
        }

        // Write-lock the profile during checkout.
        // Concurrent profile changes cause a
        // transaction conflict and retry.

        const profile = await User.findById(
          userId
        ).session(session);

        if (!profile) {
          throw new ApiError(
            404,
            "User not found"
          );
        }

        const profileLock = await User.updateOne(
          {
            _id: userId,
            updatedAt: profile.updatedAt
          },
          {
            $set: {
              updatedAt: new Date()
            }
          },
          {
            session
          }
        );

        if (profileLock.matchedCount !== 1) {
          throw new ApiError(
            409,
            "Profile has changed"
          );
        }

        const consumed =
          await Confirmation.updateOne(
            {
              _id: confirmation._id,

              userId,

              used: false,

              expiresAt: {
                $gt: new Date()
              }
            },
            {
              $set: {
                used: true,
                usedAt: new Date()
              }
            },
            {
              session
            }
          );

        if (consumed.modifiedCount !== 1) {
          throw new ApiError(
            409,
            "Confirmation is no longer valid"
          );
        }

        const now = new Date();

        const [order] = await Order.create(
          [
            {
              orderId,

              userId,

              confirmationId:
                input.confirmationId,

              items: snapshot.items.map(
                item => ({
                  dishId: item.dishId,
                  restaurantId: item.restaurantId,
                  name: item.name,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice
                })
              ),

              subtotal: snapshot.subtotal,

              deliveryFee: snapshot.deliveryFee,

              total: snapshot.total,

              etaMinutes: snapshot.etaMinutes,

              status: "PLACED",

              address: snapshot.profile.address,

              statusHistory: [
                {
                  status: "PLACED",
                  timestamp: now
                }
              ],

              nextStatusAt: new Date(
                now.getTime() + 10000
              )
            }
          ],
          {
            session
          }
        );

        cart.items.splice(
          0,
          cart.items.length
        );

        cart.budgetLimit = null;

        cart.maxEtaMinutes = null;

        cart.additionalAllergens = [];

        cart.requestedDiet = undefined;

        cart.version += 1;

        await cart.save({
          session
        });

        return order.toObject();
      }
    );

    return result;

  } finally {

    await session.endSession();
  }
}

// ======================================
// TRACK ORDER
// ======================================

export async function trackOrder(
  userId: string,
  orderId: string
) {

  const order = await Order.findOne({
    userId,
    orderId
  });

  if (!order) {
    throw new ApiError(
      404,
      "Order not found"
    );
  }

  return order;
}

// ======================================
// GET USER ORDERS
// ======================================

export async function getUserOrders(
  userId: string
) {

  return Order.find({
    userId
  })
  .sort({
    createdAt: -1
  })
  .limit(100);
}

// ======================================
// CANCEL ORDER
// ======================================

export async function cancelOrder(
  userId: string,
  orderId: string
) {

  const now = new Date();

  const order = await Order.findOneAndUpdate(
    {
      userId,

      orderId,

      status: {
        $in: [
          "PLACED",
          "ACCEPTED"
        ]
      }
    },
    {
      $set: {
        status: "CANCELLED",

        cancelledAt: now,

        nextStatusAt: null
      },

      $push: {
        statusHistory: {
          status: "CANCELLED",
          timestamp: now
        }
      }
    },
    {
      new: true
    }
  );

  if (!order) {

    const existing = await Order.findOne({
      userId,
      orderId
    });

    if (!existing) {
      throw new ApiError(
        404,
        "Order not found"
      );
    }

    throw new ApiError(
      409,
      `Order cannot be cancelled in ${existing.status} status`
    );
  }

  return order;
}
