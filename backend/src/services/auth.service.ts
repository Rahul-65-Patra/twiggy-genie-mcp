
import bcrypt from "bcryptjs";
import { randomUUID, randomBytes } from "node:crypto";

import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { generateToken } from "../utils/jwt.js";
import { CITY_COORDINATES } from "../utils/distance.js";

import type {
  SignupInput,
  LoginInput,
  UpdateProfileInput,
  EvalTokenInput
} from "../schemas/auth.schema.js";

type UserDocument = InstanceType<typeof User>;

const SALT_ROUNDS = 12;

function publicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    diet: user.diet,
    allergens: user.allergens,
    city: user.city,
    address: user.address,
    lat: user.lat,
    lng: user.lng,
    budget: user.budget,
    isEvalUser: user.isEvalUser,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// ======================================
// SIGNUP
// ======================================

export async function signupUser(
  input: SignupInput
) {

  const existingUser = await User.exists({
    email: input.email
  });

  if (existingUser) {
    throw new ApiError(
      409,
      "An account with this email already exists"
    );
  }

  const coordinates = CITY_COORDINATES[input.city];

  if (!coordinates) {
    throw new ApiError(400, "Unsupported city");
  }

  const hashedPassword = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    diet: input.diet,
    allergens: input.allergens,
    city: input.city,
    address: input.address,
    budget: input.budget,

    lat: input.lat ?? coordinates.lat,
    lng: input.lng ?? coordinates.lng,

    isEvalUser: false
  });

  const token = generateToken(
    user._id.toString()
  );

  return {
    token,
    user: publicUser(user)
  };
}

// ======================================
// LOGIN
// ======================================

export async function loginUser(
  input: LoginInput
) {

  const user = await User.findOne({
    email: input.email
  }).select("+password");

  if (!user) {
    throw new ApiError(
      401,
      "Invalid email or password"
    );
  }

  const validPassword = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!validPassword) {
    throw new ApiError(
      401,
      "Invalid email or password"
    );
  }

  const token = generateToken(
    user._id.toString()
  );

  return {
    token,
    user: publicUser(user)
  };
}

// ======================================
// GET PROFILE
// ======================================

export async function getUserProfile(
  userId: string
) {

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return publicUser(user);
}

// ======================================
// UPDATE PROFILE
// ======================================

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
) {

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const updates: Record<string, unknown> = {
    ...input
  };

  const cityChanged =
    input.city !== undefined &&
    input.city !== user.city;

  const addressChanged =
    input.address !== undefined &&
    input.address !== user.address;

  if (
    (cityChanged || addressChanged) &&
    input.lat === undefined
  ) {
    const city = input.city ?? user.city;

    const coordinates = CITY_COORDINATES[city];

    if (!coordinates) {
      throw new ApiError(400, "Unsupported city");
    }

    updates.lat = coordinates.lat;
    updates.lng = coordinates.lng;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: updates
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  return publicUser(updatedUser);
}

// ======================================
// CREATE FRESH EVALUATION USER
// ======================================

export async function createEvalUser(
  input: EvalTokenInput
) {

  const coordinates = CITY_COORDINATES[input.city];

  if (!coordinates) {
    throw new ApiError(400, "Unsupported city");
  }

  const uniqueId = randomUUID();

  const randomPassword = randomBytes(32)
    .toString("hex");

  const hashedPassword = await bcrypt.hash(
    randomPassword,
    SALT_ROUNDS
  );

  const user = await User.create({
    name: `Evaluation User ${uniqueId.slice(0, 8)}`,

    email: `eval-${uniqueId}@twiggy.invalid`,

    password: hashedPassword,

    diet: input.diet,

    allergens: input.allergens,

    city: input.city,

    address: `Evaluation address, ${input.city}`,

    lat: coordinates.lat,

    lng: coordinates.lng,

    budget: input.budget,

    isEvalUser: true
  });

  return {
    token: generateToken(
      user._id.toString()
    )
  };
}
