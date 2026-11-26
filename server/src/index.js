
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../prisma/.env"),
});

const express = require("express");
const cors = require("cors");
const prisma = require("./config/prisma");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "CampusGuard API",
    status: "running",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      server: "online",
      database: "connected",
      project: "CampusGuard",
    });
  } catch (error) {
    res.status(500).json({
      server: "online",
      database: "disconnected",
      error: error.message,
    });
  }
});

app.use("/api", apiRoutes);

app.use((error, req, res, next) => {
  console.error("API Error:", error);

  if (error.code === "P2025") {
    return res.status(404).json({ error: "Record not found." });
  }

  if (error.code === "P2002") {
    return res.status(409).json({ error: "Duplicate record." });
  }

  if (error.code === "P2003") {
    return res.status(400).json({ error: "Invalid related record." });
  }

  res.status(500).json({
    error: error.message || "Internal server error.",
  });
});

const server = app.listen(PORT, () => {
  console.log(`CampusGuard API running at http://localhost:${PORT}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
