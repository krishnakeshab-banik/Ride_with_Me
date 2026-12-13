import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';

interface ProfileHeaderProps {
  title: string;
  subtitle: string;
  backTo?: string;
  action?: ReactNode;
}

export function ProfileHeader({ title, subtitle, backTo, action }: ProfileHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-start gap-3">
      {backTo && <BackButton onClick={() => navigate(backTo)} />}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Profile</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
