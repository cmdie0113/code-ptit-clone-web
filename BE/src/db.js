const mongoose = require("mongoose");
const config = require("./config");

async function connectDatabase() {
  if (!config.mongoUri) {
    throw new Error("MONGODB_URI chua duoc cau hinh trong file .env.");
  }

  await mongoose.connect(config.mongoUri, {
    dbName: config.mongoDbName
  });

  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = {
  connectDatabase,
  mongoose
};
