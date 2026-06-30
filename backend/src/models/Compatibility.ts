import mongoose, { Schema, Document } from 'mongoose';

export interface ICompatibility extends Document {
  devA: mongoose.Types.ObjectId;
  devB: mongoose.Types.ObjectId;
  score: number;
  sharedProjectsCount: number;
  lastUpdated: Date;
}

const CompatibilitySchema = new Schema<ICompatibility>({
  devA: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  devB: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  sharedProjectsCount: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
});

// Enforce unique combinations of devA and devB
CompatibilitySchema.index({ devA: 1, devB: 1 }, { unique: true });

export default mongoose.model<ICompatibility>('Compatibility', CompatibilitySchema);
