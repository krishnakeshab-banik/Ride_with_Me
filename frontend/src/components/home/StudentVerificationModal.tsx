import { GraduationCap, Mail } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { OtpInput } from '@/components/ui/OtpInput';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { OTP_LENGTH } from '@/constants/onboarding';
import { findUniversity, UNIVERSITIES, universityOptions } from '@/constants/universities';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { matchingService } from '@/services/matchingService';
import type { AuthSession } from '@/types/onboarding';

export function StudentVerificationModal({
  currentUniversityName,
  onVerified,
  onClose,
}: {
  currentUniversityName?: string | null;
  onVerified: (session: AuthSession) => void;
  onClose: () => void;
}) {
  const listed = UNIVERSITIES.find((item) => item.shortName === currentUniversityName);
  const [universityId, setUniversityId] = useState(listed?.id ?? '');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const selected = findUniversity(universityId);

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
      await matchingService.syncProfile(session.user).catch(() => undefined);
      onVerified(session);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[72] flex items-end justify-center bg-ink/45 p-3 sm:items-center sm:p-4">
      <div className="pop-in flex max-h-[min(88dvh,34rem)] w-full max-w-[23.75rem] flex-col overflow-hidden rounded-[1.15rem] border border-line bg-surface p-4 shadow-lg">
        <IconTile icon={GraduationCap} size="sm" />
        <h2 className="mt-2.5 text-lg font-semibold text-ink">Verify your student email</h2>
        <p className="mt-1.5 text-sm leading-6 text-ink-muted">
          Student mode uses a campus email. Each college email can belong to only one account.
        </p>
        <div className="mt-3 flex flex-col gap-2.5">
          <SelectField
            label="University"
            className="!h-11"
            options={universityOptions().filter((option) => option.value !== 'other')}
            value={universityId}
            onChange={setUniversityId}
            placeholder="Choose a university"
          />
          <TextField
            label="College email"
            type="email"
            className="!h-11"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            leadingIcon={Mail}
            placeholder={selected ? `name@${selected.emailDomains[0]}` : 'name@campus.edu'}
          />
          {sent ? <OtpInput label="Verification code" value={code} onChange={setCode} /> : null}
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : (
            <p className="text-xs leading-5 text-ink-muted">
              After the code is confirmed, Student mode and campus matching turn on.
            </p>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {!sent ? (
            <Button className="h-10 text-sm" loading={loading} disabled={!universityId || !email.trim()} onClick={() => void sendCode()}>
              Send verification code
            </Button>
          ) : (
            <Button className="h-10 text-sm" loading={loading} onClick={() => void verify()}>
              Verify and switch to Student
            </Button>
          )}
          <Button className="h-10 text-sm" variant="secondary" onClick={onClose}>
            Stay on Normal
          </Button>
        </div>
      </div>
    </div>
  );
}
