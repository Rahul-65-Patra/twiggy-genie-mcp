import { Schema, model } from "mongoose";

const cartItemSchema = new Schema(
  {
    dishId: {
      type: String,
      required: true,
    },

    restaurantId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      validate: Number.isInteger,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  },
);

const cartSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    items: {
      type: [cartItemSchema],
      default: [],
    },

    version: {
      type: Number,
      default: 0,
    },

    budgetLimit: {
      type: Number,
      default: null,
    },

    maxEtaMinutes: {
      type: Number,
      default: null,
    },

    additionalAllergens: {
      type: [String],
      default: [],
    },

    requestedDiet: {
      type: String,
      enum: ["veg", "jain", "eggetarian", "nonveg"],
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

export const Cart = model("Cart", cartSchema);
cartSchema.index({ userId: 1 }, { unique: true });
