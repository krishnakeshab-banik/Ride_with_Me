export type PersistKind = 'matching' | 'groups' | 'trips' | 'profiles';

let handler: ((kind: PersistKind) => void) | null = null;

export const setPersistHandler = (next: ((kind: PersistKind) => void) | null) => {
  handler = next;
};

export const queueSave = (kind: PersistKind) => {
  handler?.(kind);
};
