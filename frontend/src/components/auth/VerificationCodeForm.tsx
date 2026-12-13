import { MessageCircle } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { OtpInput } from '@/components/ui/OtpInput';
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '@/constants/onboarding';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import { env } from '@/config/env';

interface VerificationCodeFormProps {
  eyebrow: string;
  title: string;
  description: ReactNode;
  changeLabel: string;
  onChangeTarget: () => void;
  onBack: () => void;
  onResend: () => Promise<void>;
  onVerify: (code: string) => Promise<void>;
  onClearError?: () => void;
  submitLabel: string;
  errorSubmitLabel?: string;
  errorTitle: string;
  errorMessage: string | null;
  hintTitle: string;
  hintBody: string;
  progress?: { current: number; total: number };
  headerLabel?: string;
}

export function VerificationCodeForm({
  eyebrow,
  title,
  description,
  changeLabel,
  onChangeTarget,
  onBack,
  onResend,
  onVerify,
  onClearError,
  submitLabel,
  errorSubmitLabel = 'Try another code',
  errorTitle,
  errorMessage,
  hintTitle,
  hintBody,
  progress,
  headerLabel,
}: VerificationCodeFormProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { secondsLeft, isDone, restart } = useCountdown(OTP_RESEND_SECONDS);
  const hasError = Boolean(errorMessage);

  const submit = async () => {
    if (hasError) {
      setCode('');
      onClearError?.();
      return;
    }
    if (code.length !== OTP_LENGTH || loading) return;
    setLoading(true);
    try {
      await onVerify(code);
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!isDone || resending) return;
    setResending(true);
    try {
      await onResend();
      setCode('');
      onClearError?.();
      restart();
    } finally {
      setResending(false);
    }
  };

  return (
    <StepScreen
      onBack={onBack}
      progress={progress}
      headerLabel={headerLabel}
      icon={MessageCircle}
      eyebrow={eyebrow}
      title={title}
      description={description}
      onSubmit={() => void submit()}
      footer={
        <Button
          type="submit"
          withArrow
          loading={loading}
          disabled={!hasError && code.length !== OTP_LENGTH}
        >
          {hasError ? errorSubmitLabel : submitLabel}
        </Button>
      }
    >
      <OtpInput
        value={code}
        onChange={(next) => {
          setCode(next);
          if (hasError) onClearError?.();
        }}
        hasError={hasError}
        label="Verification code"
      />

      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onChangeTarget} className="font-semibold text-primary">
          {changeLabel}
        </button>
        {isDone ? (
          <button type="button" onClick={() => void resend()} className="font-semibold text-primary" disabled={resending}>
            Resend code
          </button>
        ) : (
          <span className="tabular-nums text-ink-muted">Resend in {formatCountdown(secondsLeft)}</span>
        )}
      </div>

      {hasError ? (
        <InfoBox variant="error" title={errorTitle}>
          {errorMessage}
        </InfoBox>
      ) : (
        <InfoBox icon={MessageCircle} title={hintTitle}>
          {hintBody}
        </InfoBox>
      )}

      {env.useMockApi && (
        <p className="text-xs leading-relaxed text-ink-muted">
          Preview mode: any 6-digit code works except 000000, which shows the error state.
        </p>
      )}
    </StepScreen>
  );
}
