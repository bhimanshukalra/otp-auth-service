import express from "express";
import { errorHandler } from "./middleware/error.middleware.js";
import { authRouter } from "./routes/auth.routes.js";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";

const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(helmet());
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use("/auth", authRouter);

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "OK" });
});

app.use(errorHandler);

export default app;
