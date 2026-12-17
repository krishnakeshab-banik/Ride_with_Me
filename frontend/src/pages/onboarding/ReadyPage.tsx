import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasskeyOffer } from '@/components/auth/PasskeyOffer';
import { StepScreen } from '@/components/layout/StepScreen';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { InfoBox } from '@/components/ui/InfoBox';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';

export default function ReadyPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [offerPasskey, setOfferPasskey] = useState(false);
  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Student';
  const subtitle =
    user?.community === 'university' ? (user.universityName ?? 'Student') : 'Normal mode';

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!user?.onboardingComplete || !authService.passkeysSupported()) return;
      if (await authService.hasRegisteredPasskey()) return;
      if (active) setOfferPasskey(true);
    })();
    return () => {
      active = false;
    };
  }, [user?.onboardingComplete]);

  return (
    <StepScreen
      onBack={() => navigate(paths.app)}
      headerLabel="You’re in"
      icon={Check}
      eyebrow="Profile complete"
      title="You’re ready to ride together!"
      description="Find a travel partner, form a group and share the cost of your next cab."
      footer={
        <Button withArrow onClick={() => navigate(paths.app)}>
          Continue to Home
        </Button>
      }
    >
      <div className="pop-in flex items-center gap-4 rounded-card border border-line bg-surface p-4">
        <Avatar name={name} src={user?.photoDataUrl} />
        <div className="flex flex-col gap-2">
          <p className="text-lg font-semibold">{name}</p>
          <p className="text-sm text-ink-muted">{subtitle}</p>
          {user && <CommunityBadge kind={user.community} />}
        </div>
      </div>
      <InfoBox
        variant="success"
        icon={Check}
        title={user?.community === 'university' ? 'Campus email verified' : 'General Community'}
      >
        {user?.community === 'university'
          ? 'You’re eligible for campus matching and compatible groups.'
          : 'Your email is confirmed. You are part of the wider Ride With Me community.'}
      </InfoBox>
      {offerPasskey ? <PasskeyOffer onDone={() => setOfferPasskey(false)} /> : null}
    </StepScreen>
  );
}
