import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

export default function LaterPhasePage({ title, body }: { title: string; body: string }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <section className="rise-in rounded-card bg-surface p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Coming next</p>
      <h1 className="mt-2 text-3xl font-bold">{title}</h1>
      <p className="mt-3 max-w-xl text-ink-muted">{body}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button fullWidth={false} className="px-5" onClick={() => navigate(paths.app)}>
          Back to Home
        </Button>
        {title === 'Profile' && (
          <Button
            variant="secondary"
            fullWidth={false}
            className="px-5"
            onClick={() => {
              logout();
              navigate(paths.splash);
            }}
          >
            Log out
          </Button>
        )}
      </div>
    </section>
  );
}
