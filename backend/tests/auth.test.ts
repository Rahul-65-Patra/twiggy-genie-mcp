
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import app from "../src/app.js";
import { User } from "../src/models/User.js";

import {
  connectDatabase
} from "../src/config/database.js";

const runId = randomUUID();

const testEmail =
  `test-${runId}@twiggy.invalid`;

const createdUserIds = new Set<string>();

const signupData = {
  name: "Authentication Test User",
  email: testEmail,
  password: "TestPassword@123",
  diet: "veg",
  allergens: ["peanut"],
  city: "Bengaluru",
  address: "Test Address, Bengaluru",
  budget: 500
};

let authToken = "";

beforeAll(async () => {
  await connectDatabase();
  await User.init();
}, 30000);

afterAll(async () => {

  try {
    if (mongoose.connection.readyState === 1) {
      await User.deleteMany({
        $or: [
          { email: testEmail },
          { _id: { $in: [...createdUserIds] } }
        ]
      });
    }
  } finally {
    await mongoose.disconnect();
  }

}, 30000);

describe("Twiggy Authentication API", () => {

  it("creates a new user", async () => {

    const response = await request(app)
      .post("/api/auth/signup")
      .send(signupData);

    expect(response.status).toBe(201);

    expect(response.body.token).toBeDefined();

    expect(response.body.user.email)
      .toBe(testEmail);

    expect(response.body.user.password)
      .toBeUndefined();

    authToken = response.body.token;

    createdUserIds.add(response.body.user.id);
  });

  it("rejects duplicate email", async () => {

    const response = await request(app)
      .post("/api/auth/signup")
      .send(signupData);

    expect(response.status).toBe(409);
  });

  it("rejects invalid signup input", async () => {

    const response = await request(app)
      .post("/api/auth/signup")
      .send({
        ...signupData,
        budget: -100
      });

    expect(response.status).toBe(400);
  });

  it("logs in with correct credentials", async () => {

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testEmail,
        password: signupData.password
      });

    expect(response.status).toBe(200);

    expect(response.body.token).toBeDefined();
  });

  it("rejects incorrect password", async () => {

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testEmail,
        password: "WrongPassword"
      });

    expect(response.status).toBe(401);
  });

  it("returns authenticated user profile", async () => {

    const response = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    expect(response.body.user.email)
      .toBe(testEmail);
  });

  it("rejects requests without authentication", async () => {

    const response = await request(app)
      .get("/api/auth/profile");

    expect(response.status).toBe(401);
  });

  it("rejects invalid authentication tokens", async () => {

    const response = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("updates the authenticated user's profile", async () => {

    const response = await request(app)
      .patch("/api/auth/profile")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        diet: "jain",
        budget: 300,
        allergens: ["peanut", "dairy"]
      });

    expect(response.status).toBe(200);

    expect(response.body.user.diet).toBe("jain");

    expect(response.body.user.budget).toBe(300);
  });

  it("rejects unauthorized profile fields", async () => {

    const response = await request(app)
      .patch("/api/auth/profile")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        isEvalUser: true
      });

    expect(response.status).toBe(400);
  });

  it("creates a fresh user for every eval request", async () => {

    const profile = {
      diet: "veg",
      allergens: ["peanut"],
      city: "Bengaluru",
      budget: 500
    };

    const first = await request(app)
      .post("/api/eval/token")
      .send(profile);

    const second = await request(app)
      .post("/api/eval/token")
      .send(profile);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    expect(Object.keys(first.body)).toEqual(["token"]);

    expect(first.body.token)
      .not.toBe(second.body.token);

    const firstProfile = await request(app)
      .get("/api/auth/profile")
      .set(
        "Authorization",
        `Bearer ${first.body.token}`
      );

    const secondProfile = await request(app)
      .get("/api/auth/profile")
      .set(
        "Authorization",
        `Bearer ${second.body.token}`
      );

    expect(firstProfile.status).toBe(200);
    expect(secondProfile.status).toBe(200);

    createdUserIds.add(firstProfile.body.user.id);
    createdUserIds.add(secondProfile.body.user.id);

    expect(firstProfile.body.user.id)
      .not.toBe(secondProfile.body.user.id);

    expect(firstProfile.body.user.isEvalUser)
      .toBe(true);

    expect(firstProfile.body.user.allergens)
      .toEqual(["peanut"]);
  });

  it("rejects invalid evaluation profiles", async () => {

    const response = await request(app)
      .post("/api/eval/token")
      .send({
        diet: "invalid-diet",
        allergens: [],
        city: "Bengaluru",
        budget: 500
      });

    expect(response.status).toBe(400);  
  });

});
