import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { ACADEMIC_YEAR_OPTIONS, PROGRAMME_OPTIONS } from '@/constants/onboarding';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { matchingService } from '@/services/matchingService';
import { profileService } from '@/services/profileService';
import type { AcademicYear } from '@/types/onboarding';
import { programmeIdFrom } from '@/utils/profileFormat';

const readFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export default function EditProfilePage() {
  const navigate = useNavigate();
  const { user, setSession } = useAuth();
  const photoInput = useRef<HTMLInputElement>(null);
  const settings = user ? profileService.getSettings(user.id) : null;
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [photoDataUrl, setPhotoDataUrl] = useState(user?.photoDataUrl ?? null);
  const [programmeId, setProgrammeId] = useState(programmeIdFrom(user?.programmeLabel ?? null));
  const [academicYear, setAcademicYear] = useState<AcademicYear>(user?.academicYear ?? 'year-1');
  const [about, setAbout] = useState(settings?.about ?? '');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const name = `${firstName} ${lastName}`.trim() || 'You';

  const save = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      const session = await authService.updateProfile({
        firstName,
        lastName,
        photoDataUrl,
        programmeLabel: programmeId || null,
        academicYear: user.community === 'university' ? academicYear : null,
      });
      profileService.saveSettings(session.user.id, { ...profileService.getSettings(session.user.id), about: about.trim() });
      setSession(session);
      await matchingService.syncProfile(session.user).catch(() => undefined);
      navigate(paths.appProfile);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Edit Profile"
        subtitle="Update your student travel identity."
        backTo={paths.appProfile}
      />

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar name={name} src={photoDataUrl} className="size-20 text-xl" />
          <button
            type="button"
            className="text-sm font-semibold text-primary"
            onClick={() => photoInput.current?.click()}
          >
            Change Photo
          </button>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 1_500_000) {
                setError('Choose a photo smaller than 1.5 MB.');
                return;
              }
              void readFile(file).then(setPhotoDataUrl);
            }}
          />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <TextField label="First name" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
          <TextField label="Last name" value={lastName} onChange={(event) => setLastName(event.target.value)} />
        </div>
        {user.community === 'university' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField label="Department" options={PROGRAMME_OPTIONS} value={programmeId} onChange={setProgrammeId} />
            <SelectField
              label="Academic year"
              options={ACADEMIC_YEAR_OPTIONS}
              value={academicYear}
              onChange={(value) => setAcademicYear(value as AcademicYear)}
            />
          </div>
        )}
        <label className="mt-4 flex flex-col gap-2 text-sm font-medium">
          About you
          <textarea
            value={about}
            onChange={(event) => setAbout(event.target.value)}
            rows={4}
            maxLength={240}
            className="rounded-control border border-transparent bg-field px-4 py-3 text-base text-ink outline-none focus:border-primary"
            placeholder="Usually travelling to the airport on weekends."
          />
        </label>
      </section>

      {user.community === 'university' && (
        <InfoBox variant="success" title="University Verified">
          Changing university or campus email requires verification again. Open Settings & Privacy to update campus
          verification.
        </InfoBox>
      )}

      <Button loading={loading} onClick={() => void save()}>
        Save profile
      </Button>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
