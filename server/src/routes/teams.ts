import { Router, Response } from "express";
import { Team } from "../models/Team.js";
import { authenticate, AuthRequest } from "../middleware/auth.js";

const router = Router();

// All team routes require authentication
router.use(authenticate);

// Get all teams for user
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const teams = await Team.find({ userId: req.user!._id }).sort({
      updatedAt: -1,
    });

    res.json({
      success: true,
      data: teams,
    });
  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch teams",
    });
  }
});

// Get single team
router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findOne({
      _id: req.params.id,
      userId: req.user!._id,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        error: "Team not found",
      });
    }

    res.json({
      success: true,
      data: team,
    });
  } catch (error) {
    console.error("Get team error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch team",
    });
  }
});

// Create team
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { name, members } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: "Team name is required",
      });
    }

    if (members && members.length > 6) {
      return res.status(400).json({
        success: false,
        error: "A team can have at most 6 members",
      });
    }

    const team = new Team({
      userId: req.user!._id,
      name,
      members: members || [],
    });

    await team.save();

    res.status(201).json({
      success: true,
      data: team,
    });
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create team",
    });
  }
});

// Update team
router.put("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const { name, members } = req.body;

    if (members && members.length > 6) {
      return res.status(400).json({
        success: false,
        error: "A team can have at most 6 members",
      });
    }

    const team = await Team.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      { name, members, updatedAt: new Date() },
      { new: true }
    );

    if (!team) {
      return res.status(404).json({
        success: false,
        error: "Team not found",
      });
    }

    res.json({
      success: true,
      data: team,
    });
  } catch (error) {
    console.error("Update team error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update team",
    });
  }
});

// Delete team
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!._id,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        error: "Team not found",
      });
    }

    res.json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    console.error("Delete team error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete team",
    });
  }
});

export default router;
