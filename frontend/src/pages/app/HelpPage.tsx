import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { paths } from '@/routes/paths';

const topics = [
  {
    title: 'Finding a travel partner',
    body: 'Create a travel request, then invite a compatible student. A group forms after the invitation is accepted.',
  },
  {
    title: 'Cab fares and booking',
    body: 'Fare comparison shows labelled estimates. Booking and payment stay in Uber, Ola or Rapido.',
  },
  {
    title: 'Fare splitting',
    body: 'Enter the fare charged by the provider app. Ride With Me splits that amount and does not collect the payment.',
  },
  {
    title: 'Phone privacy',
    body: 'Your number stays private until you accept a contact request from a group member.',
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader title="Help and support" subtitle="Answers for account, matching and trip questions." backTo={paths.appProfile} />
      <div className="grid gap-4">
        {topics.map((topic) => (
          <section key={topic.title} className="rounded-card bg-surface p-5 shadow-sm">
            <h2 className="font-bold">{topic.title}</h2>
            <p className="mt-2 text-sm text-ink-muted">{topic.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
