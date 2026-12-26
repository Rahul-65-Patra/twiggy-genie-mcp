import mongoose from "mongoose";

import { randomUUID } from "node:crypto";

import { GroupOrder } from
  "../models/GroupOrder.js";

import { User } from
  "../models/User.js";

import { Cart } from
  "../models/Cart.js";

import { Dish } from
  "../models/Dish.js";

import { validateCart } from
  "./cart.service.js";

import { ApiError } from
  "../utils/ApiError.js";

import { sanitizeDisplayText } from
  "../guardrails/injection.guard.js";

import type {
  CreateGroupInput,
  GroupItemInput
} from "../schemas/group-order.schema.js";

const MAX_PARTICIPANTS = 10;

const MAX_ITEMS = 50;

const GROUP_DURATION =
  2 * 60 * 60 * 1000;

interface Participant {
  userId: string;
  name: string;
  joinedAt: Date;
}

interface GroupItem {
  addedBy: string;
  dishId: string;
  restaurantId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

function toPaise(amount: number) {
  return Math.round(amount * 100);
}

// ======================================
// SAFE GROUP SAVE
// ======================================

async function saveGroup(group: any) {
  try {
    await group.save();

  } catch (error) {
    if (
      error instanceof
      mongoose.Error.VersionError
    ) {
      throw new ApiError(
        409,
        "Group changed. Refresh and try again."
      );
    }

    throw error;
  }
}

// ======================================
// GET ACTIVE GROUP
// ======================================

async function findGroup(groupId: string) {
  const group = await GroupOrder.findOne({
    groupId
  });

  if (
    !group ||
    group.expiresAt.getTime() <= Date.now()
  ) {
    throw new ApiError(
      404,
      "Group not found or expired"
    );
  }

  return group;
}

function assertMember(
  group: any,
  userId: string
) {
  const member = group.participants.some(
    (participant: Participant) =>
      participant.userId === userId
  );

  if (!member) {
    throw new ApiError(
      403,
      "Join this group first"
    );
  }
}

function assertOpen(group: any) {
  if (group.status !== "OPEN") {
    throw new ApiError(
      409,
      "Group is no longer open for editing"
    );
  }
}

function assertHost(
  group: any,
  userId: string
) {
  if (group.hostId !== userId) {
    throw new ApiError(
      403,
      "Only the group host can do this"
    );
  }
}

// ======================================
// SERIALIZE SAFE GROUP RESPONSE
// ======================================

function serializeGroup(
  group: any,
  userId: string
) {
  const items =
    group.items as GroupItem[];

  const participants =
    group.participants as Participant[];

  const subtotalPaise = items.reduce(
    (sum, item) =>
      sum +
      toPaise(item.unitPrice) *
      item.quantity,
    0
  );

  const subtotal =
    subtotalPaise / 100;

  return {
    groupId: group.groupId,

    title: group.title,

    city: group.city,

    status: group.status,

    budget: group.budget,

    subtotal,

    remainingBudget:
      Math.max(
        0,
        (
          toPaise(group.budget) -
          subtotalPaise
        ) / 100
      ),

    isHost:
      group.hostId === userId,

    expiresAt: group.expiresAt,

    participants:
      participants.map(participant => ({
        name: participant.name,

        isYou:
          participant.userId === userId,

        isHost:
          participant.userId === group.hostId,

        contribution:
          items
            .filter(item =>
              item.addedBy ===
              participant.userId
            )
            .reduce(
              (sum, item) =>
                sum +
                toPaise(item.unitPrice) *
                item.quantity,
              0
            ) / 100
      })),

    items: items.map(item => ({
      dishId: item.dishId,

      restaurantId:
        item.restaurantId,

      name: item.name,

      quantity: item.quantity,

      unitPrice: item.unitPrice,

      itemTotal:
        toPaise(item.unitPrice) *
        item.quantity / 100,

      addedBy:
        participants.find(
          participant =>
            participant.userId ===
            item.addedBy
        )?.name ?? "Participant",

      isMine:
        item.addedBy === userId
    }))
  };
}

// ======================================
// VALIDATE GROUP SELECTION
// ======================================

async function validateSelection(
  userId: string,
  items: GroupItem[],
  budget?: number
) {
  // Temporary in-memory Cart document.
  // It is NOT saved to MongoDB.

  const cart = new Cart({
    userId,

    items: items.map(item => ({
      dishId: item.dishId,

      restaurantId:
        item.restaurantId,

      name: item.name,

      quantity: item.quantity,

      unitPrice: item.unitPrice
    })),

    budgetLimit: budget,

    additionalAllergens: [],

    version: 0
  });

  return validateCart(
    userId,
    cart
  );
}

// ======================================
// CREATE GROUP
// ======================================

export async function createGroup(
  userId: string,
  input: CreateGroupInput
) {
  const user =
    await User.findById(userId);

  if (!user) {
    throw new ApiError(
      404,
      "User not found"
    );
  }

  if (input.budget > user.budget) {
    throw new ApiError(
      422,
      "Group budget cannot exceed your meal budget"
    );
  }

  const group = await GroupOrder.create({
    groupId: randomUUID(),

    hostId: userId,

    title: sanitizeDisplayText(
      input.title,
      "Group Order"
    ),

    city: user.city,

    budget: input.budget,

    status: "OPEN",

    participants: [
      {
        userId,

        name: sanitizeDisplayText(
          user.name,
          "Host"
        ),

        joinedAt: new Date()
      }
    ],

    items: [],

    expiresAt: new Date(
      Date.now() + GROUP_DURATION
    )
  });

  return serializeGroup(
    group,
    userId
  );
}

// ======================================
// JOIN GROUP
// ======================================

export async function joinGroup(
  userId: string,
  groupId: string
) {
  const group =
    await findGroup(groupId);

  const alreadyJoined =
    group.participants.some(
      (participant: Participant) =>
        participant.userId === userId
    );

  if (alreadyJoined) {
    return serializeGroup(
      group,
      userId
    );
  }

  assertOpen(group);

  if (
    group.participants.length >=
    MAX_PARTICIPANTS
  ) {
    throw new ApiError(
      422,
      "Group is full"
    );
  }

  const user =
    await User.findById(userId);

  if (!user) {
    throw new ApiError(
      404,
      "User not found"
    );
  }

  if (user.city !== group.city) {
    throw new ApiError(
      422,
      "Participants must be in the same delivery city"
    );
  }

  group.participants.push({
    userId,

    name: sanitizeDisplayText(
      user.name,
      "Participant"
    ),

    joinedAt: new Date()
  });

  await saveGroup(group);

  return serializeGroup(
    group,
    userId
  );
}

// ======================================
// GET GROUP
// ======================================

export async function getGroup(
  userId: string,
  groupId: string
) {
  const group =
    await findGroup(groupId);

  assertMember(
    group,
    userId
  );

  return serializeGroup(
    group,
    userId
  );
}

// ======================================
// ADD OR UPDATE OWN ITEM
// ======================================

export async function updateGroupItem(
  userId: string,
  groupId: string,
  input: GroupItemInput
) {
  const group =
    await findGroup(groupId);

  assertMember(group, userId);

  assertOpen(group);

  const existingIndex =
    group.items.findIndex(
      (item: GroupItem) =>
        item.addedBy === userId &&
        item.dishId === input.dishId
    );

  // Removing an item is allowed even
  // when that dish is no longer available.

  if (input.quantity === 0) {
    if (existingIndex >= 0) {
      group.items.splice(
        existingIndex,
        1
      );

      await saveGroup(group);
    }

    return serializeGroup(
      group,
      userId
    );
  }

  const dish = await Dish.findOne({
    id: input.dishId
  });

  if (!dish) {
    throw new ApiError(
      404,
      "Dish not found"
    );
  }

  const item: GroupItem = {
    addedBy: userId,

    dishId: dish.id,

    restaurantId:
      dish.restaurant_id,

    name: sanitizeDisplayText(
      dish.name,
      "Menu item"
    ),

    quantity: input.quantity,

    unitPrice: dish.price
  };

  if (existingIndex >= 0) {
    group.items.set(
      existingIndex,
      item
    );

  } else {
    if (group.items.length >= MAX_ITEMS) {
      throw new ApiError(
        422,
        "Group item limit reached"
      );
    }

    group.items.push(item);
  }

  const items =
    group.items as GroupItem[];

  // Validate the participant's own selection.

  await validateSelection(
    userId,

    items.filter(
      selected =>
        selected.addedBy === userId
    )
  );

  // Validate the complete selection
  // against the host's constraints.

  const validated =
    await validateSelection(
      group.hostId,
      items,
      group.budget
    );

  // Refresh prices from trusted
  // commerce validation.

  const prices = new Map(
    validated.items.map(
      selected => [
        selected.dishId,
        selected.unitPrice
      ]
    )
  );

  for (const selected of group.items) {
    const price =
      prices.get(selected.dishId);

    if (price !== undefined) {
      selected.unitPrice = price;
    }
  }

  await saveGroup(group);

  return serializeGroup(
    group,
    userId
  );
}

// ======================================
// PREPARE HOST CHECKOUT
// ======================================

export async function prepareGroupCheckout(
  userId: string,
  groupId: string
) {
  const group =
    await findGroup(groupId);

  assertHost(group, userId);

  assertOpen(group);

  const items =
    group.items as GroupItem[];

  if (items.length === 0) {
    throw new ApiError(
      422,
      "Group has no selected food"
    );
  }

  // Reject malformed dish IDs before checkout validation.
  for (const item of items) {
    if (
      typeof item.dishId !== "string" ||
      item.dishId.trim().length === 0
    ) {
      throw new ApiError(422, "Invalid dish ID in group selection");
    }
  }

  // Revalidate each participant.

  for (
    const participant of
    group.participants as Participant[]
  ) {
    const selected = items.filter(
      item =>
        item.addedBy ===
        participant.userId
    );

    if (selected.length > 0) {
      await validateSelection(
        participant.userId,
        selected
      );
    }
  }

  // Combine duplicate dish IDs.

  const combined = new Map<
    string,
    GroupItem
  >();

  for (const item of items) {
    const existing =
      combined.get(item.dishId);

    if (existing) {
      existing.quantity +=
        item.quantity;

    } else {
      combined.set(
        item.dishId,
        {
          addedBy: item.addedBy,
          dishId: item.dishId,
          restaurantId: item.restaurantId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        }
      );
    }
  }

  const selection = [
    ...combined.values()
  ];

  const validated =
    await validateSelection(
      userId,
      selection,
      group.budget
    );

  // Freeze the group selection.
  // This does not create an order.

  group.status = "READY";

  await saveGroup(group);

  return {
    groupId,

    status: "READY",

    items: validated.items.map(
      item => ({
        dishId: item.dishId,

        quantity: item.quantity
      })
    ),

    total: validated.total,

    budget: group.budget,

    requiresConfirmation: true
  };
}

// ======================================
// CLOSE GROUP
// ======================================

export async function closeGroup(
  userId: string,
  groupId: string
) {
  const group =
    await findGroup(groupId);

  assertHost(group, userId);

  group.status = "CLOSED";

  await saveGroup(group);

  return serializeGroup(
    group,
    userId
  );
}