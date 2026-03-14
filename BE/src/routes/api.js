const express = require("express");
const multer = require("multer");

const {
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
} = require("../services/ojService");
const { guideSections } = require("../data/guideData");
const { getUserFromToken, issueToken, requireAuth, revokeToken } = require("../middleware/auth");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024
  }
});

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "ptit-online-judge-backend",
    now: new Date().toISOString()
  });
});

router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Vui long nhap day du username va password."
    });
  }

  const user = await findUserByUsername(username);

  if (!user || !(await verifyPassword(user, password))) {
    return res.status(401).json({
      message: "Tai khoan hoac mat khau khong dung."
    });
  }

  const token = issueToken(user.id);

  return res.json({
    token,
    user: sanitizeUser(user)
  });
});

router.get("/auth/session", async (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      message: "Khong tim thay phien dang nhap."
    });
  }

  const user = await findUserById(userId);
  if (!user) {
    revokeToken(token);
    return res.status(401).json({
      message: "Khong tim thay phien dang nhap."
    });
  }

  return res.json({
    user: sanitizeUser(user)
  });
});

router.post("/auth/logout", requireAuth, (req, res) => {
  revokeToken(req.token);
  return res.json({
    message: "Dang xuat thanh cong."
  });
});

router.get("/problems", requireAuth, async (req, res) => {
  const { search = "" } = req.query;
  const problems = await getProblemsForUser(req.user.id, search);

  return res.json({
    stats: await getDashboardStats(req.user.id),
    problems
  });
});

router.get("/problems/:id", requireAuth, async (req, res) => {
  const problem = await findProblemById(req.params.id);

  if (!problem) {
    return res.status(404).json({
      message: "Khong tim thay bai tap."
    });
  }

  return res.json({
    id: problem.problemId,
    title: problem.title,
    difficulty: problem.difficulty,
    points: problem.points,
    acceptance: problem.acceptance,
    category: problem.category,
    statement: problem.statement,
    inputFormat: problem.inputFormat,
    outputFormat: problem.outputFormat,
    sampleInput: problem.sampleInput,
    sampleOutput: problem.sampleOutput
  });
});

router.get("/submissions", requireAuth, async (req, res) => {
  return res.json({
    submissions: await getSubmissionsForUser(req.user.id)
  });
});

router.post("/submissions", requireAuth, upload.single("sourceFile"), async (req, res) => {
  const { problemId, language } = req.body;
  const sourceFile = req.file;

  if (!problemId || !language || !sourceFile) {
    return res.status(400).json({
      message: "Can chon bai, ngon ngu va file source."
    });
  }

  if (!sourceFile.originalname.toLowerCase().endsWith(".cpp")) {
    return res.status(400).json({
      message: "Chi chap nhan file .cpp."
    });
  }

  const submission = await createSubmission({
    userId: req.user.id,
    problemId,
    language,
    fileName: sourceFile.originalname,
    sourceCode: sourceFile.buffer.toString("utf8")
  });

  const io = req.app.get("io");
  if (io) {
    io.to(`user:${req.user.id}`).emit("submission:created", {
      submission
    });
  }

  return res.status(201).json({
    message: "Nop bai thanh cong.",
    submission,
    profile: await getProfileForUser(req.user.id)
  });
});

router.get("/ranking", requireAuth, async (req, res) => {
  return res.json({
    ranking: await getRanking()
  });
});

router.get("/profile", requireAuth, async (req, res) => {
  return res.json(await getProfileForUser(req.user.id));
});

router.get("/guide", (req, res) => {
  return res.json({
    title: "Huong dan nop bai",
    sections: guideSections
  });
});

module.exports = router;
