import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  userId: mongoose.Types.ObjectId;
  theme: 'light' | 'dark' | 'system';
  font: 'jetbrains' | 'fira' | 'cascadia';
  fontSize: number;
  soundEnabled: boolean;
  caretStyle: 'bar' | 'block' | 'underline';
  testDuration: 60 | 120 | 300 | 600 | 900;
  wordCount: number;
  includeNumbers: boolean;
  includePunctuation: boolean;
  defaultLanguage: 'en' | 'ur';
  typingFeedbackEnabled: boolean;
  notifications: {
    achievements: boolean;
    dailyPracticeReminder: boolean;
    streakReminder: boolean;
    progressMilestones: boolean;
    challengeUpdates: boolean;
    reminderTime: string;
    timezone: string;
  };
}

const notificationPreferencesSchema = new Schema({
  achievements: { type: Boolean, default: true },
  dailyPracticeReminder: { type: Boolean, default: false },
  streakReminder: { type: Boolean, default: true },
  progressMilestones: { type: Boolean, default: true },
  challengeUpdates: { type: Boolean, default: true },
  reminderTime: { type: String, default: '19:00', match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  timezone: { type: String, default: 'UTC', maxlength: 64 },
}, { _id: false });

const settingsSchema = new Schema<ISettings>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    font: { type: String, enum: ['jetbrains', 'fira', 'cascadia'], default: 'jetbrains' },
    fontSize: { type: Number, default: 18, min: 12, max: 32 },
    soundEnabled: { type: Boolean, default: false },
    caretStyle: { type: String, enum: ['bar', 'block', 'underline'], default: 'bar' },
    testDuration: { type: Number, enum: [60, 120, 300, 600, 900], default: 60 },
    wordCount: { type: Number, default: 25, min: 10, max: 100 },
    includeNumbers: { type: Boolean, default: false },
    includePunctuation: { type: Boolean, default: false },
    defaultLanguage: { type: String, enum: ['en', 'ur'], default: 'en' },
    typingFeedbackEnabled: { type: Boolean, default: true },
    notifications: { type: notificationPreferencesSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model<ISettings>('Settings', settingsSchema);
