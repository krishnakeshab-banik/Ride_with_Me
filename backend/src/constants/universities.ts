export interface UniversityDirectoryEntry {
  id: string;
  shortName: string;
  emailDomains: readonly string[];
}

export const UNIVERSITY_DIRECTORY: readonly UniversityDirectoryEntry[] = [
  { id: 'iit-bombay', shortName: 'IIT Bombay', emailDomains: ['iitb.ac.in'] },
  { id: 'iit-delhi', shortName: 'IIT Delhi', emailDomains: ['iitd.ac.in'] },
  { id: 'iit-madras', shortName: 'IIT Madras', emailDomains: ['iitm.ac.in'] },
  { id: 'iit-kharagpur', shortName: 'IIT Kharagpur', emailDomains: ['iitkgp.ac.in'] },
  { id: 'srm', shortName: 'SRMIST', emailDomains: ['srmist.edu.in'] },
  { id: 'vit', shortName: 'VIT', emailDomains: ['vitstudent.ac.in', 'vit.ac.in'] },
  { id: 'bits-pilani', shortName: 'BITS Pilani', emailDomains: ['pilani.bits-pilani.ac.in', 'bits-pilani.ac.in'] },
  { id: 'delhi-university', shortName: 'University of Delhi', emailDomains: ['du.ac.in'] },
  { id: 'iiit-hyderabad', shortName: 'IIIT Hyderabad', emailDomains: ['students.iiit.ac.in', 'iiit.ac.in'] },
];

export const findUniversityEntry = (universityId: string): UniversityDirectoryEntry | undefined =>
  UNIVERSITY_DIRECTORY.find((university) => university.id === universityId);

export const campusEmailDomain = (email: string): string => email.trim().toLowerCase().split('@')[1] ?? '';

export const emailMatchesUniversity = (email: string, universityId: string): boolean => {
  const university = findUniversityEntry(universityId);
  const domain = campusEmailDomain(email);
  return Boolean(university && domain && university.emailDomains.includes(domain));
};
