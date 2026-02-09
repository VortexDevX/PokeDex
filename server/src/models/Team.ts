import mongoose, { Document, Schema } from "mongoose";

export interface ITeamMember {
  pokemonId: number;
  name: string;
  sprite: string;
  types: string[];
}

export interface ITeam extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  members: ITeamMember[];
  createdAt: Date;
  updatedAt: Date;
}

const teamMemberSchema = new Schema<ITeamMember>({
  pokemonId: { type: Number, required: true },
  name: { type: String, required: true },
  sprite: { type: String, required: true },
  types: [{ type: String, required: true }],
});

const teamSchema = new Schema<ITeam>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  members: {
    type: [teamMemberSchema],
    validate: {
      validator: (v: ITeamMember[]) => v.length <= 6,
      message: "A team can have at most 6 members",
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

teamSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

export const Team = mongoose.model<ITeam>("Team", teamSchema);
