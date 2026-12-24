import mongoose from "mongoose";
import dns from "node:dns";
import { env } from "./env.js";

// Configure DNS servers
dns.setServers(["1.1.1.1", "8.8.8.8"]);  

export async function connectDatabase() {
  try { 
    await mongoose.connect(env.MONGODB_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
}