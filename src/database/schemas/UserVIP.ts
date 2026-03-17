import mongoose, { Schema, Document } from 'mongoose';

export interface IUserVIP extends Document {
  userId: string;
  tier: 'VIP' | 'VIP_PRTR';
  expiresAt: Date;
}

const UserVIPSchema = new Schema<IUserVIP>({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  tier: {
    type: String,
    required: true,
    enum: ['VIP', 'VIP_PRTR']
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// Add index for efficient queries
UserVIPSchema.index({ expiresAt: 1 });

export default mongoose.model<IUserVIP>('UserVIP', UserVIPSchema);