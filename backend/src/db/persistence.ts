import { env } from '../config/env';
import { requireSupabaseAdmin, supabaseAdmin } from '../config/supabase';
import { groupStore } from '../groups/group.store';
import type { ContactRequestRecord, GroupMessageRecord, TravelGroupRecord } from '../groups/group.types';
import { matchingStore } from '../matching/matching.store';
import type { InvitationRecord, MatchSearch, TravelRequestRecord } from '../matching/matching.types';
import { profileStore, type ProfileSettingsRecord } from '../profiles/profile.store';
import { tripStore } from '../trips/trip.store';
import type { TripRecord } from '../trips/trip.types';
import { setPersistHandler, type PersistKind } from './persistQueue';

export type PersistenceMode = 'memory' | 'storage' | 'tables';

const BUCKET = 'ride-with-me';

let mode: PersistenceMode = 'memory';
let writeChain = Promise.resolve();

export const getPersistenceMode = () => mode;

const asBuffer = (value: unknown) => Buffer.from(JSON.stringify(value), 'utf8');

const readStorageJson = async <T>(path: string): Promise<T | null> => {
  const admin = requireSupabaseAdmin();
  const { data, error } = await admin.storage.from(BUCKET).download(path);
  if (error || !data) return null;
  return JSON.parse(await data.text()) as T;
};

const writeStorageJson = async (path: string, value: unknown) => {
  const admin = requireSupabaseAdmin();
  const { error } = await admin.storage.from(BUCKET).upload(path, asBuffer(value), {
    upsert: true,
    contentType: 'application/json',
  });
  if (error) throw error;
};

const ensureBucket = async () => {
  const admin = requireSupabaseAdmin();
  const { data, error } = await admin.storage.listBuckets();
  if (error) throw error;
  if (data?.some((bucket) => bucket.name === BUCKET)) return;
  const created = await admin.storage.createBucket(BUCKET, { public: false });
  if (created.error && !/already exists/i.test(created.error.message)) throw created.error;
};

const tablesReady = async () => {
  if (!supabaseAdmin) return false;
  const { error } = await supabaseAdmin.from('travel_requests').select('id').limit(1);
  return !error;
};

const persistMatchingStorage = () =>
  writeStorageJson('state/matching.json', {
    requests: matchingStore.listRequests(),
    searches: matchingStore.listSearches(),
    invitations: matchingStore.listInvitations(),
  });

const persistGroupsStorage = () =>
  writeStorageJson('state/groups.json', {
    groups: groupStore.listGroups(),
    messages: groupStore.listAllMessages(),
    contacts: groupStore.listAllContacts(),
  });

const persistTripsStorage = () => writeStorageJson('state/trips.json', { trips: tripStore.list() });

const persistProfilesStorage = () => writeStorageJson('state/profiles.json', { profiles: profileStore.list() });

const persistMatchingTables = async () => {
  const admin = requireSupabaseAdmin();
  const requests = matchingStore.listRequests().map((request) => ({
    id: request.id,
    user_id: request.userId,
    name: request.name,
    photo_data_url: request.photoDataUrl,
    community: request.community,
    university_name: request.universityName,
    email_verified: request.emailVerified,
    programme_label: request.programmeLabel,
    academic_year: request.academicYear,
    phone: request.phone,
    pickup: request.pickup,
    destination: request.destination,
    date: request.date,
    departure: request.departure,
    flexibility_minutes: request.flexibilityMinutes,
    seats: request.seats,
    transport: request.transport,
    created_at: request.createdAt,
  }));
  const searches = matchingStore.listSearches().map((search) => ({
    id: search.id,
    user_id: search.userId,
    request_id: search.requestId,
    status: search.status,
    radius_km: search.radiusKm,
    started_at: search.startedAt,
    stage_started_at: search.stageStartedAt,
    expires_at: search.expiresAt,
    candidates: search.candidates,
    message: search.message,
  }));
  const invitations = matchingStore.listInvitations().map((invitation) => ({
    id: invitation.id,
    from_user_id: invitation.fromUserId,
    to_user_id: invitation.toUserId,
    to_request_id: invitation.toRequestId,
    from_request_id: invitation.fromRequestId,
    status: invitation.status,
    created_at: invitation.createdAt,
    responded_at: invitation.respondedAt,
  }));
  if (requests.length) {
    const { error } = await admin.from('travel_requests').upsert(requests);
    if (error) throw error;
  }
  if (searches.length) {
    const { error } = await admin.from('match_searches').upsert(searches);
    if (error) throw error;
  }
  if (invitations.length) {
    const { error } = await admin.from('invitations').upsert(invitations);
    if (error) throw error;
  }
};

