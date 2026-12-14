import { beforeEach, describe, expect, it } from 'vitest';
import { themeStore } from './themeStore';

const memory = new Map<string, string>();

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    clear: () => memory.clear(),
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: (key: string) => {
      memory.delete(key);
    },
  },
});

describe('theme store', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to the white and orange theme', () => {
    expect(themeStore.get('user-1')).toBe('day');
  });

  it('remembers the orange and black theme for one student', () => {
    themeStore.set('user-1', 'ember');
    expect(themeStore.get('user-1')).toBe('ember');
    expect(themeStore.get('user-2')).toBe('day');
  });

  it('remembers the black plus orange theme for one student', () => {
    themeStore.set('user-1', 'noir');
    expect(themeStore.get('user-1')).toBe('noir');
    expect(themeStore.get('user-2')).toBe('day');
  });
});
