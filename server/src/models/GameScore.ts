import mongoose, { Document, Schema } from "mongoose";

export interface IGameScore extends Document {
  _id: mongoose.Types.ObjectId;
  username: string;
  userId?: mongoose.Types.ObjectId;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  gameMode: "classic" | "timed" | "endless";
  createdAt: Date;
}

const gameScoreSchema = new Schema<IGameScore>({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  score: {
    type: Number,
    required: true,
    min: 0,
  },
  correctAnswers: {
    type: Number,
    required: true,
    min: 0,
  },
  totalQuestions: {
    type: Number,
    required: true,
    min: 1,
  },
  gameMode: {
    type: String,
    enum: ["classic", "timed", "endless"],
    default: "classic",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for leaderboard queries
gameScoreSchema.index({ score: -1, createdAt: -1 });

export const GameScore = mongoose.model<IGameScore>(
  "GameScore",
  gameScoreSchema
);
