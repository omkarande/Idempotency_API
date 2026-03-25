import { createOrderService } from "../services/order.service.js";
import { redis } from "../config/redis.js";
import { response } from "express";

export const createOrder = async (req, res) => {
  const key = req.idempotencyKey;

  try {
    const { userId, amount } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({
        success: false,
        message: "userId and amount are required",
      });
    }

    await new Promise((r) => setTimeout(r, 5000));

    const order = await createOrderService({ userId, amount });

    await redis.set(
      //Save response in redis
      `idempotency:${key}`,
      JSON.stringify({
        status: "completed",
        hash: req.requestHash,
        response: {
          success: true,
          data: order,
        },
      }),
      "EX",
      60 * 60 * 24, // 24 hours
    );

    await redis.del(`lock:${key}`); //Release lock

    return res.status(201).json({
      success: true,
      data: order,
    });

    return res.status(201).json({
      success: true,
      message: "Order Created Successfully",
      data: order,
    });
  } catch (error) {
    await redis.del(`lock:${key}`);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
