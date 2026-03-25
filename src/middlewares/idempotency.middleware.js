import crypto from "crypto";
import { redis } from "../config/redis.js";
import { generateHash } from "../utils/hash.js";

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
    const requestHash = generateHash(req.body);

    const cachedData = await redis.get(redisKey); //checking if key already exist

    if (cachedData) {
      const parsed = JSON.parse(cachedData);

      if (parsed.status === "processing") {
        return res.status(409).json({
          success: false,
          message: "Request is still processing, try again",
        });
      }

      if (parsed.hash !== requestHash) {
        return res.status(400).json({
          success: false,
          message: "Request body does not match previous request",
        });
      }

      return res.status(200).json({
        success: true,
        data: parsed.response,
        message: "Returned from cache",
      });
    }

    const lockKey = `lock:${key}`;
    //const redisKey = `idempotency:${key}`;

    await redis.set(
      redisKey,
      JSON.stringify({
        status: "processing",
      }),
      "EX",
      60 * 5, // 5 min safety
    );

    const lock = await redis.set(lockKey, "locked", "NX", "EX", 10);

    if (!lock) {
      return res.status(409).json({
        success: false,
        message: "Request is already being processed",
      });
    }

    req.idempotencyKey = key;
    req.requestHash = requestHash;

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
