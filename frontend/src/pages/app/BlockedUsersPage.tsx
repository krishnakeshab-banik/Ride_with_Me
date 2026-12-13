import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { paths } from '@/routes/paths';

export default function BlockedUsersPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Blocked users"
        subtitle="Students you block will not be able to contact you."
        backTo={paths.appProfileSettings}
      />
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h2 className="text-xl font-bold">No blocked users</h2>
        <p className="mt-2 text-ink-muted">
          Blocking is not connected yet. When the account service is available, blocked students will be listed here.
        </p>
      </section>
    </div>
  );
}
