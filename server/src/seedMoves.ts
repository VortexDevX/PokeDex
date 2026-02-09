import mongoose from "mongoose";
import dotenv from "dotenv";
import { Move } from "./models/Move.js";
import fetch from "node-fetch";

dotenv.config();

const TOTAL_MOVES = 919; // Valid up to Gen 9 roughly
const BATCH_SIZE = 50;

async function fetchMove(id: number) {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/move/${id}`);
    if (!response.ok) return null;
    const data: any = await response.json();

    return {
      id: data.id,
      name: data.name,
      accuracy: data.accuracy,
      effect_chance: data.effect_chance,
      pp: data.pp,
      priority: data.priority,
      power: data.power,
      damage_class: data.damage_class.name,
      type: data.type.name,
      effect_entries: data.effect_entries.map((e: any) => ({
        effect: e.effect,
        short_effect: e.short_effect,
      })),
      flavor_text_entries: data.flavor_text_entries
        .filter((e: any) => e.language.name === "en")
        .slice(0, 5), // Limit to save space
    };
  } catch (error) {
    console.error(`Error fetching move ${id}:`, error);
    return null;
  }
}

async function seedMoves() {
  try {
    const mongoUri =
      process.env.MONGODB_URI || "mongodb://localhost:27017/pokedex";
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");

    console.log("🗑️ Clearing existing moves...");
    await Move.deleteMany({});

    console.log(`🌱 Seeding ${TOTAL_MOVES} moves...`);

    // Process in batches
    for (let i = 1; i <= TOTAL_MOVES; i += BATCH_SIZE) {
      const remaining = Math.min(BATCH_SIZE, TOTAL_MOVES - i + 1);
      const promises = Array.from({ length: remaining }, (_, index) =>
        fetchMove(i + index)
      );

      const results = await Promise.all(promises);
      const validMoves = results.filter((m) => m !== null);

      if (validMoves.length > 0) {
        await Move.insertMany(validMoves);
      }

      console.log(`✅ Processed moves ${i} to ${i + remaining - 1}`);
    }

    console.log("🎉 Moves seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedMoves();
