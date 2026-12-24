
import { Schema, model } from "mongoose";

const confirmationSchema = new Schema(
  {
    confirmationId: {
      type: String,
      required: true,
      unique: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    cartId: {
      type: Schema.Types.ObjectId,
      ref: "Cart",
      required: true,
    },

    cartVersion: {
      type: Number,
      required: true,
    },

    cartHash: {
      type: String,
      required: true,
    },

    total: {
      type: Number,
      required: true,
    },

    requiresExtraConfirmation: {
      type: Boolean,
      default: false,
    },

    // First approval timestamp
    firstApprovedAt: {
      type: Date,
      default: null,
    },

    // Extra approval timestamp
    extraApprovedAt: {
      type: Date,
      default: null,
    },

    // Secure approval challenge hash
    approvalChallengeHash: {
      type: String,
      default: null,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    used: {
      type: Boolean,
      default: false,
    },

    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically remove expired confirmations
confirmationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

export const Confirmation = model(
  "Confirmation",
  confirmationSchema
);
