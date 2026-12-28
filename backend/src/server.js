import app from "./app.js";
import { disconnectDatabase } from "./config/database.js";

const port = Number.parseInt(process.env.PORT || "5000", 10);
const server = app.listen(port, () => {
  console.log(`Production Order Management API listening on port ${port}.`);
});

let shutdownStarted = false;

async function shutdown(signal) {
  if (shutdownStarted) return;
  shutdownStarted = true;
  console.log(`${signal} received; shutting down the API server.`);

  let shutdownFailed = false;

  try {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  } catch (error) {
    shutdownFailed = true;
    console.error("Failed to close the HTTP server cleanly:", error);
  }

  try {
    await disconnectDatabase();
  } catch (error) {
    shutdownFailed = true;
    console.error("Failed to disconnect Prisma during shutdown:", error);
  }

  process.exitCode = shutdownFailed ? 1 : 0;
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});
