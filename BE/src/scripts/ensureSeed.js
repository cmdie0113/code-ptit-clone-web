const { connectDatabase, mongoose } = require("../db");
const User = require("../models/User");
const Problem = require("../models/Problem");
const Submission = require("../models/Submission");
const { seed } = require("./seed");

async function ensureSeed() {
  await connectDatabase();

  const [userCount, problemCount, submissionCount] = await Promise.all([
    User.countDocuments(),
    Problem.countDocuments(),
    Submission.countDocuments()
  ]);

  if (userCount > 0 && problemCount > 0) {
    console.log(
      `Seed skipped. Existing data found: users=${userCount}, problems=${problemCount}, submissions=${submissionCount}`
    );
    return;
  }

  console.log("Database is empty. Running initial seed...");
  await mongoose.disconnect();
  await seed();
}

ensureSeed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