const persistGroupsTables = async () => {
  const admin = requireSupabaseAdmin();
  const groups = groupStore.listGroups();
  if (groups.length) {
    const { error } = await admin.from('travel_groups').upsert(
      groups.map((group) => ({
        id: group.id,
        name: group.name,
        host_user_id: group.hostUserId,
        status: group.status,
        pickup: group.pickup,
        destination: group.destination,
        date: group.date,
        departure: group.departure,
        seats: group.seats,
        created_at: group.createdAt,
        confirmed_at: group.confirmedAt,
      })),
    );
    if (error) throw error;
    const members = groups.flatMap((group) =>
      group.members.map((member) => ({
        group_id: group.id,
        user_id: member.userId,
        request_id: member.requestId,
        role: member.role,
        joined_at: member.joinedAt,
      })),
    );
    if (members.length) {
      const memberWrite = await admin.from('group_members').upsert(members);
      if (memberWrite.error) throw memberWrite.error;
    }
  }
  const messages = groupStore.listAllMessages();
  if (messages.length) {
    const { error } = await admin.from('group_messages').upsert(
      messages.map((message) => ({
        id: message.id,
        group_id: message.groupId,
        user_id: message.userId,
        body: message.body,
        created_at: message.createdAt,
      })),
    );
    if (error) throw error;
  }
  const contacts = groupStore.listAllContacts();
  if (contacts.length) {
    const { error } = await admin.from('contact_requests').upsert(
      contacts.map((contact) => ({
        id: contact.id,
        group_id: contact.groupId,
        from_user_id: contact.fromUserId,
        to_user_id: contact.toUserId,
        status: contact.status,
        created_at: contact.createdAt,
        responded_at: contact.respondedAt,
      })),
    );
    if (error) throw error;
  }
};

const persistTripsTables = async () => {
  const admin = requireSupabaseAdmin();
  const trips = tripStore.list();
  if (!trips.length) return;
  const { error } = await admin.from('trips').upsert(
    trips.map((trip) => ({
      group_id: trip.groupId,
      member_ids: trip.memberIds,
      status: trip.status,
      started_at: trip.startedAt,
      completed_at: trip.completedAt,
      cancelled_at: trip.cancelledAt,
      cancel_reason: trip.cancelReason,
      split: trip.split,
      ratings: trip.ratings,
    })),
  );
  if (error) throw error;
};

const persistProfilesTables = async () => {
  const admin = requireSupabaseAdmin();
  const profiles = profileStore.list();
  if (!profiles.length) return;
  const { error } = await admin.from('profiles').upsert(
    profiles.map((profile) => ({
      id: profile.userId,
      about: profile.about,
      preferences: profile.preferences,
      locations: profile.locations,
      location_enabled: profile.locationEnabled,
      notifications_enabled: profile.notificationsEnabled,
      updated_at: new Date().toISOString(),
    })),
  );
  if (error) throw error;
};

const persistKind = async (kind: PersistKind) => {
  if (mode === 'memory') return;
  if (mode === 'storage') {
    if (kind === 'matching') await persistMatchingStorage();
    if (kind === 'groups') await persistGroupsStorage();
    if (kind === 'trips') await persistTripsStorage();
    if (kind === 'profiles') await persistProfilesStorage();
    return;
  }
  if (kind === 'matching') await persistMatchingTables();
  if (kind === 'groups') await persistGroupsTables();
  if (kind === 'trips') await persistTripsTables();
  if (kind === 'profiles') await persistProfilesTables();
};

const hydrateStorage = async () => {
  const matching = await readStorageJson<{
    requests?: TravelRequestRecord[];
    searches?: MatchSearch[];
    invitations?: InvitationRecord[];
  }>('state/matching.json');
  const groups = await readStorageJson<{
    groups?: TravelGroupRecord[];
    messages?: GroupMessageRecord[];
    contacts?: ContactRequestRecord[];
  }>('state/groups.json');
  const trips = await readStorageJson<{ trips?: TripRecord[] }>('state/trips.json');
  const profiles = await readStorageJson<{ profiles?: ProfileSettingsRecord[] }>('state/profiles.json');
  if (matching) matchingStore.hydrate(matching);
  if (groups) groupStore.hydrate(groups);
  if (trips?.trips) tripStore.hydrate(trips.trips);
  if (profiles?.profiles) profileStore.hydrate(profiles.profiles);
};

