import { Mail, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/email';

export default function CommunityPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const fullName = `${draft.firstName} ${draft.lastName}`.trim();
  const [email, setEmail] = useState(draft.generalEmail);
  const [fieldError, setFieldError] = useState<string>();
  const { run, loading, error } = useAsyncAction(authService.requestEmailOtp);

  const submit = async () => {
    if (!isValidEmail(email)) {
      setFieldError('Enter a valid personal email address.');
      return;
    }
    setFieldError(undefined);
    const result = await run(email, 'general');
    if (!result.ok) return;
    updateDraft({ generalEmail: email.trim(), community: 'general' });
    navigate(paths.signupEmailOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupUniversity)}
      progress={{ current: 9, total: ONBOARDING_STEPS }}
      icon={Users}
      eyebrow="General community"
      title="Join the wider Ride With Me community."
      description="Your university isn’t listed, so you can still discover people travelling your way."
      onSubmit={() => void submit()}
      footer={
        <Button type="submit" withArrow loading={loading}>
          Send verification code
        </Button>
      }
    >
      <TextField label="Full name" value={fullName} readOnly />
      <TextField
        label="Personal email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        leadingIcon={Mail}
        error={fieldError ?? error?.message}
        autoComplete="email"
      />
      <InfoBox icon={Users} title="General Community profile">
        This email confirms who you are, but it does not unlock campus-only matching. You can add a university later in
        Settings.
      </InfoBox>
    </StepScreen>
  );
}
