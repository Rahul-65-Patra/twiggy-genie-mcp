
import { Schema, model } from "mongoose";
import { CITIES } from "./User.js";

const restaurantSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: true
    },

    city: {
      type: String,
      enum: CITIES,
      required: true,
      index: true
    },

    cuisine: {
      type: String,
      required: true,
      index: true
    },

    description: {
      type: String,
      default: "",
      select: false
    },

    lat: {
      type: Number,
      required: true
    },

    lng: {
      type: Number,
      required: true
    },

    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5
    },

    open_hours: {
      type: String,
      required: true
    },

    is_open: {
      type: Boolean,
      required: true
    },

    price_band: {
      type: Number,
      min: 1,
      max: 4,
      required: true
    }
  },
  {
    timestamps: true
  }
);

restaurantSchema.index({
  city: 1,
  cuisine: 1,
  is_open: 1
});

export const Restaurant = model(
  "Restaurant",
  restaurantSchema
);
