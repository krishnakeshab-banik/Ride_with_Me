import { Check } from 'lucide-react';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { useTheme } from '@/context/ThemeContext';
import { paths } from '@/routes/paths';
import { APP_THEMES } from '@/types/theme';
import { cn } from '@/utils/cn';

const preview: Record<(typeof APP_THEMES)[number]['id'], { canvas: string; surface: string; accent: string; ink: string }> = {
  day: { canvas: '#f7f4f0', surface: '#ffffff', accent: '#b44508', ink: '#1f1c19' },
  ember: { canvas: '#161310', surface: '#1f1b18', accent: '#e07a2f', ink: '#f4efe9' },
  noir: { canvas: '#10100f', surface: '#181716', accent: '#d97832', ink: '#f3f0ec' },
};

export default function AppearancePage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Appearance"
        subtitle="Choose a theme for the signed-in website. Login and signup stay white and orange."
        backTo={paths.appProfileSettings}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {APP_THEMES.map((item) => {
          const selected = theme === item.id;
          const colors = preview[item.id];
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setTheme(item.id)}
              className={cn(
                'rounded-card border bg-surface p-4 text-left transition',
                selected ? 'border-primary' : 'border-line hover:border-primary-line',
              )}
            >
              <span
                className="mb-4 flex h-28 flex-col justify-between rounded-control p-3"
                style={{
                  background: colors.canvas,
                  color: colors.ink,
                }}
              >
                <span className="h-3 w-16 rounded-full" style={{ background: colors.accent }} />
                <span className="rounded-control px-3 py-2 text-sm font-semibold" style={{ background: colors.surface }}>
                  Ride With Me
                </span>
                <span className="h-8 rounded-control" style={{ background: colors.accent }} />
              </span>
              <span className="flex items-center justify-between gap-3">
                <span>
                  <span className="block font-bold">{item.name}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{item.description}</span>
                </span>
                {selected && (
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary text-on-primary">
                    <Check className="size-4" aria-hidden />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
