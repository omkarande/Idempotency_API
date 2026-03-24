import { Orders } from "../models/order.model.js";

export const createOrderService = async (data) => {
  const order = await Orders.create(data);
  return order;
};
