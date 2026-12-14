export type AppTheme = 'day' | 'ember' | 'noir';

export const APP_THEMES: ReadonlyArray<{
  id: AppTheme;
  name: string;
  description: string;
}> = [
  {
    id: 'day',
    name: 'White and orange',
    description: 'Warm white surfaces with a quieter orange accent.',
  },
  {
    id: 'ember',
    name: 'Orange and black',
    description: 'Warm charcoal surfaces with softened orange actions.',
  },
  {
    id: 'noir',
    name: 'Black + Orange',
    description: 'A deeper night theme with muted orange and readable grey text.',
  },
];
