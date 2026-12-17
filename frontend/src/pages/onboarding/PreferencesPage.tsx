import { Check, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { InfoBox } from '@/components/ui/InfoBox';
import {
  LUGGAGE_OPTIONS,
  MATCH_OPTIONS,
  ONBOARDING_STEPS,
  PICKUP_RADIUS_OPTIONS,
  TRANSPORT_OPTIONS,
  TRAVEL_WINDOW_OPTIONS,
} from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { TravelPreferences } from '@/types/onboarding';

export default function PreferencesPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();

  const setPreference = <K extends keyof TravelPreferences>(key: K, value: TravelPreferences[K]) => {
    updateDraft({ preferences: { ...draft.preferences, [key]: value } });
  };

  const toggle = <K extends keyof TravelPreferences>(key: K, value: NonNullable<TravelPreferences[K]>) => {
    setPreference(key, draft.preferences[key] === value ? null : value);
  };

  return (
    <StepScreen
      onBack={() =>
        navigate(
          draft.community === 'university' && draft.universityEmail
            ? paths.signupEmailOtp
            : draft.study.universityId
              ? paths.signupCampusEmail
              : paths.signupUniversity,
        )
      }
      progress={{ current: 10, total: ONBOARDING_STEPS }}
      icon={SlidersHorizontal}
      eyebrow="Optional · your journeys"
      title="Let’s personalise your journey."
      description="Set your defaults now, then tell us where you usually travel."
      footer={
        <>
          <Button withArrow onClick={() => navigate(paths.signupLocation)}>
            Continue
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.signupLocation)}>
            Skip for now
          </Button>
        </>
      }
    >
      {draft.emailVerified && (
        <InfoBox
          compact
          variant="success"
          icon={Check}
          title={draft.community === 'university' ? 'Campus email verified' : 'Email verified'}
        />
      )}
      <ChipGroup
        label="Preferred transport"
        options={TRANSPORT_OPTIONS}
        selected={draft.preferences.transport ? [draft.preferences.transport] : []}
        onToggle={(value) => toggle('transport', value)}
      />
      <ChipGroup
        label="Maximum pickup distance"
        options={PICKUP_RADIUS_OPTIONS}
        selected={draft.preferences.pickupRadius ? [draft.preferences.pickupRadius] : []}
        onToggle={(value) => toggle('pickupRadius', value)}
      />
      <ChipGroup
        label="Preferred travel times"
        options={TRAVEL_WINDOW_OPTIONS}
        selected={draft.preferences.travelWindow ? [draft.preferences.travelWindow] : []}
        onToggle={(value) => toggle('travelWindow', value)}
      />
      <ChipGroup
        label="Luggage preferences"
        options={LUGGAGE_OPTIONS}
        selected={draft.preferences.luggage ? [draft.preferences.luggage] : []}
        onToggle={(value) => toggle('luggage', value)}
      />
      <ChipGroup
        label="Match with"
        options={MATCH_OPTIONS}
        selected={draft.preferences.matchPreference ? [draft.preferences.matchPreference] : []}
        onToggle={(value) => toggle('matchPreference', value)}
      />
    </StepScreen>
  );
}
