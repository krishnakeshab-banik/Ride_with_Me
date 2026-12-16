import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { MarketingLayout } from '@/components/layout/MarketingLayout';
import AppearancePage from '@/pages/app/AppearancePage';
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
import ContactSharingPage from '@/pages/app/ContactSharingPage';
import FareBreakdownPage from '@/pages/app/FareBreakdownPage';
import FareComparePage from '@/pages/app/FareComparePage';
import FareHandoffPage from '@/pages/app/FareHandoffPage';
import FareSharePage from '@/pages/app/FareSharePage';
import FareSharedPage from '@/pages/app/FareSharedPage';
import FareSplitPage from '@/pages/app/FareSplitPage';
import TripDetailsPage from '@/pages/app/TripDetailsPage';
import TripPaidPage from '@/pages/app/TripPaidPage';
import TripRatePage from '@/pages/app/TripRatePage';
import TripsPage from '@/pages/app/TripsPage';
import TripThanksPage from '@/pages/app/TripThanksPage';
import GroupChatPage from '@/pages/app/GroupChatPage';
import GroupPage from '@/pages/app/GroupPage';
import BlockedUsersPage from '@/pages/app/BlockedUsersPage';
import ContactSettingsPage from '@/pages/app/ContactSettingsPage';
import DeleteAccountPage from '@/pages/app/DeleteAccountPage';
import EditProfilePage from '@/pages/app/EditProfilePage';
import HelpPage from '@/pages/app/HelpPage';
import MessagesPage from '@/pages/app/MessagesPage';
import PermissionSettingsPage from '@/pages/app/PermissionSettingsPage';
import PersonalInfoPage from '@/pages/app/PersonalInfoPage';
import ProfilePage from '@/pages/app/ProfilePage';
import SavedLocationsPage from '@/pages/app/SavedLocationsPage';
import SettingsPage from '@/pages/app/SettingsPage';
import TermsPage from '@/pages/app/TermsPage';
import TravelPreferencesPage from '@/pages/app/TravelPreferencesPage';
import UniversityVerificationPage from '@/pages/app/UniversityVerificationPage';
import AuthCallbackPage from '@/pages/auth/AuthCallbackPage';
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
        <Route path={paths.authCallback} element={<AuthCallbackPage />} />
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
          <Route path={paths.appTrips} element={<TripsPage />} />
          <Route path={paths.appTrip} element={<TripDetailsPage />} />
          <Route path={paths.appTripSplit} element={<FareSplitPage />} />
          <Route path={paths.appTripPaid} element={<TripPaidPage />} />
          <Route path={paths.appTripRate} element={<TripRatePage />} />
          <Route path={paths.appTripThanks} element={<TripThanksPage />} />
          <Route path={paths.appGroup} element={<GroupPage />} />
          <Route path={paths.appGroupChat} element={<GroupChatPage />} />
          <Route path={paths.appGroupContacts} element={<ContactSharingPage />} />
          <Route path={paths.appMessages} element={<MessagesPage />} />
          <Route path={paths.appMessageThread} element={<GroupChatPage />} />
          <Route path={paths.appFares} element={<FareComparePage />} />
          <Route path={paths.appFareShare} element={<FareSharePage />} />
          <Route path={paths.appFareShared} element={<FareSharedPage />} />
          <Route path={paths.appFareHandoff} element={<FareHandoffPage />} />
          <Route path={paths.appFareOption} element={<FareBreakdownPage />} />
          <Route path={paths.appProfile} element={<ProfilePage />} />
          <Route path={paths.appProfileEdit} element={<EditProfilePage />} />
          <Route path={paths.appProfilePreferences} element={<TravelPreferencesPage />} />
          <Route path={paths.appProfileLocations} element={<SavedLocationsPage />} />
          <Route path={paths.appProfileSettings} element={<SettingsPage />} />
          <Route path={paths.appProfileAppearance} element={<AppearancePage />} />
          <Route path={paths.appProfilePersonal} element={<PersonalInfoPage />} />
          <Route path={paths.appProfileVerification} element={<UniversityVerificationPage />} />
          <Route path={paths.appProfileContacts} element={<ContactSettingsPage />} />
          <Route path={paths.appProfilePermissions} element={<PermissionSettingsPage />} />
          <Route path={paths.appProfileBlocked} element={<BlockedUsersPage />} />
          <Route path={paths.appProfileHelp} element={<HelpPage />} />
          <Route path={paths.appProfileTerms} element={<TermsPage />} />
          <Route path={paths.appProfileDelete} element={<DeleteAccountPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
