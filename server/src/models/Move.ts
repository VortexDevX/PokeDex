import mongoose, { Document, Schema } from "mongoose";

export interface IMove extends Document {
  id: number;
  name: string;
  accuracy: number | null;
  effect_chance: number | null;
  pp: number;
  priority: number;
  power: number | null;
  damage_class: string; // physical, special, status
  type: string;
  effect_entries: {
    effect: string;
    short_effect: string;
  }[];
  flavor_text_entries: {
    flavor_text: string;
    version_group: {
      name: string;
    };
  }[];
}

const moveSchema = new Schema<IMove>({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  accuracy: { type: Number, default: null },
  effect_chance: { type: Number, default: null },
  pp: { type: Number, required: true },
  priority: { type: Number, required: true },
  power: { type: Number, default: null },
  damage_class: { type: String, required: true },
  type: { type: String, required: true },
  effect_entries: [
    {
      effect: String,
      short_effect: String,
    },
  ],
  flavor_text_entries: [
    {
      flavor_text: String,
      version_group: {
        name: String,
      },
    },
  ],
});

export const Move = mongoose.model<IMove>("Move", moveSchema);
