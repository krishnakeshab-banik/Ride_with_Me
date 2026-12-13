import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { PhoneField } from '@/components/ui/PhoneField';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidIndianMobile } from '@/utils/phone';

export default function LoginPage() {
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
    const result = await run(phone, 'login');
    if (!result.ok) return;
    updateDraft({ phone });
    navigate(paths.loginOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.splash)}
      headerLabel="Welcome back"
      icon={Shield}
      eyebrow="The welcome back"
      title="Log in to Ride With Me"
      description="Use the mobile number associated with your account."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="submit" withArrow loading={loading}>
            Send login code
          </Button>
          <p className="text-center text-xs leading-relaxed text-ink-muted">
            By continuing you agree to the Terms and Privacy Policy.{' '}
            <Link to={paths.signupPhone} className="font-semibold text-primary">
              Create an account
            </Link>
          </p>
        </>
      }
    >
      <PhoneField label="Mobile number" value={phone} onChange={setPhone} error={fieldError ?? error?.message} />
      <InfoBox icon={Shield} title="Same number, same profile">
        If you already used a different number, update it later in Settings.
      </InfoBox>
    </StepScreen>
  );
}
