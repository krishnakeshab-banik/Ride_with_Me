import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { OtpInput } from '@/components/ui/OtpInput';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { OTP_LENGTH } from '@/constants/onboarding';
import { findUniversity, UNIVERSITIES, universityOptions } from '@/constants/universities';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { matchingService } from '@/services/matchingService';

export default function UniversityVerificationPage() {
  const navigate = useNavigate();
  const { user, setSession } = useAuth();
  const currentUniversity = UNIVERSITIES.find((item) => item.shortName === user?.universityName);
  const [universityId, setUniversityId] = useState(currentUniversity?.id ?? '');
  const [email, setEmail] = useState(user?.community === 'university' ? user.email : '');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const sendCode = async () => {
    setLoading(true);
    setError(undefined);
    try {
      await authService.requestEmailOtp(email, 'university', universityId);
      setSent(true);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    if (code.length !== OTP_LENGTH) {
      setError('Enter the six-digit code.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      await authService.verifyEmailOtp(email, code);
      const session = await authService.updateUniversityVerification(universityId, email);
      setSession(session);
      await matchingService.syncProfile(session.user).catch(() => undefined);
      navigate(paths.appProfile);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const selected = findUniversity(universityId);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="University verification"
        subtitle="A campus email keeps the University Verified badge on your profile."
        backTo={paths.appProfileSettings}
      />
      <InfoBox variant={user.community === 'university' && user.emailVerified ? 'success' : 'info'} title={user.community === 'university' ? 'University Verified' : 'Not verified yet'}>
        {user.community === 'university'
          ? `${user.universityName ?? 'Your campus'} is verified with ${user.email}. Changing university or campus email requires verification again.`
          : 'Verify a campus email to show a university badge to travel partners.'}
      </InfoBox>
      <section className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-sm">
        <SelectField
          label="University"
          options={universityOptions().filter((option) => option.value !== 'other')}
          value={universityId}
          onChange={setUniversityId}
          placeholder="Choose a university"
        />
        <TextField
          label="Campus email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={selected ? `name@${selected.emailDomains[0]}` : 'name@campus.edu'}
        />
        {!sent ? (
          <Button loading={loading} onClick={() => void sendCode()}>
            Send verification code
          </Button>
        ) : (
          <>
            <OtpInput label="Verification code" value={code} onChange={setCode} />
            <Button loading={loading} onClick={() => void verify()}>
              Verify campus email
            </Button>
          </>
        )}
      </section>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
