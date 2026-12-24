
import { Schema, model } from "mongoose";

export const DIETS = [
  "veg",
  "jain",
  "eggetarian",
  "nonveg"
] as const;

export const CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Chennai",
  "Pune"
] as const;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    diet: {
      type: String,
      enum: DIETS,
      default: "veg"
    },

    allergens: {
      type: [String],
      default: []
    },

    city: {
      type: String,
      enum: CITIES,
      required: true
    },

    address: {
      type: String,
      default: ""
    },

    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },

    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },

    budget: {
      type: Number,
      default: 500,
      min: 1
    },

    isEvalUser: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export const User = model("User", userSchema);
