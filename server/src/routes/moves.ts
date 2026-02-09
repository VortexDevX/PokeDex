import { Router, Request, Response } from "express";
import { Move } from "../models/Move.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Get move details by ID or Name
router.get("/:identifier", async (req: Request, res: Response) => {
  try {
    const { identifier } = req.params;
    let query;

    if (!isNaN(Number(identifier))) {
      query = { id: Number(identifier) };
    } else {
      query = { name: identifier.toLowerCase() };
    }

    const move = await Move.findOne(query);

    if (!move) {
      return res.status(404).json({
        success: false,
        error: "Move not found",
      });
    }

    res.json({
      success: true,
      data: move,
    });
  } catch (error) {
    console.error("Get move error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch move",
    });
  }
});

// Search moves with filters (pagination enabled)
router.get("/", async (req: Request, res: Response) => {
  try {
    const { type, damage_class, search, page = 1, limit = 20 } = req.query;

    const query: any = {};

    if (type) query.type = type;
    if (damage_class) query.damage_class = damage_class;
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const moves = await Move.find(query)
      .sort({ id: 1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Move.countDocuments(query);

    res.json({
      success: true,
      data: moves,
      pagination: {
        current: Number(page),
        total: Math.ceil(total / Number(limit)),
        count: total,
      },
    });
  } catch (error) {
    console.error("Search moves error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to search moves",
    });
  }
});

export default router;
