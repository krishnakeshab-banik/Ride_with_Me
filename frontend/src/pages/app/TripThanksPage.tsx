import { Star } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';

export default function TripThanksPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <section className="rounded-card bg-primary-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
          <Star className="size-6" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-bold">Thanks for the feedback</h1>
        <p className="mt-2 text-sm text-ink-muted">Your ratings were saved for this completed trip.</p>
      </section>
      <Button onClick={() => navigate(groupId ? paths.appTrip.replace(':groupId', groupId) : paths.appTrips)}>
        Back to trip details
      </Button>
    </div>
  );
}
