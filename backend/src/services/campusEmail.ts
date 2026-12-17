import { emailMatchesUniversity, findUniversityEntry } from '../constants/universities';
import { isDbConnected } from '../config/db';
import { UserModel } from '../models/User';
import { AppError } from '../utils/AppError';

export const normaliseCampusEmail = (email: string): string => email.trim().toLowerCase();

export const assertUniversityEmail = (email: string, universityId?: string): void => {
  if (!universityId || !findUniversityEntry(universityId)) {
    throw new AppError(400, 'Choose a listed university.', 'INVALID_UNIVERSITY');
  }
  if (!emailMatchesUniversity(email, universityId)) {
    const university = findUniversityEntry(universityId);
    throw new AppError(
      400,
      `Use an email address ending in @${university?.emailDomains[0] ?? 'your campus domain'}.`,
      'UNIVERSITY_DOMAIN_MISMATCH',
    );
  }
};

export const assertCampusEmailAvailable = async (email: string, userId?: string): Promise<void> => {
  const normalised = normaliseCampusEmail(email);
  if (!isDbConnected()) return;

  const existing = await UserModel.findOne({
    $or: [
      { campusEmail: normalised },
      { community: 'university', email: normalised, emailVerified: true },
    ],
  }).lean();

  if (existing && existing.supabaseUserId !== userId) {
    throw new AppError(409, 'This college email is already used by another account.', 'CAMPUS_EMAIL_TAKEN');
  }
};
