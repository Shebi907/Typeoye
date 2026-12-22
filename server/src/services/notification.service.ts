import type { Types } from 'mongoose';
import Notification, { type NotificationType } from '../models/Notification';
import Settings from '../models/Settings';
import Streak from '../models/Streak';

const preferenceForType: Record<NotificationType, string> = {
  achievement: 'achievements',
  dailyPracticeReminder: 'dailyPracticeReminder',
  streakReminder: 'streakReminder',
  milestone: 'progressMilestones',
  challenge: 'challengeUpdates',
};

export async function createInAppNotification(
  userId: Types.ObjectId | string,
  input: { type: NotificationType; title: string; message: string; href?: string; dedupeKey?: string }
): Promise<void> {
  const settings = await Settings.findOne({ userId }).select('notifications').lean();
  const preferences = settings?.notifications as Record<string, unknown> | undefined;
  if (preferences?.[preferenceForType[input.type]] === false) return;

  const payload = {
    userId,
    type: input.type,
    title: input.title,
    message: input.message,
    href: input.href,
    readAt: null,
  };
  if (!input.dedupeKey) {
    await Notification.create(payload);
    return;
  }
  try {
    await Notification.updateOne(
      { userId, dedupeKey: input.dedupeKey },
      { $setOnInsert: { ...payload, dedupeKey: input.dedupeKey } },
      { upsert: true }
    );
  } catch (error) {
    // A concurrent server instance may have inserted the unique dedupe key.
    if (!(error && typeof error === 'object' && 'code' in error && error.code === 11000)) throw error;
  }
}

export async function notifyVerifiedSession(
  userId: Types.ObjectId | string,
  language: 'en' | 'ur',
  wpm: number,
  achievements: Array<{ name: string; xpReward: number }>
): Promise<void> {
  const languagePath = language === 'ur' ? '/progress/urdu' : '/progress';
  const events: Promise<unknown>[] = achievements.map((achievement) => createInAppNotification(userId, {
    type: 'achievement',
    title: 'Achievement unlocked',
    message: `${achievement.name} · +${achievement.xpReward} XP`,
    href: `${languagePath}/achievements`,
  }));
  for (const threshold of [30, 50, 80, 100]) {
    if (wpm >= threshold) events.push(createInAppNotification(userId, {
      type: 'milestone',
      title: `${threshold} WPM milestone reached`,
      message: `You reached ${threshold} words per minute in a verified typing session.`,
      href: languagePath,
      dedupeKey: `milestone:${language}:wpm:${threshold}`,
    }));
  }
  await Promise.allSettled(events);
}

function localParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    day: `${values['year']}-${values['month']}-${values['day']}`,
    minute: `${values['hour']}:${values['minute']}`,
  };
}

function safeParts(date: Date, timezone: string) {
  try { return localParts(date, timezone); }
  catch { return localParts(date, 'UTC'); }
}

async function runReminderTick(now = new Date()): Promise<void> {
  const reminderSettings = await Settings.find({
    $or: [
      { 'notifications.dailyPracticeReminder': true },
      { 'notifications.streakReminder': true },
    ],
  }).select('userId defaultLanguage notifications').lean();

  for (const settings of reminderSettings) {
    const preferences = settings.notifications as { dailyPracticeReminder?: boolean; streakReminder?: boolean; reminderTime?: string; timezone?: string } | undefined;
    if (!preferences) continue;
    const timezone = preferences.timezone || 'UTC';
    const today = safeParts(now, timezone);

    if (preferences.dailyPracticeReminder && today.minute >= (preferences.reminderTime || '19:00')) {
      await createInAppNotification(settings.userId, {
        type: 'dailyPracticeReminder',
        title: 'A little practice goes a long way',
        message: 'Take a few minutes to keep your typing skills moving forward.',
        href: settings.defaultLanguage === 'ur' ? '/urdu-practice' : '/practice',
        dedupeKey: `daily-practice:${today.day}`,
      });
    }

    if (preferences.streakReminder && today.minute >= '18:00') {
      const streak = await Streak.findOne({ userId: settings.userId }).select('lastActiveDate').lean();
      if (!streak?.lastActiveDate) continue;
      const lastActive = safeParts(new Date(streak.lastActiveDate), timezone).day;
      const yesterdayDate = new Date(`${today.day}T12:00:00Z`);
      yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
      const yesterday = yesterdayDate.toISOString().slice(0, 10);
      if (lastActive === yesterday) {
        await createInAppNotification(settings.userId, {
          type: 'streakReminder',
          title: 'Your practice streak is waiting',
          message: 'Practice today to keep your recent streak going.',
          href: '/progress',
          dedupeKey: `streak-reminder:${today.day}`,
        });
      }
    }
  }
}

export function startNotificationScheduler(): ReturnType<typeof setInterval> {
  const tick = () => { void runReminderTick().catch((error) => console.error('[notifications] reminder scheduler error:', error)); };
  tick();
  const timer = setInterval(tick, 60_000);
  timer.unref?.();
  return timer;
}
