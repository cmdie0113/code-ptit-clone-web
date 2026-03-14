const express = require("express");
const cors = require("cors");
const http = require("http");
const morgan = require("morgan");
const path = require("path");
const { Server: SocketIOServer } = require("socket.io");

const config = require("./config");
const { connectDatabase } = require("./db");
const { getUserFromToken } = require("./middleware/auth");
const apiRouter = require("./routes/api");

const app = express();
const PORT = config.port;
const frontendDir = path.resolve(__dirname, "..", "..", "FE");
const configuredOrigins = String(config.corsOrigin)
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);
const defaultLocalOrigins = [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`];
const allowedOrigins = [...new Set([...configuredOrigins, ...defaultLocalOrigins])];

function isAllowedOrigin(origin) {
  if (!origin) {
    return true;
  }

  return allowedOrigins.includes("*") || allowedOrigins.includes(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/api", apiRouter);
app.use(express.static(frontendDir));

app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({
      message: "Endpoint khong ton tai."
    });
  }

  return res.sendFile(path.join(frontendDir, "index.html"));
});

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Socket CORS blocked for origin: ${origin}`));
    },
    credentials: true
  }
});

io.on("connection", (socket) => {
  socket.on("auth:join", (payload = {}) => {
    const token = typeof payload.token === "string" ? payload.token : "";
    const userId = getUserFromToken(token);

    if (!userId) {
      socket.emit("auth:error", {
        message: "Token socket khong hop le."
      });
      return;
    }

    socket.join(`user:${userId}`);
    socket.emit("auth:joined", { userId });
  });
});

app.set("io", io);

async function startServer() {
  await connectDatabase();

  server.listen(PORT, () => {
    console.log(`Online Judge backend is running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Cannot start backend:", error.message);
  process.exit(1);
});
