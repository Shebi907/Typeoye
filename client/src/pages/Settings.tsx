import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, CalendarDays, Check, ChevronRight, Clock3, Eye, EyeOff, Languages, LockKeyhole,
  Moon, Palette, ShieldCheck, SlidersHorizontal, Sun, UserRound, Volume2,
  Settings as SettingsIcon, Laptop, Sparkles, Info, Globe2, Camera, Trash2, Upload,
} from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Avatar } from '../components/ui/Avatar';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import type { InAppNotification, Settings as UserSettings } from '../types';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import './Settings.css';

const sections = [
  { id: 'account', label: 'Account', icon: UserRound },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'security', label: 'Privacy & Security', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'about', label: 'About', icon: Info },
] as const;
type SectionId = (typeof sections)[number]['id'];

const securityQuestions = [
  'What is your favorite color?',
  'What is your favorite food?',
  'What was your childhood nickname?',
  "What was your first school's name?",
  'What is your favorite hobby?',
];
const passwordRules = [
  { label: 'At least 8 characters', valid: (value: string) => value.length >= 8 },
  { label: 'One uppercase letter', valid: (value: string) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', valid: (value: string) => /[a-z]/.test(value) },
  { label: 'One number', valid: (value: string) => /[0-9]/.test(value) },
  { label: 'One special character', valid: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

function SwitchRow({ title, description, checked, disabled, onChange }: {
  title: string; description: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <div className="st-switch-row">
      <span className="st-switch-copy"><strong>{title}</strong><small>{description}</small></span>
      <button type="button" role="switch" aria-checked={checked} aria-label={title} disabled={disabled} onClick={() => onChange(!checked)} className={`st-switch ${checked ? 'is-on' : ''}`}><i /></button>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="st-section-heading"><span>{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>;
}

function Notice({ notice }: { notice: { type: 'success' | 'error'; text: string } | null }) {
  if (!notice) return null;
  return <p className={`st-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.type === 'success' && <Check size={15} />}{notice.text}</p>;
}

function formatNoticeTime(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function Settings() {
  const { user, profile, settings, setSettings, setProfile, setUser } = useAuthStore();
  const setTheme = useSettingsStore((state) => state.setTheme);
  const [active, setActive] = useState<SectionId>('account');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [editingProfile, setEditingProfile] = useState(false);
  const [testDuration, setTestDuration] = useState<60 | 120 | 300>(settings?.testDuration === 120 || settings?.testDuration === 300 ? settings.testDuration : 60);
  const [textSize, setTextSize] = useState(settings?.fontSize ?? 22);
  const [defaultLanguage, setDefaultLanguage] = useState<'en' | 'ur'>(settings?.defaultLanguage === 'ur' ? 'ur' : 'en');
  const [includeNumbers, setIncludeNumbers] = useState(settings?.includeNumbers ?? false);
  const [includePunctuation, setIncludePunctuation] = useState(settings?.includePunctuation ?? false);
  const [soundEnabled, setSoundEnabled] = useState(settings?.soundEnabled ?? false);
  const [theme, setThemeState] = useState<'light' | 'dark'>(settings?.theme === 'dark' ? 'dark' : 'light');
  const [notifications, setNotifications] = useState<UserSettings['notifications']>({
    achievements: settings?.notifications?.achievements ?? true,
    dailyPracticeReminder: settings?.notifications?.dailyPracticeReminder ?? false,
    streakReminder: settings?.notifications?.streakReminder ?? true,
    progressMilestones: settings?.notifications?.progressMilestones ?? true,
    challengeUpdates: settings?.notifications?.challengeUpdates ?? true,
    reminderTime: settings?.notifications?.reminderTime ?? '19:00',
    timezone: settings?.notifications?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC',
  });
  const [feed, setFeed] = useState<InAppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [showPassword, setShowPassword] = useState({ current: false, next: false, confirm: false });
  const [securityConfigured, setSecurityConfigured] = useState<boolean | null>(null);
  const [securityQuestion, setSecurityQuestion] = useState(securityQuestions[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [securityEditing, setSecurityEditing] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName ?? '');
    setBio(profile.bio ?? '');
  }, [profile]);

  useEffect(() => {
    if (!settings) return;
    setTestDuration(settings.testDuration === 120 || settings.testDuration === 300 ? settings.testDuration : 60);
    setTextSize(settings.fontSize ?? 22);
    setDefaultLanguage(settings.defaultLanguage === 'ur' ? 'ur' : 'en');
    setIncludeNumbers(settings.includeNumbers ?? false);
    setIncludePunctuation(settings.includePunctuation ?? false);
    setSoundEnabled(settings.soundEnabled ?? false);
    setThemeState(settings.theme === 'dark' ? 'dark' : 'light');
    setNotifications({
      achievements: settings.notifications?.achievements ?? true,
      dailyPracticeReminder: settings.notifications?.dailyPracticeReminder ?? false,
      streakReminder: settings.notifications?.streakReminder ?? true,
      progressMilestones: settings.notifications?.progressMilestones ?? true,
      challengeUpdates: settings.notifications?.challengeUpdates ?? true,
      reminderTime: settings.notifications?.reminderTime ?? '19:00',
      timezone: settings.notifications?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC',
    });
  }, [settings]);

  useEffect(() => {
    let mounted = true;
    void userService.getNotifications().then((result) => {
      if (mounted) { setFeed(result.notifications); setUnreadCount(result.unreadCount); }
    }).catch(() => { if (mounted) setNotice({ type: 'error', text: 'Could not load in-app notifications.' }); });
    void authService.getSecurityQuestionStatus().then(({ configured }) => { if (mounted) setSecurityConfigured(configured); });
    return () => { mounted = false; };
  }, []);

  const sectionNav = useMemo(() => sections.map((item) => {
    const Icon = item.icon;
    return <button key={item.id} type="button" className={active === item.id ? 'is-active' : ''} aria-current={active === item.id ? 'page' : undefined} onClick={() => { setActive(item.id); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><Icon size={17} /><span>{item.label}</span></button>;
  }), [active]);

  const profileCompletion = useMemo(() => {
    const completedFields = [
      Boolean(user?.username?.trim()),
      Boolean(user?.email?.trim()),
      Boolean(profile?.displayName?.trim()),
      Boolean(profile?.avatarUrl),
      Boolean(profile?.bio?.trim()),
    ].filter(Boolean).length;
    return Math.round((completedFields / 5) * 100);
  }, [profile, user]);

  const memberSince = user?.createdAt && !Number.isNaN(new Date(user.createdAt).getTime())
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : 'Date unavailable';

  const persistSettings = async (updates: Parameters<typeof userService.updateSettings>[0], success = 'Settings saved.') => {
    setBusy('settings'); setNotice(null);
    try {
      const next = await userService.updateSettings(updates);
      setSettings(next);
      setNotice({ type: 'success', text: success });
      return true;
    } catch (error: any) {
      setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not save your settings. Please try again.' });
      return false;
    } finally { setBusy(''); }
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!displayName.trim()) { setNotice({ type: 'error', text: 'Display name is required.' }); return; }
    setBusy('profile'); setNotice(null);
    try {
      const next = await userService.updateMyProfile({ displayName: displayName.trim(), bio: bio.trim() });
      setProfile(next); setEditingProfile(false); setNotice({ type: 'success', text: 'Profile information updated.' });
    } catch (error: any) { setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not update your profile.' }); }
    finally { setBusy(''); }
  };

  const selectAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      setNotice({ type: 'error', text: 'Choose a JPG, PNG, WebP, or GIF image.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Image must be 10 MB or smaller.' });
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setNotice({ type: 'error', text: 'Could not read that image. Please try another file.' });
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => setNotice({ type: 'error', text: 'That file is not a valid image.' });
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        if (!context) { setNotice({ type: 'error', text: 'Image preview is not supported in this browser.' }); return; }
        const scale = 256 / Math.max(image.width, image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        context.drawImage(image, (256 - width) / 2, (256 - height) / 2, width, height);
        setAvatarPreview(canvas.toDataURL('image/jpeg', 0.85));
        setNotice(null);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const saveAvatar = async () => {
    if (!avatarPreview) return;
    setAvatarBusy(true); setNotice(null);
    try {
      const { profile: updated } = await userService.updateAvatar(avatarPreview);
      setProfile(updated); setAvatarPreview('');
      setNotice({ type: 'success', text: 'Profile picture updated.' });
    } catch (error: any) {
      setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not upload the picture. Please try again.' });
    } finally { setAvatarBusy(false); }
  };

  const removeAvatar = async () => {
    if (avatarPreview) { setAvatarPreview(''); return; }
    if (!profile?.avatarUrl) return;
    setAvatarBusy(true); setNotice(null);
    try {
      const { profile: updated } = await userService.removeAvatar();
      setProfile(updated);
      setNotice({ type: 'success', text: 'Profile picture removed.' });
    } catch (error: any) {
      setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not remove the picture. Please try again.' });
    } finally { setAvatarBusy(false); }
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault(); setNotice(null);
    const valid = passwordRules.every((rule) => rule.valid(password.next));
    if (!valid) { setNotice({ type: 'error', text: 'New password does not meet all the requirements.' }); return; }
    if (password.next !== password.confirm) { setNotice({ type: 'error', text: 'New password and confirmation do not match.' }); return; }
    setBusy('password');
    try {
      if (user?.authProvider === 'google') {
        const result = await userService.setPassword(password.next);
        setUser(result.user);
      } else {
        await userService.changePassword(password.current, password.next);
      }
      setPassword({ current: '', next: '', confirm: '' });
      setNotice({ type: 'success', text: user?.authProvider === 'google' ? 'Password added to your account.' : 'Password updated successfully.' });
    } catch (error: any) { setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not update your password.' }); }
    finally { setBusy(''); }
  };

  const saveSecurityQuestion = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy('security'); setNotice(null);
    try {
      await authService.setSecurityQuestion(securityQuestion, securityAnswer.trim());
      setSecurityAnswer(''); setSecurityConfigured(true); setSecurityEditing(false);
      setNotice({ type: 'success', text: 'Security question saved for account recovery.' });
    } catch (error: any) { setNotice({ type: 'error', text: error?.response?.data?.error ?? 'Could not save your security question.' }); }
    finally { setBusy(''); }
  };

  const updateNotificationPreference = async (key: keyof UserSettings['notifications'], value: boolean | string) => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const shouldSetTimezone = key === 'dailyPracticeReminder' || key === 'reminderTime';
    const next = { ...notifications, [key]: value, ...(shouldSetTimezone ? { timezone: browserTimezone } : {}) };
    setNotifications(next);
    const ok = await persistSettings({ notifications: { [key]: value, ...(shouldSetTimezone ? { timezone: browserTimezone } : {}) } }, 'Notification preference saved.');
    if (!ok) setNotifications(notifications);
  };

  const setAppearance = async (nextTheme: 'light' | 'dark') => {
    const previous = theme;
    setThemeState(nextTheme); setTheme(nextTheme);
    const ok = await persistSettings({ theme: nextTheme }, 'Appearance preference saved.');
    if (!ok) { setThemeState(previous); setTheme(previous); }
  };

  const markRead = async (item: InAppNotification) => {
    if (item.readAt) return;
    try {
      await userService.markNotificationRead(item._id);
      const readAt = new Date().toISOString();
      setFeed((items) => items.map((current) => current._id === item._id ? { ...current, readAt } : current));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch { setNotice({ type: 'error', text: 'Could not mark this notification as read.' }); }
  };

  const markAllRead = async () => {
    try {
      await userService.markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setFeed((items) => items.map((item) => item.readAt ? item : { ...item, readAt })); setUnreadCount(0);
    } catch { setNotice({ type: 'error', text: 'Could not update notifications.' }); }
  };

  return (
    <PageWrapper title="Settings" noHeader fullWidth className="settings-page">
      <div className="st-shell">
        <header className="st-hero">
          <div className="st-hero-copy"><span className="st-hero-icon"><SettingsIcon size={23} /></span><div><h1>Settings</h1><p>Customize your Typeoye experience</p></div></div>
          <div className="st-hero-art" aria-hidden="true"><span className="st-hero-spark st-spark-one"><Sparkles size={17} /></span><span className="st-hero-device"><Laptop size={77} strokeWidth={1.35} /><SettingsIcon className="st-hero-device-setting" size={25} /></span><span className="st-hero-spark st-spark-two"><Sparkles size={12} /></span></div>
        </header>
        <div className="st-layout">
        <aside className="st-sidebar" aria-label="Settings sections">
          <nav>{sectionNav}</nav>
          <section className="st-account-overview" aria-label="Account overview">
            <div className="st-overview-identity">
              <Avatar src={profile?.avatarUrl} name={profile?.displayName || user?.username} size={42} className="st-overview-avatar" />
              <div className="st-overview-user"><strong>{user?.username || 'Username unavailable'}</strong><span>Account overview</span></div>
            </div>
            <div className="st-overview-member"><CalendarDays size={13} aria-hidden="true" /><span>Member since</span><strong>{memberSince}</strong></div>
            <div className="st-overview-completion">
              <div><span>Profile completion</span><strong>{profileCompletion}%</strong></div>
              <div className="st-overview-progress" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={profileCompletion}><span style={{ width: `${profileCompletion}%` }} /></div>
            </div>
            <a className="st-overview-link" href="#account" onClick={() => setActive('account')}>Account settings<ChevronRight size={14} aria-hidden="true" /></a>
          </section>
          <div className="st-side-help"><ShieldCheck size={17} /><span>Your preferences are private and saved to your account.</span></div>
        </aside>

        <div className="st-content">
          <Notice notice={notice} />

          <section id="account" className="st-section">
            <SectionHeading eyebrow="YOUR ACCOUNT" title="Account Information" description="Review and update the profile details connected to your account." />
            <div className="st-card st-account-card">
              <div className="st-avatar-section"><Avatar src={avatarPreview || profile?.avatarUrl} name={profile?.displayName ?? user?.username} size={76} className="st-avatar-preview" /><div className="st-avatar-copy"><strong>Profile Picture</strong><span>JPG, PNG, WebP, or GIF · up to 10 MB</span><div className="st-avatar-actions"><input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={selectAvatar} hidden /><button type="button" className="st-button secondary" disabled={avatarBusy} onClick={() => avatarInputRef.current?.click()}><Camera size={15} />{profile?.avatarUrl ? 'Change Picture' : 'Upload Picture'}</button>{avatarPreview ? <><button type="button" className="st-button primary" disabled={avatarBusy} onClick={() => void saveAvatar()}><Upload size={14} />{avatarBusy ? 'Saving…' : 'Save Picture'}</button><button type="button" className="st-button danger-quiet" disabled={avatarBusy} onClick={() => setAvatarPreview('')}>Cancel</button></> : profile?.avatarUrl ? <button type="button" className="st-button danger-quiet" disabled={avatarBusy} onClick={() => void removeAvatar()}><Trash2 size={14} />Remove Picture</button> : null}</div></div></div>
              <div className="st-account-top"><div className="st-account-identity"><strong>{profile?.displayName || user?.username || 'Typeoye member'}</strong><span>{user?.role === 'admin' ? 'Administrator' : 'Typeoye account'}</span></div><button type="button" className="st-button secondary" onClick={() => setEditingProfile((value) => !value)}>{editingProfile ? 'Cancel editing' : 'Edit Profile'}</button></div>
              <div className="st-account-details"><div><span>Username</span><strong>{user?.username ?? '—'}</strong></div><div><span>Email address</span><strong>{user?.email ?? '—'}</strong></div><div><span>Member since</span><strong>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '—'}</strong></div></div>
              {editingProfile && <form className="st-profile-form" onSubmit={(event) => void saveProfile(event)}><label>Display name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={50} required autoComplete="name" /></label><label>Profile bio <small>(optional)</small><textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={300} rows={3} /></label><div className="st-form-actions"><button className="st-button primary" type="submit" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button></div></form>}
            </div>
            <div className="st-card st-account-password"><div className="st-card-title"><span className="st-icon-purple"><LockKeyhole size={17} /></span><div><h3>Change Password</h3><p>Keep your account secure</p></div><button type="button" className="st-button secondary" onClick={() => { setActive('security'); document.getElementById('security')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Change Password</button></div><p>Password must be at least 8 characters with uppercase, lowercase, number and special character.</p></div>
          </section>

          <section id="preferences" className="st-section">
            <SectionHeading eyebrow="TYPING EXPERIENCE" title="Preferences" description="Choose how Typeoye sets up your typing sessions." />
            <div className="st-card">
              <div className="st-pref-block"><div className="st-pref-title"><span className="st-icon-blue"><Languages size={17} /></span><div><h3>Language Preference</h3><p>Choose the language you want to practice by default.</p></div></div><div className="st-language-options"><button type="button" className={defaultLanguage === 'en' ? 'is-selected' : ''} aria-pressed={defaultLanguage === 'en'} disabled={busy === 'settings'} onClick={() => { setDefaultLanguage('en'); void persistSettings({ defaultLanguage: 'en' }, 'Default language saved.'); }}><span>🇬🇧</span>English{defaultLanguage === 'en' && <Check size={16} />}</button><button type="button" className={defaultLanguage === 'ur' ? 'is-selected' : ''} aria-pressed={defaultLanguage === 'ur'} disabled={busy === 'settings'} onClick={() => { setDefaultLanguage('ur'); void persistSettings({ defaultLanguage: 'ur' }, 'Default language saved.'); }}><span>🇵🇰</span>Urdu{defaultLanguage === 'ur' && <Check size={16} />}</button></div></div>
              <div className="st-pref-block st-field-grid">
                <label className="st-field"><span><Clock3 size={16} />Default test duration</span><select value={testDuration} disabled={busy === 'settings'} onChange={(event) => { const value = Number(event.target.value) as 60 | 120 | 300; setTestDuration(value); void persistSettings({ testDuration: value }, 'Default test duration saved.'); }}><option value={60}>1 minute</option><option value={120}>2 minutes</option><option value={300}>5 minutes</option></select></label>
                <label className="st-field"><span>Typing text size</span><select value={textSize} disabled={busy === 'settings'} onChange={(event) => { const value = Number(event.target.value); setTextSize(value); void persistSettings({ fontSize: value }, 'Typing text size saved.'); }}>{[18, 20, 22, 26, 30].map((size) => <option key={size} value={size}>{size}px</option>)}</select></label>
              </div>
              <div className="st-pref-block st-appearance-inline"><div className="st-pref-title"><span className="st-icon-purple"><Palette size={17} /></span><div><h3>Appearance</h3><p>Choose the theme you want Typeoye to use across the site.</p></div></div><div className="st-theme-options"><button type="button" className={theme === 'light' ? 'is-selected' : ''} aria-pressed={theme === 'light'} onClick={() => void setAppearance('light')} disabled={busy === 'settings'}><span className="st-theme-preview light"><Sun size={18} /></span><strong>Light mode</strong>{theme === 'light' && <Check size={16} />}</button><button type="button" className={theme === 'dark' ? 'is-selected' : ''} aria-pressed={theme === 'dark'} onClick={() => void setAppearance('dark')} disabled={busy === 'settings'}><span className="st-theme-preview dark"><Moon size={18} /></span><strong>Dark mode</strong>{theme === 'dark' && <Check size={16} />}</button></div></div>
              <div className="st-switch-list">
                <SwitchRow title="Sound effects" description="Play a quiet key click during tests, practice, and lessons." checked={soundEnabled} disabled={busy === 'settings'} onChange={(value) => { setSoundEnabled(value); void persistSettings({ soundEnabled: value }, 'Sound preference saved.'); }} />
                <SwitchRow title="Include numbers" description="Allow numbers in generated English test passages." checked={includeNumbers} disabled={busy === 'settings'} onChange={(value) => { setIncludeNumbers(value); void persistSettings({ includeNumbers: value }, 'Number preference saved.'); }} />
                <SwitchRow title="Include punctuation" description="Allow punctuation in generated English test passages." checked={includePunctuation} disabled={busy === 'settings'} onChange={(value) => { setIncludePunctuation(value); void persistSettings({ includePunctuation: value }, 'Punctuation preference saved.'); }} />
              </div>
              <Link to={defaultLanguage === 'ur' ? '/urdu-typing-test/setup' : `/test?duration=${testDuration}`} className="st-button primary st-start-link">Open my default typing test <ChevronRight size={16} /></Link>
            </div>
          </section>

          <section id="notifications" className="st-section">
            <SectionHeading eyebrow="STAY IN THE LOOP" title="Notifications" description="Choose which in-app updates you want to receive. We never send notification emails." />
            <div className="st-card">
              <div className="st-switch-list">
                <SwitchRow title="Achievement notifications" description="See when you unlock a new achievement." checked={notifications.achievements} disabled={busy === 'settings'} onChange={(value) => void updateNotificationPreference('achievements', value)} />
                <SwitchRow title="Daily practice reminder" description="Get one in-app reminder at your chosen local time." checked={notifications.dailyPracticeReminder} disabled={busy === 'settings'} onChange={(value) => void updateNotificationPreference('dailyPracticeReminder', value)} />
                {notifications.dailyPracticeReminder && <div className="st-reminder-time"><label>Reminder time<input type="time" value={notifications.reminderTime} onChange={(event) => void updateNotificationPreference('reminderTime', event.target.value)} /></label><span>Time zone: {notifications.timezone}</span></div>}
                <SwitchRow title="Practice streak reminder" description="A reminder appears if you practiced yesterday and have not practiced today." checked={notifications.streakReminder} disabled={busy === 'settings'} onChange={(value) => void updateNotificationPreference('streakReminder', value)} />
                <SwitchRow title="Progress milestones" description="Celebrate typing speed and completed lesson milestones." checked={notifications.progressMilestones} disabled={busy === 'settings'} onChange={(value) => void updateNotificationPreference('progressMilestones', value)} />
                <SwitchRow title="Typing challenge updates" description="Know when someone joins or completes your challenge." checked={notifications.challengeUpdates} disabled={busy === 'settings'} onChange={(value) => void updateNotificationPreference('challengeUpdates', value)} />
              </div>
              <div className="st-notification-feed"><div className="st-feed-heading"><div><h3>In-app activity</h3><span>{unreadCount ? `${unreadCount} unread` : 'All caught up'}</span></div>{unreadCount > 0 && <button type="button" className="st-text-link" onClick={() => void markAllRead()}>Mark all read</button>}</div>
                {feed.length ? <ul>{feed.map((item) => <li key={item._id} className={!item.readAt ? 'is-unread' : ''}><span className="st-feed-icon"><Bell size={15} /></span><div className="st-feed-copy"><strong>{item.title}</strong><p>{item.message}</p><small>{formatNoticeTime(item.createdAt)}</small>{item.href && <Link to={item.href} onClick={() => void markRead(item)}>Open update</Link>}</div>{!item.readAt && <button type="button" aria-label={`Mark ${item.title} as read`} title="Mark as read" onClick={() => void markRead(item)}><Check size={15} /></button>}</li>)}</ul> : <div className="st-feed-empty"><Bell size={20} /><strong>No notifications yet</strong><span>New achievements, milestones, and reminders will show here.</span></div>}
              </div>
            </div>
          </section>

          <section id="security" className="st-section">
            <SectionHeading eyebrow="PROTECT YOUR ACCOUNT" title="Privacy & Security" description="Update your sign-in password and account recovery option." />
            <div className="st-security-grid">
              <form className="st-card st-security-card" onSubmit={(event) => void savePassword(event)}>
                <div className="st-card-title"><span><LockKeyhole size={17} /></span><div><h3>{user?.authProvider === 'google' ? 'Add a password' : 'Change password'}</h3><p>{user?.authProvider === 'google' ? 'Add email and password as another way to sign in.' : 'Use a strong password you do not use elsewhere.'}</p></div></div>
                {user?.authProvider !== 'google' && <label className="st-password-field">Current password<div><input type={showPassword.current ? 'text' : 'password'} autoComplete="current-password" value={password.current} onChange={(event) => setPassword({ ...password, current: event.target.value })} required /><button type="button" aria-label={showPassword.current ? 'Hide current password' : 'Show current password'} onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}>{showPassword.current ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>}
                <label className="st-password-field">New password<div><input type={showPassword.next ? 'text' : 'password'} autoComplete="new-password" value={password.next} onChange={(event) => setPassword({ ...password, next: event.target.value })} required /><button type="button" aria-label={showPassword.next ? 'Hide new password' : 'Show new password'} onClick={() => setShowPassword({ ...showPassword, next: !showPassword.next })}>{showPassword.next ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
                <label className="st-password-field">Confirm new password<div><input type={showPassword.confirm ? 'text' : 'password'} autoComplete="new-password" value={password.confirm} onChange={(event) => setPassword({ ...password, confirm: event.target.value })} required /><button type="button" aria-label={showPassword.confirm ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}>{showPassword.confirm ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
                <ul className="st-password-rules">{passwordRules.map((rule) => <li key={rule.label} className={rule.valid(password.next) ? 'valid' : ''}><Check size={13} />{rule.label}</li>)}</ul>
                <button className="st-button primary" type="submit" disabled={busy === 'password'}>{busy === 'password' ? 'Saving…' : user?.authProvider === 'google' ? 'Add password' : 'Update password'}</button>
              </form>

              <div className="st-card st-security-card"><div className="st-card-title"><span><ShieldCheck size={17} /></span><div><h3>Security question</h3><p>Use this answer to verify your identity during account recovery.</p></div></div>
                {securityConfigured && !securityEditing ? <div className="st-security-state"><span><Check size={15} />Configured</span><button type="button" className="st-button secondary" onClick={() => setSecurityEditing(true)}>Update question</button></div> : <form onSubmit={(event) => void saveSecurityQuestion(event)}><label className="st-field">Security question<select value={securityQuestion} onChange={(event) => setSecurityQuestion(event.target.value)}>{securityQuestions.map((question) => <option key={question}>{question}</option>)}</select></label><label className="st-field">Answer<input value={securityAnswer} onChange={(event) => setSecurityAnswer(event.target.value)} maxLength={100} required autoComplete="off" /></label><button className="st-button primary" type="submit" disabled={busy === 'security'}>{busy === 'security' ? 'Saving…' : securityConfigured ? 'Save new question' : 'Set security question'}</button></form>}
              </div>
            </div>
          </section>

          <section id="about" className="st-section">
            <SectionHeading eyebrow="ABOUT TYPEOYE" title="About" description="A little more about your typing practice home." />
            <div className="st-card st-about-card"><div className="st-about-brand"><span className="st-about-mark"><Languages size={20} /></span><div><h3>Typeoye</h3><p>Build confidence with every keystroke.</p></div></div><div className="st-about-details"><div><span>Website version</span><strong>1.0.0</strong></div><div><span>Languages</span><strong>English & Urdu</strong></div></div><div className="st-about-links"><a href="https://www.typeoye.com" target="_blank" rel="noreferrer"><Globe2 size={15} />Typeoye website</a><Link to="/about">About us</Link><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of service</Link></div></div>
          </section>
          {busy === 'settings' && <p className="st-saving"><Volume2 size={14} /> Saving your preference…</p>}
        </div>
      </div>
      </div>
    </PageWrapper>
  );
}
