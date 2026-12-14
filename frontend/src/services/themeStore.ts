import type { AppTheme } from '@/types/theme';

const keyFor = (userId: string) => `rwm.theme.${userId}`;

const isTheme = (value: string | null): value is AppTheme => value === 'day' || value === 'ember' || value === 'noir';

export const themeStore = {
  get(userId: string): AppTheme {
    const saved = localStorage.getItem(keyFor(userId));
    return isTheme(saved) ? saved : 'day';
  },

  set(userId: string, theme: AppTheme): void {
    localStorage.setItem(keyFor(userId), theme);
  },
};
