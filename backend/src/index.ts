import dotenv from "dotenv";
import app from "./app.js";
import redis from "./config/redis.js";

dotenv.config();

process.on("SIGINT", async () => {
  console.log("Shutting down...");

  await redis.quit(); // close connection cleanly

  process.exit(0);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
