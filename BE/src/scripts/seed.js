const bcrypt = require("bcryptjs");
const { connectDatabase, mongoose } = require("../db");
const User = require("../models/User");
const Problem = require("../models/Problem");
const Submission = require("../models/Submission");

async function seed() {
  await connectDatabase();

  await Promise.all([User.deleteMany({}), Problem.deleteMany({}), Submission.deleteMany({})]);

  const passwordHash = await bcrypt.hash("123456", 10);

  const users = await User.insertMany([
    {
      username: "student01",
      passwordHash,
      fullName: "Nguyen Van A",
      studentCode: "B24DCCN001",
      className: "D24CQCN01-B",
      major: "Cong nghe thong tin",
      solvedProblemIds: ["PTIT001", "PTIT003", "PTIT006", "PTIT008"],
      totalPoints: 640,
      streak: 5,
      accuracy: 81,
      bio: "Tap trung vao cau truc du lieu, giai thuat va thi lap trinh."
    },
    {
      username: "student02",
      passwordHash,
      fullName: "Tran Thi B",
      studentCode: "B24DCCN045",
      className: "D24CQCN02-B",
      major: "Cong nghe thong tin",
      solvedProblemIds: ["PTIT001", "PTIT002"],
      totalPoints: 260,
      streak: 3,
      accuracy: 78,
      bio: "Luyen tap cac bai co ban ve mang va sap xep."
    }
  ]);

  await Problem.insertMany([
    {
      problemId: "PTIT001",
      title: "Tong day so",
      difficulty: "Easy",
      points: 120,
      acceptance: "79%",
      category: "Array",
      statement:
        "Cho day gom n so nguyen. Hay tinh tong cua toan bo cac phan tu trong day.",
      inputFormat:
        "Dong dau ghi so nguyen n. Dong thu hai ghi n so nguyen a[i].",
      outputFormat:
        "In ra mot so duy nhat la tong cua day so.",
      sampleInput: "5\n1 2 3 4 5",
      sampleOutput: "15",
      initialStatuses: { [String(users[0]._id)]: "Accepted", [String(users[1]._id)]: "Accepted" }
    },
    {
      problemId: "PTIT002",
      title: "Sap xep doi cho truc tiep",
      difficulty: "Easy",
      points: 140,
      acceptance: "72%",
      category: "Sorting",
      statement:
        "Cho day n so nguyen. Hay sap xep day theo thu tu tang dan va in ket qua.",
      inputFormat:
        "Dong dau ghi n. Dong thu hai ghi n so nguyen trong day.",
      outputFormat:
        "In ra day da sap xep tang dan tren mot dong.",
      sampleInput: "5\n5 4 3 2 1",
      sampleOutput: "1 2 3 4 5",
      initialStatuses: { [String(users[0]._id)]: "Wrong Answer", [String(users[1]._id)]: "Accepted" }
    },
    {
      problemId: "PTIT003",
      title: "Tong lon nhat day con",
      difficulty: "Medium",
      points: 160,
      acceptance: "63%",
      category: "Dynamic Programming",
      statement:
        "Cho day gom n so nguyen, co the am hoac duong. Tim tong lon nhat cua mot day con lien tiep.",
      inputFormat:
        "Dong dau ghi n. Dong thu hai ghi n so nguyen trong day.",
      outputFormat:
        "In ra tong lon nhat cua mot day con lien tiep.",
      sampleInput: "8\n-2 -3 4 -1 -2 1 5 -3",
      sampleOutput: "7",
      initialStatuses: { [String(users[0]._id)]: "Accepted", [String(users[1]._id)]: "Unsolved" }
    },
    {
      problemId: "PTIT004",
      title: "Duyet do thi BFS",
      difficulty: "Medium",
      points: 180,
      acceptance: "58%",
      category: "Graph",
      statement:
        "Cho do thi vo huong gom n dinh, m canh va dinh bat dau s. Hay in thu tu duyet BFS tu s.",
      inputFormat:
        "Dong dau ghi n va m. m dong tiep theo moi dong ghi mot canh u v. Dong cuoi ghi dinh bat dau s.",
      outputFormat:
        "In ra thu tu cac dinh theo ket qua duyet BFS.",
      sampleInput: "5 4\n1 2\n1 3\n2 4\n3 5\n1",
      sampleOutput: "1 2 3 4 5",
      initialStatuses: { [String(users[0]._id)]: "Unsolved", [String(users[1]._id)]: "Unsolved" }
    }
  ]);

  await Submission.insertMany([
    {
      userId: users[0]._id,
      problemId: "PTIT001",
      result: "Accepted",
      language: "C++17",
      time: "0.013s",
      memory: "4.2 MB",
      submittedAt: new Date("2026-03-06T09:10:00.000Z"),
      fileName: "tong_day_so.cpp"
    },
    {
      userId: users[0]._id,
      problemId: "PTIT002",
      result: "Wrong Answer",
      language: "C++17",
      time: "0.021s",
      memory: "4.8 MB",
      submittedAt: new Date("2026-03-06T10:22:00.000Z"),
      fileName: "sort_swap.cpp"
    },
    {
      userId: users[0]._id,
      problemId: "PTIT003",
      result: "Accepted",
      language: "C++20",
      time: "0.029s",
      memory: "6.0 MB",
      submittedAt: new Date("2026-03-06T14:42:00.000Z"),
      fileName: "kadane_ac.cpp"
    },
    {
      userId: users[1]._id,
      problemId: "PTIT002",
      result: "Accepted",
      language: "C++17",
      time: "0.025s",
      memory: "5.3 MB",
      submittedAt: new Date("2026-03-07T11:20:00.000Z"),
      fileName: "bubble_ac.cpp"
    }
  ]);

  console.log("Seeded users, problems and submissions to MongoDB Atlas.");
}

