const { mongoose } = require("../db");

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    problemId: {
      type: String,
      required: true,
      uppercase: true,
      index: true
    },
    result: {
      type: String,
      required: true
    },
    language: {
      type: String,
      required: true
    },
    time: {
      type: String,
      required: true
    },
    memory: {
      type: String,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

submissionSchema.index({ userId: 1, problemId: 1, submittedAt: -1 });

module.exports = mongoose.models.Submission || mongoose.model("Submission", submissionSchema);
