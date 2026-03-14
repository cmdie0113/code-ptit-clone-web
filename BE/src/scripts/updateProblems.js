const { mongoose } = require("../db");
const { upsertProblemStatements } = require("./seed");

upsertProblemStatements()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
