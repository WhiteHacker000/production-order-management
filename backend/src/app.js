import "dotenv/config";
import cors from "cors";
import express from "express";
import errorMiddleware from "./middleware/error.middleware.js";
import notFoundMiddleware from "./middleware/notFound.middleware.js";
import orderRouter from "./routes/order.routes.js";

const app = express();
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Production Order Management API is running.",
  });
});

app.use("/api/orders", orderRouter);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