async function upsertProblemStatements() {
  await connectDatabase();

  const statements = [
    {
      problemId: "PTIT001",
      statement: "Cho day gom n so nguyen. Hay tinh tong cua toan bo cac phan tu trong day.",
      inputFormat: "Dong dau ghi so nguyen n. Dong thu hai ghi n so nguyen a[i].",
      outputFormat: "In ra mot so duy nhat la tong cua day so.",
      sampleInput: "5\n1 2 3 4 5",
      sampleOutput: "15"
    },
    {
      problemId: "PTIT002",
      statement: "Cho day n so nguyen. Hay sap xep day theo thu tu tang dan va in ket qua.",
      inputFormat: "Dong dau ghi n. Dong thu hai ghi n so nguyen trong day.",
      outputFormat: "In ra day da sap xep tang dan tren mot dong.",
      sampleInput: "5\n5 4 3 2 1",
      sampleOutput: "1 2 3 4 5"
    },
    {
      problemId: "PTIT003",
      statement: "Cho day gom n so nguyen, co the am hoac duong. Tim tong lon nhat cua mot day con lien tiep.",
      inputFormat: "Dong dau ghi n. Dong thu hai ghi n so nguyen trong day.",
      outputFormat: "In ra tong lon nhat cua mot day con lien tiep.",
      sampleInput: "8\n-2 -3 4 -1 -2 1 5 -3",
      sampleOutput: "7"
    },
    {
      problemId: "PTIT004",
      statement: "Cho do thi vo huong gom n dinh, m canh va dinh bat dau s. Hay in thu tu duyet BFS tu s.",
      inputFormat: "Dong dau ghi n va m. m dong tiep theo moi dong ghi mot canh u v. Dong cuoi ghi dinh bat dau s.",
      outputFormat: "In ra thu tu cac dinh theo ket qua duyet BFS.",
      sampleInput: "5 4\n1 2\n1 3\n2 4\n3 5\n1",
      sampleOutput: "1 2 3 4 5"
    }
  ];

  for (const item of statements) {
    await Problem.updateOne({ problemId: item.problemId }, { $set: item });
  }

  console.log("Updated problem statements.");
}

module.exports = {
  seed,
  upsertProblemStatements
};

if (require.main === module) {
  seed()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}
