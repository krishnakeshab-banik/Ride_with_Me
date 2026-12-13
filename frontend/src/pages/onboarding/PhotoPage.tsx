import { Camera, ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { ActionRow } from '@/components/ui/ActionRow';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';

const readFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export default function PhotoPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const displayName = `${draft.firstName} ${draft.lastName}`.trim() || 'You';

  const onFile = async (file?: File) => {
    if (!file) return;
    const dataUrl = await readFile(file);
    updateDraft({ photoDataUrl: dataUrl });
    navigate(paths.signupPhotoAdjust);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupName)}
      progress={{ current: 4, total: ONBOARDING_STEPS }}
      eyebrow="Optional · your profile"
      title="Let’s put a face to your name."
      description="A clear photo makes it easier to find one another at pickup."
      footer={
        <>
          <Button withArrow onClick={() => navigate(paths.signupBirthday)}>
            Continue
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.signupBirthday)}>
            Skip for now
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-card border border-line bg-surface p-4">
        <Avatar name={displayName} src={draft.photoDataUrl} className="size-20" />
        <div>
          <p className="font-semibold">Profile photo</p>
          <button
            type="button"
            className="mt-1 block text-sm font-semibold text-primary"
            onClick={() => galleryInput.current?.click()}
          >
            {draft.photoDataUrl ? 'Change photo' : 'Choose photo'}
          </button>
          {draft.photoDataUrl && (
            <button
              type="button"
              className="mt-1 block text-sm font-semibold text-ink-muted"
              onClick={() => updateDraft({ photoDataUrl: null })}
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <ActionRow
        icon={Camera}
        title="Take a photo"
        description="Use your camera"
        onClick={() => cameraInput.current?.click()}
      />
      <ActionRow
        icon={ImagePlus}
        title="Choose from gallery"
        description="Pick a saved photo"
        onClick={() => galleryInput.current?.click()}
      />

      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(event) => void onFile(event.target.files?.[0])}
      />
      <input
        ref={galleryInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void onFile(event.target.files?.[0])}
      />
    </StepScreen>
  );
}
