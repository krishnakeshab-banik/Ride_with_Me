import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { SelectField } from '@/components/ui/SelectField';
import { ACADEMIC_YEAR_OPTIONS, DEGREE_OPTIONS, ONBOARDING_STEPS, PROGRAMME_OPTIONS } from '@/constants/onboarding';
import { OTHER_UNIVERSITY_ID, findUniversity } from '@/constants/universities';
import { emptyDraft } from '@/context/onboardingDraft';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { AcademicYear, DegreeId, StudyDetails } from '@/types/onboarding';

const graduationYears = Array.from({ length: 8 }, (_, index) => {
  const year = String(new Date().getFullYear() + index);
  return { value: year, label: year };
});

export default function StudyPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [study, setStudy] = useState<StudyDetails>({ ...emptyDraft().study, ...draft.study });
  const [error, setError] = useState<string>();
  const university = findUniversity(study.universityId);

  if (!university || study.universityId === OTHER_UNIVERSITY_ID) {
    return <Navigate to={paths.signupUniversity} replace />;
  }

  const submit = () => {
    if (!study.degreeId || !study.programmeId || !study.graduationYear) {
      setError('Add your degree, department and graduation year.');
      return;
    }
    updateDraft({ study, community: 'university', emailVerified: false });
    navigate(paths.signupCampusEmail);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupUniversity)}
      progress={{ current: 8, total: ONBOARDING_STEPS }}
      icon={GraduationCap}
      eyebrow={university.shortName}
      title="Tell us what you study."
      description="Choose your programme and branch so students recognise your campus profile."
      onSubmit={submit}
      footer={
        <Button type="submit" withArrow>
          Continue
        </Button>
      }
    >
      <ChipGroup
        label="Degree / programme"
        options={DEGREE_OPTIONS}
        selected={study.degreeId ? [study.degreeId] : []}
        onToggle={(degreeId: DegreeId) => setStudy((current) => ({ ...current, degreeId }))}
      />
      <SelectField
        label="Department / branch"
        value={study.programmeId}
        onChange={(programmeId) => setStudy((current) => ({ ...current, programmeId }))}
        options={PROGRAMME_OPTIONS}
        placeholder="Select your department"
        leadingIcon={GraduationCap}
      />
      <ChipGroup
        label="Academic year"
        options={ACADEMIC_YEAR_OPTIONS}
        selected={[study.academicYear]}
        onToggle={(academicYear: AcademicYear) => setStudy((current) => ({ ...current, academicYear }))}
      />
      <SelectField
        label="Graduation year"
        value={study.graduationYear}
        onChange={(graduationYear) => setStudy((current) => ({ ...current, graduationYear }))}
        options={graduationYears}
        placeholder="Select year"
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </StepScreen>
  );
}
