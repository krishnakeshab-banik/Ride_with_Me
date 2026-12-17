import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

export default function PersonalInfoPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  if (!user) return null;

  const rows = [
    { label: 'Name', value: `${user.firstName} ${user.lastName}`.trim() },
    { label: 'Phone', value: user.phone },
    { label: 'Email', value: user.email || 'Not added' },
    { label: 'Ride mode', value: user.community === 'university' ? 'Student' : 'Normal' },
    { label: 'University', value: user.universityName ?? 'Not set' },
    { label: 'College email', value: user.campusEmail ?? (user.campusVerified ? user.email : 'Not verified') },
  ];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Personal information"
        subtitle="Phone stays private. Name and campus details can be edited."
        backTo={paths.appProfileSettings}
      />
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <dl className="flex flex-col gap-4">
          {rows.map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-b-0 last:pb-0">
              <dt className="text-sm text-ink-muted">{row.label}</dt>
              <dd className="text-right font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="text-sm text-ink-muted">Changing the phone number needs a new sign-in code. Account APIs are not connected yet, so the number stays as it is.</p>
      <Button onClick={() => navigate(paths.appProfileEdit)}>Edit profile</Button>
    </div>
  );
}
