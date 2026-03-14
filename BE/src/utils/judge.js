const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const { execFile, spawn } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);

const CPP_LANGUAGE_FLAGS = {
  "C++17": ["-std=c++17", "-O2"],
  "C++20": ["-std=c++20", "-O2"]
};

function normalizeOutput(output) {
  return String(output).replace(/\r\n/g, "\n").trim();
}

async function compileSource(sourcePath, outputPath, language) {
  const flags = CPP_LANGUAGE_FLAGS[language] || CPP_LANGUAGE_FLAGS["C++17"];

  try {
    await execFileAsync("g++", [...flags, sourcePath, "-o", outputPath], {
      windowsHide: true,
      timeout: 15000,
      maxBuffer: 1024 * 1024
    });

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      result: "Compilation Error",
      detail: error.stderr || error.message,
      time: "0.000s",
      memory: "0 MB"
    };
  }
}

async function runExecutable(executablePath, input, timeLimitMs) {
  return new Promise((resolve) => {
    const startedAt = process.hrtime.bigint();
    const child = spawn(executablePath, [], {
      windowsHide: true
    });
    let stdout = "";
    let stderr = "";
    let settled = false;

    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        resolve({
          ok: false,
          result: "Time Limit Exceeded",
          detail: "Vuot gioi han thoi gian thuc thi."
        });
      }
    }, timeLimitMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        resolve({
          ok: false,
          result: "Runtime Error",
          detail: error.message
        });
      }
    });

    child.on("close", (code) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);

      if (code !== 0) {
        resolve({
          ok: false,
          result: "Runtime Error",
          detail: stderr || `Process exited with code ${code}.`
        });
        return;
      }

      const endedAt = process.hrtime.bigint();
      const elapsedMs = Number(endedAt - startedAt) / 1_000_000;
      resolve({
        ok: true,
        stdout,
        elapsedMs
      });
    });

    child.stdin.write(input);
    child.stdin.end();
  });
}

async function judgeSubmission({ problemId, language, sourceCode, fileName, testSpec }) {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), `oj-${problemId.toLowerCase()}-`));
  const sourcePath = path.join(workspace, fileName || "main.cpp");
  const executablePath = path.join(workspace, process.platform === "win32" ? "main.exe" : "main");

  try {
    await fs.writeFile(sourcePath, sourceCode, "utf8");

    const compileResult = await compileSource(sourcePath, executablePath, language);
    if (!compileResult.ok) {
      return compileResult;
    }

    let peakTimeMs = 0;

    for (const test of testSpec.tests) {
      const execution = await runExecutable(executablePath, test.input, testSpec.timeLimitMs);
      if (!execution.ok) {
        return {
          result: execution.result,
          detail: execution.detail,
          time: `${(testSpec.timeLimitMs / 1000).toFixed(3)}s`,
          memory: `${testSpec.memoryLimitMb} MB`
        };
      }

      peakTimeMs = Math.max(peakTimeMs, execution.elapsedMs);

      if (normalizeOutput(execution.stdout) !== normalizeOutput(test.expectedOutput)) {
        return {
          result: "Wrong Answer",
          detail: "Output khong khop voi dap an mong doi.",
          time: `${(peakTimeMs / 1000).toFixed(3)}s`,
          memory: `${testSpec.memoryLimitMb} MB`
        };
      }
    }

    return {
      result: "Accepted",
      detail: "Vuot qua tat ca test case.",
      time: `${(peakTimeMs / 1000).toFixed(3)}s`,
      memory: `${testSpec.memoryLimitMb} MB`
    };
  } finally {
    await fs.rm(workspace, { recursive: true, force: true });
  }
}

module.exports = {
  judgeSubmission
};
