import api from './api';
import type { AchievementView, InAppNotification, Profile, ProfileProgress, Settings, User } from '../types';
export type SettingsUpdate = Omit<Partial<Settings>, 'notifications'> & { notifications?: Partial<Settings['notifications']> };
export const userService = {
  async updateSettings(updates: SettingsUpdate): Promise<Settings> { const { data } = await api.patch('/users/settings', updates); return (data.data as { settings: Settings }).settings; },
  async updateMyProfile(updates: Pick<Profile, 'displayName' | 'bio'>): Promise<Profile> { const { data } = await api.patch('/users/me/profile', updates); return (data.data as { profile: Profile }).profile; },
  async getNotifications(): Promise<{ notifications: InAppNotification[]; unreadCount: number }> { const { data } = await api.get('/users/me/notifications'); return data.data as { notifications: InAppNotification[]; unreadCount: number }; },
  async markNotificationRead(id: string): Promise<void> { await api.patch(`/users/me/notifications/${id}/read`); },
  async markAllNotificationsRead(): Promise<void> { await api.patch('/users/me/notifications/read-all'); },
  async getProfile(id: string): Promise<{ profile: Profile; progress: ProfileProgress }> { const { data } = await api.get(`/users/${id}/profile`); return data.data as { profile: Profile; progress: ProfileProgress }; },
  async getMyProfile(): Promise<{ profile: Profile; progress: ProfileProgress }> { const { data } = await api.get('/users/me/profile'); return data.data as { profile: Profile; progress: ProfileProgress }; },
  async getAchievements(language: 'en' | 'ur' = 'en'): Promise<AchievementView[]> { const { data } = await api.get('/users/me/achievements', { params: language === 'ur' ? { language: 'ur' } : undefined }); return (data.data as { achievements: AchievementView[] }).achievements; },
  async updateAvatar(dataUrl: string): Promise<{ profile: Profile }> { const { data } = await api.post('/users/me/avatar', { dataUrl }); return data.data as { profile: Profile }; },
  async removeAvatar(): Promise<{ profile: Profile }> { const { data } = await api.delete('/users/me/avatar'); return data.data as { profile: Profile }; },
  async changePassword(currentPassword: string, newPassword: string): Promise<void> { await api.post('/users/me/password', { currentPassword, newPassword }); },
  async setPassword(newPassword: string): Promise<{ user: User }> { const { data } = await api.post('/users/me/set-password', { newPassword }); return data.data as { user: User }; },
};
