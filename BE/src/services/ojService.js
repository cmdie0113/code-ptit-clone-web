const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Problem = require("../models/Problem");
const Submission = require("../models/Submission");
const { problemTestCases } = require("../data/problemTestCases");
const { judgeSubmission } = require("../utils/judge");

function sanitizeUser(user) {
  return {
    id: String(user._id),
    username: user.username,
    fullName: user.fullName,
    studentCode: user.studentCode,
    className: user.className,
    major: user.major,
    solvedCount: Array.isArray(user.solvedProblemIds) ? user.solvedProblemIds.length : 0,
    totalPoints: user.totalPoints,
    streak: user.streak,
    accuracy: user.accuracy,
    bio: user.bio
  };
}

async function findUserByUsername(username) {
  return User.findOne({ username: String(username).trim().toLowerCase() });
}

async function findUserById(userId) {
  return User.findById(userId);
}

async function verifyPassword(user, password) {
  return bcrypt.compare(String(password), user.passwordHash);
}

async function findProblemById(problemId) {
  return Problem.findOne({ problemId: String(problemId).trim().toUpperCase() }).lean();
}

async function getProblemStatusMap(userId) {
  const latestSubmissions = await Submission.aggregate([
    { $match: { userId: User.db.base.Types.ObjectId.createFromHexString(String(userId)) } },
    { $sort: { submittedAt: -1 } },
    {
      $group: {
        _id: "$problemId",
        result: { $first: "$result" }
      }
    }
  ]);

  return latestSubmissions.reduce((accumulator, item) => {
    accumulator[item._id] = item.result;
    return accumulator;
  }, {});
}

async function getProblemsForUser(userId, search = "") {
  const keyword = String(search).trim();
  const filters = keyword
    ? {
        $or: [
          { problemId: { $regex: keyword, $options: "i" } },
          { title: { $regex: keyword, $options: "i" } },
          { category: { $regex: keyword, $options: "i" } }
        ]
      }
    : {};

  const [problemList, user] = await Promise.all([
    Problem.find(filters).sort({ problemId: 1 }).lean(),
    findUserById(userId)
  ]);

  const statusMap = await getProblemStatusMap(userId);

  return problemList.map((problem) => ({
    id: problem.problemId,
    title: problem.title,
    difficulty: problem.difficulty,
    points: problem.points,
    acceptance: problem.acceptance,
    category: problem.category,
    status:
      statusMap[problem.problemId] ||
      (problem.initialStatuses && problem.initialStatuses.get
        ? problem.initialStatuses.get(String(user._id))
        : problem.initialStatuses?.[String(user._id)]) ||
      "Unsolved"
  }));
}

async function getDashboardStats(userId) {
  const [problemList, user] = await Promise.all([getProblemsForUser(userId), findUserById(userId)]);
  const solved = problemList.filter((problem) => problem.status === "Accepted").length;
  const wrong = problemList.filter((problem) => problem.status === "Wrong Answer").length;
  const pending = problemList.filter((problem) => !["Accepted", "Wrong Answer"].includes(problem.status)).length;

  return {
    totalProblems: problemList.length,
    solved,
    wrong,
    pending,
    totalPoints: user.totalPoints
  };
}

async function getSubmissionsForUser(userId) {
  const submissions = await Submission.find({ userId })
    .sort({ submittedAt: -1, _id: -1 })
    .lean();
  const problemIds = [...new Set(submissions.map((submission) => submission.problemId))];
  const problems = await Problem.find({ problemId: { $in: problemIds } }).lean();
  const problemMap = problems.reduce((accumulator, problem) => {
    accumulator[problem.problemId] = problem.title;
    return accumulator;
  }, {});

  return submissions.map((submission) => ({
    id: String(submission._id),
    userId: String(submission.userId),
    problemId: submission.problemId,
    problemTitle: problemMap[submission.problemId] || submission.problemId,
    result: submission.result,
    language: submission.language,
    time: submission.time,
    memory: submission.memory,
    submittedAt: submission.submittedAt,
    fileName: submission.fileName
  }));
}

async function getProfileForUser(userId) {
  const [user, submissions] = await Promise.all([findUserById(userId), getSubmissionsForUser(userId)]);

  return {
    ...sanitizeUser(user),
    recentSubmissions: submissions.slice(0, 5),
    totalSubmissions: submissions.length
  };
}

async function getRanking() {
  const users = await User.find({}).lean();

  return users
    .map((user) => ({
      rank: 0,
      username: user.username,
      fullName: user.fullName,
      solvedCount: Array.isArray(user.solvedProblemIds) ? user.solvedProblemIds.length : 0,
      totalPoints: user.totalPoints || 0,
      className: user.className
    }))
    .sort((left, right) => {
      if (right.totalPoints !== left.totalPoints) {
        return right.totalPoints - left.totalPoints;
      }

      return right.solvedCount - left.solvedCount;
    })
    .map((user, index) => ({
      ...user,
      rank: index + 1
    }));
}

async function createSubmission({ userId, problemId, language, fileName, sourceCode }) {
  const [user, problem] = await Promise.all([
    findUserById(userId),
    findProblemById(problemId)
  ]);

  if (!user || !problem) {
    throw new Error("INVALID_SUBMISSION");
  }

  const normalizedProblemId = String(problemId).trim().toUpperCase();
  const testSpec = problemTestCases[normalizedProblemId];

  if (!testSpec) {
    throw new Error("MISSING_TEST_CASES");
  }

  const judgeResult = await judgeSubmission({
    problemId: normalizedProblemId,
    language,
    sourceCode,
    fileName,
    testSpec
  });

  const submission = await Submission.create({
    userId,
    problemId: normalizedProblemId,
    result: judgeResult.result,
    language,
    time: judgeResult.time,
    memory: judgeResult.memory,
    submittedAt: new Date(),
    fileName
  });

  if (judgeResult.result === "Accepted" && !user.solvedProblemIds.includes(normalizedProblemId)) {
    user.solvedProblemIds.push(normalizedProblemId);
    user.totalPoints += problem.points;
    await user.save();
  }

  return {
    id: String(submission._id),
    userId: String(submission.userId),
    problemId: normalizedProblemId,
    problemTitle: problem.title,
    result: submission.result,
    language: submission.language,
    time: submission.time,
    memory: submission.memory,
    submittedAt: submission.submittedAt,
    fileName: submission.fileName,
    detail: judgeResult.detail
  };
}

module.exports = {
  createSubmission,
  findProblemById,
  findUserById,
  findUserByUsername,
  getDashboardStats,
  getProblemsForUser,
  getProfileForUser,
  getRanking,
  getSubmissionsForUser,
  sanitizeUser,
  verifyPassword
};
