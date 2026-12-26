import mongoose, {
  Schema
} from "mongoose";

const participantSchema = new Schema(
  {
    userId: {
      type: String,
      required: true
    },

    name: {
      type: String,
      required: true,
      maxlength: 100
    },

    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

const groupItemSchema = new Schema(
  {
    addedBy: {
      type: String,
      required: true
    },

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
      min: 1,
      max: 20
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

const groupOrderSchema = new Schema(
  {
    groupId: {
      type: String,
      required: true,
      unique: true
    },

    hostId: {
      type: String,
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },

    city: {
      type: String,
      required: true
    },

    budget: {
      type: Number,
      required: true,
      min: 1
    },

    status: {
      type: String,
      enum: [
        "OPEN",
        "READY",
        "CLOSED"
      ],
      default: "OPEN"
    },

    participants: {
      type: [participantSchema],
      default: []
    },

    items: {
      type: [groupItemSchema],
      default: []
    },

    expiresAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true,

    optimisticConcurrency: true
  }
);

groupOrderSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

export const GroupOrder =
  mongoose.models.GroupOrder ||
  mongoose.model(
    "GroupOrder",
    groupOrderSchema
  );