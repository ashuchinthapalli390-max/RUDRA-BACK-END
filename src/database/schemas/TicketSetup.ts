import mongoose, { Schema, Document } from 'mongoose';

export interface ITicketSetup extends Document {
  guildId: string;
  channelId: string;
  categoryId: string;
  handlerRoleId: string;
  updatedAt: Date;
  createdAt: Date;
}

const TicketSetupSchema = new Schema<ITicketSetup>(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    channelId: { type: String, required: true },
    categoryId: { type: String, required: true },
    handlerRoleId: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model<ITicketSetup>('TicketSetup', TicketSetupSchema);
