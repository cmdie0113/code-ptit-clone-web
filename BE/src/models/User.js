const { mongoose } = require("../db");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    studentCode: {
      type: String,
      required: true,
      trim: true
    },
    className: {
      type: String,
      required: true,
      trim: true
    },
    major: {
      type: String,
      default: ""
    },
    solvedProblemIds: {
      type: [String],
      default: []
    },
    totalPoints: {
      type: Number,
      default: 0
    },
    streak: {
      type: Number,
      default: 0
    },
    accuracy: {
      type: Number,
      default: 0
    },
    bio: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ username: 1 }, { unique: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
