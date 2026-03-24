import express from "express";
import orderRoutes from "./src/routes/order.routes.js";

const app = express();

app.use(express.json());

app.use("/api", orderRoutes);

app.get("/", (req, res) => {
  res.send("API is running");
});

export default app;
