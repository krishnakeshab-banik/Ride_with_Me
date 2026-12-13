import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { paths } from '@/routes/paths';

export default function TermsPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Terms and privacy policy"
        subtitle="How Ride With Me uses your account and ride details."
        backTo={paths.appProfileSettings}
      />
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <h2 className="font-bold">Account</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Until account APIs are connected, this website keeps the signed-in profile in this browser. A phone number is
          shown to another student only after you accept a contact request.
        </p>
      </section>
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <h2 className="font-bold">Rides and payments</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Ride With Me matches students and records trip coordination. Cab booking stays in the provider app. Fare
          estimates are labelled until live provider fare sources are connected. Payment stays in the traveller’s UPI app.
        </p>
      </section>
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <h2 className="font-bold">Full policy</h2>
        <p className="mt-2 text-sm text-ink-muted">
          The published terms and privacy policy will replace this summary when the account service is provided.
        </p>
      </section>
    </div>
  );
}
