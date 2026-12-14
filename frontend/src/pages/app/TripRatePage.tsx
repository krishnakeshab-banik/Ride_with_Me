import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { tripService } from '@/services/tripService';
import type { TripView } from '@/types/trip';
import { cn } from '@/utils/cn';

export default function TripRatePage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [trip, setTrip] = useState<TripView | null>(null);
  const [stars, setStars] = useState<Record<string, number>>({});
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!groupId) return;
    tripService
      .getTrip(groupId)
      .then(setTrip)
      .catch((caught) => setError(toApiError(caught).message));
  }, [groupId]);

  const submit = async () => {
    if (!trip) return;
    const ratings = trip.members
      .filter((member) => !member.isYou)
      .map((member) => ({ userId: member.userId, stars: stars[member.userId] ?? 0 }))
      .filter((rating) => rating.stars > 0);
    if (ratings.length === 0) {
      setError('Rate at least one traveller before submitting.');
      return;
    }
    setLoading(true);
    try {
      await tripService.submitRatings(trip.groupId, ratings);
      navigate(paths.appTripThanks.replace(':groupId', trip.groupId));
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  if (!trip && !error) return <PageLoader kind="detail" label="Loading rating…" />;
  if (!trip) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error}
      </p>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))} />
        <div>
          <h1 className="text-2xl font-bold">Trip Complete</h1>
          <p className="text-sm text-ink-muted">How was your journey?</p>
        </div>
      </div>

      <section className="rounded-card bg-primary-soft p-6 text-center">
        <h2 className="text-2xl font-bold">Rate your travel partners</h2>
        <p className="mt-2 text-sm text-ink-muted">Your ratings stay with this completed trip.</p>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        {trip.members
          .filter((member) => !member.isYou)
          .map((member) => (
            <div key={member.userId} className="flex flex-col gap-2 border-b border-line py-4 last:border-b-0">
              <div className="flex items-center gap-3">
                <Avatar name={member.name} src={member.photoDataUrl} className="size-11 text-sm" />
                <p className="font-semibold">{member.name}</p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} stars for ${member.name}`}
                    onClick={() => setStars((current) => ({ ...current, [member.userId]: value }))}
                    className="rounded-full p-1"
                  >
                    <Star
                      className={cn('size-6', (stars[member.userId] ?? 0) >= value ? 'fill-primary text-primary' : 'text-ink-muted')}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
      </section>

      <Button loading={loading} disabled={!trip.canRate} onClick={() => void submit()}>
        {trip.rated ? 'Ratings submitted' : 'Submit ratings'}
      </Button>
      <Button variant="secondary" onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))}>
        Skip for now
      </Button>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
