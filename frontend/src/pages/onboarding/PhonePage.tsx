import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { PhoneField } from '@/components/ui/PhoneField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidIndianMobile } from '@/utils/phone';

export default function PhonePage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [phone, setPhone] = useState(draft.phone);
  const [fieldError, setFieldError] = useState<string>();
  const { run, loading, error } = useAsyncAction(authService.requestPhoneOtp);

  const submit = async () => {
    if (!isValidIndianMobile(phone)) {
      setFieldError('Enter a valid 10-digit mobile number.');
      return;
    }
    setFieldError(undefined);
    const result = await run(phone, 'signup');
    if (!result.ok) return;
    updateDraft({ phone });
    navigate(paths.signupOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.splash)}
      progress={{ current: 1, total: ONBOARDING_STEPS }}
      icon={Shield}
      eyebrow="Let’s get you in"
      title="What’s your phone number?"
      description="We’ll send you a six-digit code to confirm this number."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="submit" withArrow loading={loading}>
            Continue
          </Button>
          <p className="text-center text-sm text-ink-muted">
            Already using Ride With Me?{' '}
            <Link to={paths.login} className="font-semibold text-primary">
              Log in
            </Link>
          </p>
        </>
      }
    >
      <PhoneField label="Mobile number" value={phone} onChange={setPhone} error={fieldError ?? error?.message} />
      <InfoBox icon={Shield} title="Your number stays private">
        Other members can’t see it unless you share it in chat.
      </InfoBox>
    </StepScreen>
  );
}
