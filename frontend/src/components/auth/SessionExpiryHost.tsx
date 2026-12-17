import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SessionExpiryModal } from '@/components/auth/SessionExpiryModal';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { sessionExpiry, type SessionExpiryReason } from '@/services/sessionExpiry';
import { tokenStorage } from '@/services/tokenStorage';
import { isJwtExpired } from '@/utils/jwtExpiry';
import { INACTIVITY_TIMEOUT_MS } from '@/services/sessionExpiry';
import { peekReturnPath, rememberReturnPath } from '@/utils/returnPath';

const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll', 'touchstart'];

export function SessionExpiryHost() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, user, logout } = useAuth();
  const [open, setOpen] = useState(sessionExpiry.isExpired());
  const [reason, setReason] = useState<SessionExpiryReason | null>(sessionExpiry.getReason());

  useEffect(() => {
    return sessionExpiry.subscribe(() => {
      setOpen(sessionExpiry.isExpired());
      setReason(sessionExpiry.getReason());
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    rememberReturnPath(`${location.pathname}${location.search}${location.hash}`);
  }, [location.hash, location.pathname, location.search, user]);

  useEffect(() => {
    if (!session || sessionExpiry.isExpired()) return;

    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
    };

    const check = () => {
      if (sessionExpiry.isExpired()) return;
      const token = tokenStorage.get() ?? session.token;
      if (isJwtExpired(token)) {
        sessionExpiry.trigger('expired');
        return;
      }
      if (Date.now() - lastActivity >= INACTIVITY_TIMEOUT_MS) {
        sessionExpiry.trigger('inactivity');
      }
    };

    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, markActive, { passive: true }));
    document.addEventListener('visibilitychange', check);
    const timer = window.setInterval(check, 15_000);
    check();

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, markActive));
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(timer);
    };
  }, [session]);

  const loginAgain = () => {
    const destination = peekReturnPath();
    logout();
    sessionExpiry.reset();
    const next = destination ? `${paths.login}?next=${encodeURIComponent(destination)}` : paths.login;
    navigate(next, { replace: true });
  };

  return <SessionExpiryModal open={open && Boolean(user)} reason={reason} onLoginAgain={loginAgain} />;
}
