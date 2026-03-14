const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

module.exports = {
  port: Number(process.env.PORT || 3200),
  mongoUri: process.env.MONGODB_URI || "",
  mongoDbName: process.env.MONGODB_DB_NAME || "ptit_online_judge",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:8082,http://127.0.0.1:8082"
};
