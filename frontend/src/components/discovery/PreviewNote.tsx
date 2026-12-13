import { env } from '@/config/env';

export function PreviewNote() {
  if (!env.useMockApi) return null;
  return (
    <p className="text-xs leading-relaxed text-ink-muted">
      Preview listings for this screen. They are replaced when the discovery APIs are connected.
    </p>
  );
}
