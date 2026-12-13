import { UserRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';

export default function NamePage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [firstName, setFirstName] = useState(draft.firstName);
  const [lastName, setLastName] = useState(draft.lastName);
  const [errors, setErrors] = useState<{ firstName?: string; lastName?: string }>({});

  const submit = () => {
    const next = {
      firstName: firstName.trim() ? undefined : 'Enter your first name.',
      lastName: lastName.trim() ? undefined : 'Enter your last name.',
    };
    setErrors(next);
    if (next.firstName || next.lastName) return;
    updateDraft({ firstName: firstName.trim(), lastName: lastName.trim() });
    navigate(paths.signupPhoto);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupOtp)}
      progress={{ current: 3, total: ONBOARDING_STEPS }}
      icon={UserRound}
      eyebrow="Your profile"
      title="What should we call you?"
      description="Use the name you’d like your travel partners to see."
      onSubmit={submit}
      footer={
        <Button type="submit" withArrow>
          Continue
        </Button>
      }
    >
      <TextField
        label="First name"
        value={firstName}
        onChange={(event) => setFirstName(event.target.value)}
        autoComplete="given-name"
        placeholder="Aarav"
        error={errors.firstName}
      />
      <TextField
        label="Last name"
        value={lastName}
        onChange={(event) => setLastName(event.target.value)}
        autoComplete="family-name"
        placeholder="Mehta"
        error={errors.lastName}
      />
    </StepScreen>
  );
}
