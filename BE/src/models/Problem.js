const { mongoose } = require("../db");

const problemSchema = new mongoose.Schema(
  {
    problemId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true
    },
    points: {
      type: Number,
      required: true
    },
    acceptance: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    statement: {
      type: String,
      required: true
    },
    inputFormat: {
      type: String,
      required: true
    },
    outputFormat: {
      type: String,
      required: true
    },
    sampleInput: {
      type: String,
      required: true
    },
    sampleOutput: {
      type: String,
      required: true
    },
    initialStatuses: {
      type: Map,
      of: String,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

problemSchema.index({ problemId: 1 }, { unique: true });

module.exports = mongoose.models.Problem || mongoose.model("Problem", problemSchema);