const hydrateTables = async () => {
  const admin = requireSupabaseAdmin();
  const [requests, searches, invitations, groups, members, messages, contacts, trips, profiles] = await Promise.all([
    admin.from('travel_requests').select('*'),
    admin.from('match_searches').select('*'),
    admin.from('invitations').select('*'),
    admin.from('travel_groups').select('*'),
    admin.from('group_members').select('*'),
    admin.from('group_messages').select('*'),
    admin.from('contact_requests').select('*'),
    admin.from('trips').select('*'),
    admin.from('profiles').select('*'),
  ]);

  matchingStore.hydrate({
    requests: (requests.data ?? []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      name: row.name,
      photoDataUrl: row.photo_data_url,
      community: row.community,
      universityName: row.university_name,
      emailVerified: row.email_verified,
      programmeLabel: row.programme_label,
      academicYear: row.academic_year,
      phone: row.phone,
      pickup: row.pickup,
      destination: row.destination,
      date: row.date,
      departure: row.departure,
      flexibilityMinutes: row.flexibility_minutes,
      seats: row.seats,
      transport: row.transport,
      createdAt: Number(row.created_at),
    })),
    searches: (searches.data ?? []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      requestId: row.request_id,
      status: row.status,
      radiusKm: Number(row.radius_km),
      startedAt: Number(row.started_at),
      stageStartedAt: Number(row.stage_started_at),
      expiresAt: Number(row.expires_at),
      candidates: row.candidates ?? [],
      message: row.message ?? '',
    })),
    invitations: (invitations.data ?? []).map((row) => ({
      id: row.id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      toRequestId: row.to_request_id,
      fromRequestId: row.from_request_id,
      status: row.status,
      createdAt: Number(row.created_at),
      respondedAt: row.responded_at == null ? null : Number(row.responded_at),
    })),
  });

  const membersByGroup = new Map<string, TravelGroupRecord['members']>();
  for (const member of members.data ?? []) {
    const list = membersByGroup.get(member.group_id) ?? [];
    list.push({
      userId: member.user_id,
      requestId: member.request_id,
      role: member.role,
      joinedAt: Number(member.joined_at),
    });
    membersByGroup.set(member.group_id, list);
  }

  groupStore.hydrate({
    groups: (groups.data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      hostUserId: row.host_user_id,
      status: row.status,
      pickup: row.pickup,
      destination: row.destination,
      date: row.date,
      departure: row.departure,
      seats: row.seats,
      members: membersByGroup.get(row.id) ?? [],
      createdAt: Number(row.created_at),
      confirmedAt: row.confirmed_at == null ? null : Number(row.confirmed_at),
    })),
    messages: (messages.data ?? []).map((row) => ({
      id: row.id,
      groupId: row.group_id,
      userId: row.user_id,
      body: row.body,
      createdAt: Number(row.created_at),
    })),
    contacts: (contacts.data ?? []).map((row) => ({
      id: row.id,
      groupId: row.group_id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      status: row.status,
      createdAt: Number(row.created_at),
      respondedAt: row.responded_at == null ? null : Number(row.responded_at),
    })),
  });

  tripStore.hydrate(
    (trips.data ?? []).map((row) => ({
      groupId: row.group_id,
      memberIds: row.member_ids ?? [],
      status: row.status,
      startedAt: row.started_at == null ? null : Number(row.started_at),
      completedAt: row.completed_at == null ? null : Number(row.completed_at),
      cancelledAt: row.cancelled_at == null ? null : Number(row.cancelled_at),
      cancelReason: row.cancel_reason,
      split: row.split,
      ratings: row.ratings ?? [],
    })),
  );

  profileStore.hydrate(
    (profiles.data ?? []).map((row) => ({
      userId: row.id,
      about: row.about ?? '',
      preferences: row.preferences ?? {},
      locations: row.locations ?? [],
      locationEnabled: Boolean(row.location_enabled),
      notificationsEnabled: Boolean(row.notifications_enabled),
    })),
  );
};

export const bootPersistence = async () => {
  if (env.NODE_ENV === 'test' || !supabaseAdmin) {
    mode = 'memory';
    setPersistHandler(null);
    return mode;
  }

  if (await tablesReady()) {
    mode = 'tables';
    await hydrateTables();
  } else {
    mode = 'storage';
    await ensureBucket();
    await hydrateStorage();
  }

  setPersistHandler((kind) => {
    writeChain = writeChain
      .then(() => persistKind(kind))
      .catch((error) => {
        console.error('Supabase persistence failed', error);
      });
  });

  await persistKind('matching');
  await persistKind('groups');
  await persistKind('trips');
  await persistKind('profiles');

  return mode;
};

export const flushPersistence = () => writeChain;
