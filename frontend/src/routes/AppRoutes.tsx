import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { MarketingLayout } from '@/components/layout/MarketingLayout';
import AppNotificationsPage from '@/pages/app/AppNotificationsPage';
import CreateRequestPage from '@/pages/app/CreateRequestPage';
import ExploreFiltersPage from '@/pages/app/ExploreFiltersPage';
import BrowsePartnersPage from '@/pages/app/BrowsePartnersPage';
import ExplorePage from '@/pages/app/ExplorePage';
import FindPartnerPage from '@/pages/app/FindPartnerPage';
import HomePage from '@/pages/app/HomePage';
import InvitationDetailPage from '@/pages/app/InvitationDetailPage';
import InvitationsPage from '@/pages/app/InvitationsPage';
import PartnerProfilePage from '@/pages/app/PartnerProfilePage';
import LaterPhasePage from '@/pages/app/LaterPhasePage';
import LoginPage from '@/pages/auth/LoginPage';
import LoginOtpPage from '@/pages/auth/LoginOtpPage';
import LandingPage from '@/pages/LandingPage';
import BirthdayPage from '@/pages/onboarding/BirthdayPage';
import CampusEmailPage from '@/pages/onboarding/CampusEmailPage';
import CommunityPage from '@/pages/onboarding/CommunityPage';
import EmailOtpPage from '@/pages/onboarding/EmailOtpPage';
import IdentityPage from '@/pages/onboarding/IdentityPage';
import LocationPage from '@/pages/onboarding/LocationPage';
import NamePage from '@/pages/onboarding/NamePage';
import NotificationsPage from '@/pages/onboarding/NotificationsPage';
import PhonePage from '@/pages/onboarding/PhonePage';
import PhotoAdjustPage from '@/pages/onboarding/PhotoAdjustPage';
import PhotoPage from '@/pages/onboarding/PhotoPage';
import PreferencesPage from '@/pages/onboarding/PreferencesPage';
import ReadyPage from '@/pages/onboarding/ReadyPage';
import SignupOtpPage from '@/pages/onboarding/SignupOtpPage';
import StudyPage from '@/pages/onboarding/StudyPage';
import UniversityPage from '@/pages/onboarding/UniversityPage';
import { RedirectIfAuthenticated, RequireCompletedOnboarding, RequirePhoneVerified } from './guards';
import { paths } from './paths';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route path={paths.splash} element={<LandingPage />} />
        <Route path={paths.welcome} element={<Navigate to={paths.splash} replace />} />
      </Route>

      <Route element={<RedirectIfAuthenticated />}>
        <Route element={<AuthLayout />}>
          <Route path={paths.login} element={<LoginPage />} />
          <Route path={paths.loginOtp} element={<LoginOtpPage />} />
          <Route path={paths.signupPhone} element={<PhonePage />} />
          <Route path={paths.signupOtp} element={<SignupOtpPage />} />
          <Route element={<RequirePhoneVerified />}>
            <Route path={paths.signupName} element={<NamePage />} />
            <Route path={paths.signupPhoto} element={<PhotoPage />} />
            <Route path={paths.signupPhotoAdjust} element={<PhotoAdjustPage />} />
            <Route path={paths.signupBirthday} element={<BirthdayPage />} />
            <Route path={paths.signupIdentity} element={<IdentityPage />} />
            <Route path={paths.signupUniversity} element={<UniversityPage />} />
            <Route path={paths.signupStudy} element={<StudyPage />} />
            <Route path={paths.signupCampusEmail} element={<CampusEmailPage />} />
            <Route path={paths.signupCommunity} element={<CommunityPage />} />
            <Route path={paths.signupEmailOtp} element={<EmailOtpPage />} />
            <Route path={paths.signupPreferences} element={<PreferencesPage />} />
            <Route path={paths.signupLocation} element={<LocationPage />} />
            <Route path={paths.signupNotifications} element={<NotificationsPage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<AuthLayout />}>
        <Route path={paths.signupReady} element={<ReadyPage />} />
      </Route>

      <Route element={<RequireCompletedOnboarding />}>
        <Route element={<AppLayout />}>
          <Route path={paths.app} element={<HomePage />} />
          <Route path={paths.appFind} element={<FindPartnerPage />} />
          <Route path={paths.appPartners} element={<BrowsePartnersPage />} />
          <Route path={paths.appPartner} element={<PartnerProfilePage />} />
          <Route path={paths.appInvitations} element={<InvitationsPage />} />
          <Route path={paths.appInvitation} element={<InvitationDetailPage />} />
          <Route path={paths.appExplore} element={<ExplorePage />} />
          <Route path={paths.appFilters} element={<ExploreFiltersPage />} />
          <Route path={paths.appRequest} element={<CreateRequestPage />} />
          <Route path={paths.appNotifications} element={<AppNotificationsPage />} />
          <Route
            path={paths.appTrips}
            element={<LaterPhasePage title="My Trips" body="Trip screens will be built from the next set of designs." />}
          />
          <Route
            path={paths.appMessages}
            element={<LaterPhasePage title="Messages" body="Group chat will be built from the next set of designs." />}
          />
          <Route
            path={paths.appProfile}
            element={<LaterPhasePage title="Profile" body="Profile and settings will be built from the next set of designs." />}
          />
        </Route>
      </Route>
    </Routes>
  );
}
