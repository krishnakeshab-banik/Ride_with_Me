const keyFor = (userId: string) => `rwm.recentDestinations.${userId}`;
const LIMIT = 6;

const read = (userId: string): string[] => {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : [];
  } catch {
    return [];
  }
};

export const recentDestinationStore = {
  list(userId: string): string[] {
    return read(userId);
  },

  remember(userId: string, destination: string): string[] {
    const name = destination.trim();
    if (!name) return read(userId);
    const next = [name, ...read(userId).filter((item) => item.toLowerCase() !== name.toLowerCase())].slice(0, LIMIT);
    localStorage.setItem(keyFor(userId), JSON.stringify(next));
    return next;
  },
};
