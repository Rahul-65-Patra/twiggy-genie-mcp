
import { Schema, model } from "mongoose";

const dishSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },

    restaurant_id: {
      type: String,
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true
    },

    veg_type: {
      type: String,
      enum: ["veg", "egg", "nonveg"],
      required: true
    },

    jain_friendly: {
      type: Boolean,
      required: true
    },

    spice_level: {
      type: Number,
      required: true,
      min: 0,
      max: 5
    },

    allergens: {
      type: [String],
      required: true,
      default: undefined
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    prep_minutes: {
      type: Number,
      required: true,
      min: 0
    },

    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5
    }
  },
  {
    timestamps: true
  }
);

dishSchema.index({
  restaurant_id: 1,
  veg_type: 1,
  price: 1
});

export const Dish = model("Dish", dishSchema);
