import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationType = 'achievement' | 'dailyPracticeReminder' | 'streakReminder' | 'milestone' | 'challenge';

export interface INotification extends Document {
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  href?: string;
  dedupeKey?: string;
  readAt: Date | null;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['achievement', 'dailyPracticeReminder', 'streakReminder', 'milestone', 'challenge'], required: true },
  title: { type: String, required: true, maxlength: 100 },
  message: { type: String, required: true, maxlength: 240 },
  href: { type: String, maxlength: 300 },
  dedupeKey: { type: String, maxlength: 180 },
  readAt: { type: Date, default: null },
}, { timestamps: { createdAt: true, updatedAt: false } });

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } });

export default mongoose.model<INotification>('Notification', notificationSchema);
