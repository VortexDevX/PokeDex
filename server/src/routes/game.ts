import { Router, Request, Response } from "express";
import { GameScore } from "../models/GameScore.js";
import { optionalAuth, AuthRequest } from "../middleware/auth.js";

const router = Router();

// Get leaderboard
router.get("/leaderboard", async (req: Request, res: Response) => {
  try {
    const { mode = "classic", limit = 10 } = req.query;

    const scores = await GameScore.find({ gameMode: mode as string })
      .sort({ score: -1, createdAt: 1 })
      .limit(Math.min(Number(limit), 100))
      .select("username score correctAnswers totalQuestions createdAt");

    res.json({
      success: true,
      data: scores,
    });
  } catch (error) {
    console.error("Get leaderboard error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch leaderboard",
    });
  }
});

// Submit score
router.post("/score", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const {
      username,
      score,
      correctAnswers,
      totalQuestions,
      gameMode = "classic",
    } = req.body;

    if (
      !username ||
      score === undefined ||
      !correctAnswers ||
      !totalQuestions
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Username, score, correctAnswers, and totalQuestions are required",
      });
    }

    const gameScore = new GameScore({
      username,
      userId: req.user?._id,
      score,
      correctAnswers,
      totalQuestions,
      gameMode,
    });

    await gameScore.save();

    // Get rank
    const rank =
      (await GameScore.countDocuments({
        gameMode,
        score: { $gt: score },
      })) + 1;

    res.status(201).json({
      success: true,
      data: {
        score: gameScore,
        rank,
      },
    });
  } catch (error) {
    console.error("Submit score error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to submit score",
    });
  }
});

// Get user's scores
router.get(
  "/my-scores",
  optionalAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
        });
      }

      const scores = await GameScore.find({ userId: req.user._id })
        .sort({ score: -1 })
        .limit(10);

      res.json({
        success: true,
        data: scores,
      });
    } catch (error) {
      console.error("Get my scores error:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch scores",
      });
    }
  }
);

export default router;
