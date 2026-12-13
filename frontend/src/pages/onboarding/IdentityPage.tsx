import { Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { OptionList } from '@/components/ui/OptionList';
import { GENDER_OPTIONS, ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { Gender } from '@/types/onboarding';

export default function IdentityPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [gender, setGender] = useState<Gender | null>(draft.gender);
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!gender) {
      setError('Choose how you identify, or select Prefer not to say.');
      return;
    }
    updateDraft({ gender });
    navigate(paths.signupUniversity);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupBirthday)}
      progress={{ current: 6, total: ONBOARDING_STEPS }}
      icon={Users}
      eyebrow="Your profile"
      title="How do you identify?"
      description="This is separate from travel matching. You can update it later."
      onSubmit={submit}
      footer={
        <Button type="submit" withArrow>
          Continue
        </Button>
      }
    >
      <OptionList label="Gender" options={GENDER_OPTIONS} value={gender} onChange={setGender} />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </StepScreen>
  );
}
