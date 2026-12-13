export type AppTheme = 'day' | 'ember';

export const APP_THEMES: ReadonlyArray<{
  id: AppTheme;
  name: string;
  description: string;
}> = [
  {
    id: 'day',
    name: 'White and orange',
    description: 'The original Ride With Me look.',
  },
  {
    id: 'ember',
    name: 'Orange and black',
    description: 'A high-contrast night theme in orange and black.',
  },
];
