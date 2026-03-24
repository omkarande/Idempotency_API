import express from "express";
import { createOrder } from "../controllers/order.controller.js";
import { idempotencyMiddleware } from "../middlewares/idempotency.middleware.js";

const router = express.Router();

router.post("/orders", idempotencyMiddleware, createOrder);

export default router;
