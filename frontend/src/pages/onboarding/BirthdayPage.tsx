import { Calendar, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { SelectField } from '@/components/ui/SelectField';
import { MONTH_OPTIONS, ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { Option } from '@/types/common';
import { daysInMonth, getAge, isAdult, parseBirthDate } from '@/utils/age';

const years: Option[] = Array.from({ length: 80 }, (_, index) => {
  const year = String(new Date().getFullYear() - 16 - index);
  return { value: year, label: year };
});

export default function BirthdayPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [birthDate, setBirthDate] = useState(draft.birthDate);
  const [error, setError] = useState<string>();

  const dayOptions = useMemo(() => {
    const month = Number(birthDate.month) || 1;
    const year = Number(birthDate.year) || 2000;
    return Array.from({ length: daysInMonth(month, year) }, (_, index) => {
      const day = String(index + 1);
      return { value: day, label: day };
    });
  }, [birthDate.month, birthDate.year]);

  const adult = isAdult(birthDate);
  const age = getAge(birthDate);

  const submit = () => {
    if (!parseBirthDate(birthDate)) {
      setError('Enter a valid date of birth.');
      return;
    }
    if (!adult) {
      setError('You must be 18 or older to use Ride With Me.');
      return;
    }
    updateDraft({ birthDate });
    navigate(paths.signupIdentity);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupPhoto)}
      progress={{ current: 5, total: ONBOARDING_STEPS }}
      icon={Calendar}
      eyebrow="Age & eligibility"
      title="When’s your birthday?"
      description="Your birth date is only used to check you’re aged 18 and over. You can hide your birth date from your profile."
      onSubmit={submit}
      footer={
        <Button type="submit" withArrow>
          Continue
        </Button>
      }
    >
      <div className="grid grid-cols-[5rem_minmax(7.25rem,1fr)_6.25rem] gap-2 sm:grid-cols-3 sm:gap-3">
        <SelectField
          compact
          label="Day"
          value={birthDate.day}
          onChange={(day) => setBirthDate((current) => ({ ...current, day }))}
          options={dayOptions}
          placeholder="Day"
        />
        <SelectField
          compact
          label="Month"
          value={birthDate.month}
          onChange={(month) => setBirthDate((current) => ({ ...current, month }))}
          options={MONTH_OPTIONS}
          placeholder="Month"
        />
        <SelectField
          compact
          label="Year"
          value={birthDate.year}
          onChange={(year) => setBirthDate((current) => ({ ...current, year }))}
          options={years}
          placeholder="Year"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {adult && age !== null && (
        <InfoBox variant="success" icon={Check} title="Age requirement met">
          You can hide your birth date from other students.
        </InfoBox>
      )}
    </StepScreen>
  );
}
