import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  createGroupSchema,
  groupIdSchema,
  groupItemSchema
} from "../schemas/group-order.schema.js";

import {
  createGroup,
  joinGroup,
  getGroup,
  updateGroupItem,
  prepareGroupCheckout,
  closeGroup
} from "../services/group-order.service.js";

import { ApiError } from
  "../utils/ApiError.js";

function getUserId(req: Request) {
  if (!req.userId) {
    throw new ApiError(
      401,
      "Unauthorized"
    );
  }

  return req.userId;
}

function getGroupId(req: Request) {
  return groupIdSchema.parse(
    req.params.groupId
  );
}

export async function createGroupController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const group = await createGroup(
      getUserId(req),

      createGroupSchema.parse(
        req.body
      )
    );

    res.status(201).json({
      success: true,
      group
    });

  } catch (error) {
    next(error);
  }
}

export async function joinGroupController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const group = await joinGroup(
      getUserId(req),
      getGroupId(req)
    );

    res.json({
      success: true,
      group
    });

  } catch (error) {
    next(error);
  }
}

export async function getGroupController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const group = await getGroup(
      getUserId(req),
      getGroupId(req)
    );

    res.setHeader(
      "Cache-Control",
      "private, no-store"
    );

    res.json({
      success: true,
      group
    });

  } catch (error) {
    next(error);
  }
}

export async function updateGroupItemController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const group =
      await updateGroupItem(
        getUserId(req),

        getGroupId(req),

        groupItemSchema.parse(
          req.body
        )
      );

    res.json({
      success: true,
      group
    });

  } catch (error) {
    next(error);
  }
}

export async function prepareGroupController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const checkout =
      await prepareGroupCheckout(
        getUserId(req),
        getGroupId(req)
      );

    res.json({
      success: true,
      checkout
    });

  } catch (error) {
    next(error);
  }
}

export async function closeGroupController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const group = await closeGroup(
      getUserId(req),
      getGroupId(req)
    );

    res.json({
      success: true,
      group
    });

  } catch (error) {
    next(error);
  }
}