import crypto from "crypto";
import { redis } from "../config/redis.js";

export const idempotencyMiddleware = async (req, res, next) => {
  try {
    const key = req.headers["idempotency-key"];

    console.log("HEADERS:", req.headers);

    if (!key) {
      return res.status(400).json({
        success: false,
        message: "Idempotency-Key header is required",
      });
    }

    const redisKey = `idempotency:${key}`;
    const cachedData = await redis.get(redisKey); //checking if key already exist

    if (cachedData) {
      const parsed = JSON.parse(cachedData);

      return res.status(200).json({
        success: true,
        data: parsed,
        message: "Returned from cache",
      });
    }

    const lockKey = `lock:${key}`;
    const lock = await redis.set(lockKey, "locked", "NX", "EX", 10);

    if (!lock) {
      return res.status(409).json({
        success: false,
        message: "Request is already being processed",
      });
    }

    req.idempotencyKey = key;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
