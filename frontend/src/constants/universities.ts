import type { Option } from '@/types/common';

export interface University {
  id: string;
  name: string;
  shortName: string;
  city: string;
  mark: string;
  /** Approved email domains. Replaced by the directory API when it is available. */
  emailDomains: readonly string[];
  defaultPlace: { name: string; address: string };
}

/**
 * Starter directory used only until the approved university email-domain
 * directory is provided. "other" sends the user to the General Community path.
 */
export const UNIVERSITIES: readonly University[] = [
  {
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay',
    shortName: 'IIT Bombay',
    city: 'Powai, Mumbai',
    mark: 'IB',
    emailDomains: ['iitb.ac.in'],
    defaultPlace: { name: 'IIT Bombay Main Gate', address: 'Powai, Mumbai' },
  },
  {
    id: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi',
    shortName: 'IIT Delhi',
    city: 'Hauz Khas, New Delhi',
    mark: 'ID',
    emailDomains: ['iitd.ac.in'],
    defaultPlace: { name: 'IIT Delhi Main Gate', address: 'Hauz Khas, New Delhi' },
  },
  {
    id: 'iit-madras',
    name: 'Indian Institute of Technology Madras',
    shortName: 'IIT Madras',
    city: 'Adyar, Chennai',
    mark: 'IM',
    emailDomains: ['iitm.ac.in'],
    defaultPlace: { name: 'IIT Madras Main Gate', address: 'Adyar, Chennai' },
  },
  {
    id: 'iit-kharagpur',
    name: 'Indian Institute of Technology Kharagpur',
    shortName: 'IIT Kharagpur',
    city: 'Kharagpur, West Bengal',
    mark: 'IK',
    emailDomains: ['iitkgp.ac.in'],
    defaultPlace: { name: 'IIT Kharagpur Main Gate', address: 'Kharagpur, West Bengal' },
  },
  {
    id: 'srm',
    name: 'SRM Institute of Science and Technology',
    shortName: 'SRM Chennai',
    city: 'Kattankulathur, Chennai',
    mark: 'SRM',
    emailDomains: ['srmist.edu.in'],
    defaultPlace: { name: 'SRM Main Gate', address: 'Kattankulathur, Chennai' },
  },
  {
    id: 'vit',
    name: 'Vellore Institute of Technology',
    shortName: 'VIT',
    city: 'Vellore, Tamil Nadu',
    mark: 'VIT',
    emailDomains: ['vitstudent.ac.in', 'vit.ac.in'],
    defaultPlace: { name: 'VIT Main Gate', address: 'Katpadi, Vellore' },
  },
  {
    id: 'bits-pilani',
    name: 'BITS Pilani',
    shortName: 'BITS Pilani',
    city: 'Vidya Vihar, Pilani',
    mark: 'BP',
    emailDomains: ['pilani.bits-pilani.ac.in', 'bits-pilani.ac.in'],
    defaultPlace: { name: 'BITS Pilani Main Gate', address: 'Vidya Vihar, Pilani' },
  },
  {
    id: 'du',
    name: 'University of Delhi',
    shortName: 'University of Delhi',
    city: 'North Campus, New Delhi',
    mark: 'DU',
    emailDomains: ['du.ac.in'],
    defaultPlace: { name: 'North Campus Gate', address: 'University of Delhi, New Delhi' },
  },
  {
    id: 'iiith',
    name: 'IIIT Hyderabad',
    shortName: 'IIIT Hyderabad',
    city: 'Gachibowli, Hyderabad',
    mark: 'IIIT',
    emailDomains: ['students.iiit.ac.in', 'iiit.ac.in'],
    defaultPlace: { name: 'IIIT Hyderabad Main Gate', address: 'Gachibowli, Hyderabad' },
  },
];

export const POPULAR_UNIVERSITY_IDS = ['iit-bombay', 'iit-delhi', 'iit-madras', 'iit-kharagpur', 'srm', 'vit'] as const;

export const OTHER_UNIVERSITY_ID = 'other';

export const universityOptions = (): Option[] => [
  ...UNIVERSITIES.map((university) => ({ value: university.id, label: university.name })),
  { value: OTHER_UNIVERSITY_ID, label: 'Other / Not listed' },
];

export const findUniversity = (id: string): University | undefined =>
  UNIVERSITIES.find((university) => university.id === id);

export const searchUniversities = (query: string): University[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return POPULAR_UNIVERSITY_IDS.map((id) => findUniversity(id)).filter((university): university is University =>
      Boolean(university),
    );
  }
  return UNIVERSITIES.filter((university) =>
    `${university.name} ${university.shortName} ${university.city}`.toLowerCase().includes(needle),
  );
};

export const emailMatchesUniversity = (email: string, universityId: string): boolean => {
  const university = findUniversity(universityId);
  if (!university) return false;
  const domain = email.trim().toLowerCase().split('@')[1];
  return Boolean(domain && university.emailDomains.includes(domain));
};
