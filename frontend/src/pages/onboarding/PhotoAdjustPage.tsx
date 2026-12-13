import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';

const SIZE = 320;

export default function PhotoAdjustPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom((current) => Math.min(2.5, Math.max(1, current + (event.deltaY > 0 ? -0.08 : 0.08))));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  const draw = () => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, SIZE, SIZE);
    context.fillStyle = '#f3f1ed';
    context.fillRect(0, 0, SIZE, SIZE);
    const scale = Math.max(SIZE / image.width, SIZE / image.height) * zoom;
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(image, (SIZE - width) / 2 + offset.x, (SIZE - height) / 2 + offset.y, width, height);
  };

  useEffect(() => {
    if (!draft.photoDataUrl) return;
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      draw();
    };
    image.src = draft.photoDataUrl;
  }, [draft.photoDataUrl]);

  useEffect(draw, [zoom, offset]);

  if (!draft.photoDataUrl) return <Navigate to={paths.signupPhoto} replace />;

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const output = document.createElement('canvas');
    output.width = SIZE;
    output.height = SIZE;
    const context = output.getContext('2d');
    if (!context) return;
    context.beginPath();
    context.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
    context.closePath();
    context.clip();
    context.drawImage(canvas, 0, 0);
    updateDraft({ photoDataUrl: output.toDataURL('image/jpeg', 0.9) });
    navigate(paths.signupPhoto);
  };

  const clampZoom = (value: number) => Math.min(2.5, Math.max(1, value));

  return (
    <StepScreen
      onBack={() => navigate(paths.signupPhoto)}
      progress={{ current: 4, total: ONBOARDING_STEPS }}
      eyebrow="Optional · your profile"
      title="Adjust your photo"
      description="Pinch to zoom and drag to centre your face in the circle."
      footer={
        <>
          <Button withArrow onClick={save}>
            Use this photo
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.signupPhoto)}>
            Cancel
          </Button>
        </>
      }
    >
      <div className="rounded-card bg-field p-4 sm:p-6">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="mx-auto aspect-square w-full max-w-72 cursor-grab touch-none rounded-full border-4 border-white shadow-sm active:cursor-grabbing"
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            setOffset({
              x: drag.current.ox + event.clientX - drag.current.x,
              y: drag.current.oy + event.clientY - drag.current.y,
            });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onTouchStart={(event) => {
            const first = event.touches[0];
            const second = event.touches[1];
            if (!first || !second) return;
            pinch.current = {
              distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
              zoom,
            };
          }}
          onTouchMove={(event) => {
            const first = event.touches[0];
            const second = event.touches[1];
            if (!pinch.current || !first || !second) return;
            const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
            setZoom(clampZoom(pinch.current.zoom * (distance / pinch.current.distance)));
          }}
          onTouchEnd={() => {
            pinch.current = null;
          }}
        />
      </div>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Zoom
        <input
          type="range"
          min={1}
          max={2.5}
          step={0.05}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="accent-primary"
        />
      </label>
      <div className="rounded-card bg-primary-soft p-4">
        <p className="font-semibold">Photo crop</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          Only the area inside the circle will appear on your profile.
        </p>
      </div>
    </StepScreen>
  );
}
