import { GraduationCap, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { OptionList } from '@/components/ui/OptionList';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { OTHER_UNIVERSITY_ID, findUniversity, searchUniversities } from '@/constants/universities';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';

export default function UniversityPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [query, setQuery] = useState('');
  const [universityId, setUniversityId] = useState(
    draft.study.universityId && draft.study.universityId !== OTHER_UNIVERSITY_ID ? draft.study.universityId : '',
  );
  const universities = useMemo(() => searchUniversities(query), [query]);
  const selected = findUniversity(universityId);

  const submit = () => {
    if (!selected) return;
    updateDraft({
      study: { ...draft.study, universityId: selected.id },
      community: 'university',
      emailVerified: draft.emailVerified,
    });
    navigate(paths.signupCampusEmail);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupIdentity)}
      progress={{ current: 7, total: ONBOARDING_STEPS }}
      icon={GraduationCap}
      eyebrow="Your campus"
      title="Where do you study?"
      description="Pick your college if you want campus matching later. You can skip this and stay on Normal mode."
      onSubmit={submit}
      footer={
        <>
          <Button type="submit" withArrow disabled={!selected}>
            {selected ? `Continue with ${selected.shortName}` : 'Continue'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              updateDraft({
                study: { ...draft.study, universityId: '' },
                community: 'general',
              });
              navigate(paths.signupPreferences);
            }}
          >
            Skip for now
          </Button>
          <Button
            variant="text"
            onClick={() => {
              updateDraft({
                study: { ...draft.study, universityId: OTHER_UNIVERSITY_ID },
                community: 'general',
              });
              navigate(paths.signupPreferences);
            }}
          >
            My university isn’t listed
          </Button>
        </>
      }
    >
      <TextField
        label="Search recognised universities"
        hideLabel
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={Search}
        placeholder="Search recognised universities"
        autoComplete="off"
      />
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
          {query.trim() ? 'Matching universities' : 'Popular universities'}
        </p>
        {universities.length > 0 ? (
          <OptionList
            label="University"
            value={universityId || null}
            onChange={setUniversityId}
            options={universities.map((university) => ({
              value: university.id,
              label: university.shortName,
              description: university.city,
              leading: (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-xs font-semibold text-primary">
                  {university.mark}
                </span>
              ),
            }))}
          />
        ) : (
          <p className="text-sm text-ink-muted">No recognised university matches that search.</p>
        )}
      </div>
    </StepScreen>
  );
}
