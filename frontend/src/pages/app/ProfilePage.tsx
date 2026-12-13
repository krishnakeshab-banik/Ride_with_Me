import { CircleHelp, LogOut, MapPin, Settings, SlidersHorizontal, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionRow } from '@/components/ui/ActionRow';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { InfoBox } from '@/components/ui/InfoBox';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { profileService } from '@/services/profileService';
import { tripService } from '@/services/tripService';
import type { ProfileSummary } from '@/types/profile';
import { profileSubtitle } from '@/utils/profileFormat';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState<ProfileSummary | null>(null);
  const settings = user ? profileService.getSettings(user.id) : null;

  useEffect(() => {
    if (!user) return;
    tripService
      .getProfileSummary()
      .then(setSummary)
      .catch(() => setSummary({ completedJourneys: 0, ratingCount: 0, averageRating: null }));
  }, [user]);

  if (!user) return null;

  const name = `${user.firstName} ${user.lastName}`.trim();
  const general = user.community !== 'university';

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Profile</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Profile</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">Your account, travel identity and privacy settings.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <Avatar name={name} src={user.photoDataUrl} className="size-20 text-xl" />
            <div className="min-w-0">
              <h2 className="text-2xl font-bold">{name}</h2>
              <p className="mt-1 text-sm text-ink-muted">{profileSubtitle(user)}</p>
              <div className="mt-3">
                <CommunityBadge kind={user.community} />
              </div>
            </div>
          </div>
          {settings?.about && <p className="mt-4 text-sm text-ink-muted">{settings.about}</p>}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-control bg-field px-4 py-3">
              <p className="text-2xl font-bold">{summary?.averageRating ?? '—'}</p>
              <p className="text-sm text-ink-muted">
                {summary?.ratingCount ? `Traveller rating · ${summary.ratingCount}` : 'No ratings yet'}
              </p>
            </div>
            <div className="rounded-control bg-field px-4 py-3">
              <p className="text-2xl font-bold">{summary?.completedJourneys ?? '—'}</p>
              <p className="text-sm text-ink-muted">Completed journeys</p>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3">
          {general && (
            <InfoBox title="About your account">
              Your personal email is {user.emailVerified ? 'verified' : 'not verified yet'}. A University Verified badge
              appears after a campus email is confirmed.
            </InfoBox>
          )}
          <ActionRow
            icon={UserRound}
            title="Edit Profile"
            description={general ? 'Name, photo and about you' : 'Name, photo and academic details'}
            onClick={() => navigate(paths.appProfileEdit)}
          />
          <ActionRow
            icon={SlidersHorizontal}
            title="Travel Preferences"
            description="Transport, pickup range and luggage"
            onClick={() => navigate(paths.appProfilePreferences)}
          />
          <ActionRow
            icon={MapPin}
            title="Saved Locations"
            description="Home, hostel and campus gate"
            onClick={() => navigate(paths.appProfileLocations)}
          />
          <ActionRow
            icon={Settings}
            title="Settings & Privacy"
            description="Permissions, verification and account details"
            onClick={() => navigate(paths.appProfileSettings)}
          />
          <ActionRow
            icon={CircleHelp}
            title="Help and Support"
            description="Get help with your account or trips"
            onClick={() => navigate(paths.appProfileHelp)}
          />
          <Button
            variant="secondary"
            onClick={() => {
              logout();
              navigate(paths.splash);
            }}
          >
            <LogOut className="size-5" aria-hidden />
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
}
