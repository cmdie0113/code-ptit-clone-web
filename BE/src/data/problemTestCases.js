const problemTestCases = {
  PTIT001: {
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    tests: [
      { input: "5\n1 2 3 4 5\n", expectedOutput: "15" },
      { input: "4\n10 20 30 40\n", expectedOutput: "100" }
    ]
  },
  PTIT002: {
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    tests: [
      { input: "5\n5 4 3 2 1\n", expectedOutput: "1 2 3 4 5" },
      { input: "4\n1 7 2 6\n", expectedOutput: "1 2 6 7" }
    ]
  },
  PTIT003: {
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    tests: [
      { input: "8\n-2 -3 4 -1 -2 1 5 -3\n", expectedOutput: "7" },
      { input: "5\n1 2 3 4 5\n", expectedOutput: "15" }
    ]
  },
  PTIT004: {
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    tests: [
      { input: "5 4\n1 2\n1 3\n2 4\n3 5\n1\n", expectedOutput: "1 2 3 4 5" },
      { input: "4 3\n1 2\n2 3\n2 4\n2\n", expectedOutput: "2 1 3 4" }
    ]
  }
};

module.exports = {
  problemTestCases
};
