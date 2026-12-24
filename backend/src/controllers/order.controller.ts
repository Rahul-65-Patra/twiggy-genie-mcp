
import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  placeOrderSchema,
  orderIdSchema,
  firstApprovalSchema,
  extraApprovalSchema
} from "../schemas/commerce.schema.js";

import {
  previewOrder,
  placeOrder,
  trackOrder,
  getUserOrders,
  cancelOrder,
  approveOrder,
  approveHighValueOrder
} from "../services/order.service.js";

import { ApiError } from "../utils/ApiError.js";

// ======================================
// GET AUTHENTICATED USER ID
// ======================================

function getUserId(req: Request): string {

  if (!req.userId) {
    throw new ApiError(401, "Unauthorized");
  }

  return req.userId;
}

// ======================================
// PREVIEW ORDER CONTROLLER
// ======================================

export async function previewOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const preview = await previewOrder(
      getUserId(req)
    );

    res.status(200).json({
      success: true,
      ...preview
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// PLACE ORDER CONTROLLER
// ======================================

export async function placeOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const input = placeOrderSchema.parse(
      req.body
    );

    const order = await placeOrder(
      getUserId(req),
      input
    );

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// TRACK ORDER CONTROLLER
// ======================================

export async function trackOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const orderId = orderIdSchema.parse(
      req.params.orderId
    );

    const order = await trackOrder(
      getUserId(req),
      orderId
    );

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// GET USER ORDERS CONTROLLER
// ======================================

export async function getOrdersController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const orders = await getUserOrders(
      getUserId(req)
    );

    res.status(200).json({
      success: true,
      orders
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// CANCEL ORDER CONTROLLER
// ======================================

export async function cancelOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const orderId = orderIdSchema.parse(
      req.params.orderId
    );

    const order = await cancelOrder(
      getUserId(req),
      orderId
    );

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// FIRST ORDER APPROVAL CONTROLLER
// ======================================

export async function approveOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const input = firstApprovalSchema.parse(
      req.body
    );

    const result = await approveOrder(
      getUserId(req),
      input
    );

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// HIGH-VALUE ORDER APPROVAL CONTROLLER
// ======================================

export async function approveHighValueOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const input = extraApprovalSchema.parse(
      req.body
    );

    const result = await approveHighValueOrder(
      getUserId(req),
      input
    );

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {

    next(error);
  }
}
