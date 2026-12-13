import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import type { GroupSummary } from '@/types/group';

export default function ContactSettingsPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [error, setError] = useState<string>();

  useEffect(() => {
    groupService
      .listGroups()
      .then(setGroups)
      .catch((caught) => setError(toApiError(caught).message));
  }, []);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Contact sharing"
        subtitle="Phone numbers stay private until the owner accepts a request."
        backTo={paths.appProfileSettings}
      />
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="text-ink-muted">
          A travel partner can ask for your number after you share a group. You can accept, decline or revoke that request
          from the group.
        </p>
        {groups.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">Contact requests appear here after a travel group is formed.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {groups.map((group) => (
              <Button
                key={group.id}
                variant="secondary"
                onClick={() => navigate(paths.appGroupContacts.replace(':groupId', group.id))}
              >
                Review contacts for {group.name}
              </Button>
            ))}
          </div>
        )}
      </section>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
