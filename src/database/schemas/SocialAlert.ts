import mongoose, { Schema, Document } from 'mongoose';

export interface ISocialAlert extends Document {
  guildId: string;
  discordChannelId: string;
  youtubeChannelId: string;
  latestVideoId: string;
  updatedAt: Date;
  createdAt: Date;
}

const SocialAlertSchema = new Schema<ISocialAlert>(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    discordChannelId: { type: String, required: true },
    youtubeChannelId: { type: String, required: true },
    latestVideoId: { type: String, required: false }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<ISocialAlert>('SocialAlert', SocialAlertSchema);
