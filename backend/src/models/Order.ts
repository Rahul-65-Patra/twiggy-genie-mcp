
import { Schema, model } from "mongoose";

export const ORDER_STATUSES = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED"
] as const;

const orderItemSchema = new Schema(
  {
    dishId: {
      type: String,
      required: true
    },

    restaurantId: {
      type: String,
      required: true
    },

    name: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0
    }
  },
  {
    _id: false
  }
);

const statusHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true
    },

    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

const orderSchema = new Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    confirmationId: {
      type: String,
      required: true,
      unique: true
    },

    items: {
      type: [orderItemSchema],
      required: true
    },

    subtotal: {
      type: Number,
      required: true
    },

    deliveryFee: {
      type: Number,
      default: 0
    },

    total: {
      type: Number,
      required: true
    },

    etaMinutes: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "PLACED"
    },

    address: {
      type: String,
      required: true
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: []
    },

    nextStatusAt: {
      type: Date,
      default: null
    },

    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

orderSchema.index({
  status: 1,
  nextStatusAt: 1
});

export const Order = model("Order", orderSchema);
