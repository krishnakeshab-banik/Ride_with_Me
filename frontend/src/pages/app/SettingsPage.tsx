import { Ban, Bell, CircleHelp, FileText, Fingerprint, Lock, MapPin, Palette, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ActionRow } from '@/components/ui/ActionRow';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { profileService } from '@/services/profileService';
import { APP_THEMES } from '@/types/theme';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [passkeyStatus, setPasskeyStatus] = useState<string>();
  if (!user) return null;
  const settings = profileService.getSettings(user.id);
  const themeName = APP_THEMES.find((item) => item.id === theme)?.name ?? 'White and orange';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Settings & Privacy"
        subtitle="Control your account and what the website can use."
        backTo={paths.appProfile}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Appearance</h2>
        <ActionRow
          icon={Palette}
          title="Theme"
          description={themeName}
          onClick={() => navigate(paths.appProfileAppearance)}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Account</h2>
        <ActionRow
          icon={UserRound}
          title="Personal information"
          description="Phone, email and academic details"
          onClick={() => navigate(paths.appProfilePersonal)}
        />
        <ActionRow
          icon={Fingerprint}
          title="Passkey sign-in"
          description={passkeyStatus ?? 'Use fingerprint, Face ID, Windows Hello or a device PIN next time'}
          onClick={() => {
            void authService
              .registerPasskey()
              .then(() => setPasskeyStatus('Passkey saved on this device'))
              .catch((caught) => setPasskeyStatus(toApiError(caught).message));
          }}
        />
        <ActionRow
          icon={ShieldCheck}
          title="University verification"
          description={
            user.campusVerified
              ? `${user.universityName ?? 'Campus'} · Verified campus identity`
              : 'Optional. Verify a campus email to use Student mode'
          }
          onClick={() => navigate(paths.appProfileVerification)}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Permissions</h2>
        <ActionRow
          icon={Lock}
          title="Contact sharing"
          description="Review requests or revoked access"
          onClick={() => navigate(paths.appProfileContacts)}
        />
        <ActionRow
          icon={MapPin}
          title="Location permissions"
          description={settings.locationEnabled ? 'Enabled while using the website' : 'Optional while using the website'}
          onClick={() => navigate(paths.appProfilePermissions)}
        />
        <ActionRow
          icon={Bell}
          title="Notifications"
          description={settings.notificationsEnabled ? 'Journey updates are enabled' : 'Trip updates, invites and reminders'}
          onClick={() => navigate(paths.appProfilePermissions)}
        />
        <ActionRow
          icon={Ban}
          title="Blocked users"
          description="Manage who cannot contact you"
          onClick={() => navigate(paths.appProfileBlocked)}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Support & legal</h2>
        <ActionRow
          icon={CircleHelp}
          title="Help and support"
          description="Report a problem or find an answer"
          onClick={() => navigate(paths.appProfileHelp)}
        />
        <ActionRow
          icon={FileText}
          title="Terms and privacy policy"
          description="Read about your data and rides"
          onClick={() => navigate(paths.appProfileTerms)}
        />
        <ActionRow
          icon={Trash2}
          title="Delete account"
          description="Permanently remove your profile"
          onClick={() => navigate(paths.appProfileDelete)}
        />
      </section>
    </div>
  );
}
