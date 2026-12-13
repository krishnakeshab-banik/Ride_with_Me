import { useNavigate } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

/** Placeholder until Phase 2 home screens are shared. */
export default function AppHomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Student';

  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Account</p>
            <h1 className="mt-1 text-3xl font-bold">Welcome back, {user?.firstName}</h1>
          </div>
          <Button
            variant="secondary"
            fullWidth={false}
            className="w-full px-5 sm:w-auto"
            onClick={() => {
              logout();
              navigate(paths.splash);
            }}
          >
            Log out
          </Button>
        </div>
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <Avatar name={name} src={user?.photoDataUrl} />
            <div className="flex flex-col gap-2">
              <p className="text-lg font-semibold">{name}</p>
              {user && <CommunityBadge kind={user.community} />}
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-ink-muted">
            Onboarding is complete. The home and discovery screens will be built in Phase 2 from the next set of designs.
          </p>
        </section>
      </main>
    </div>
  );
}
