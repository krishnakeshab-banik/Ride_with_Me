import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { useAuth } from '@/context/AuthContext';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import { getSocket } from '@/services/socketClient';
import type { GroupMessageView, GroupView } from '@/types/group';
import { formatMessageTime, formatTripTime } from '@/utils/tripFormat';
import { cn } from '@/utils/cn';

export default function GroupChatPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const { user } = useAuth();
  const [group, setGroup] = useState<GroupView | null>(null);
  const [messages, setMessages] = useState<GroupMessageView[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!groupId) return;
    let cancelled = false;
    const load = async () => {
      try {
        const [nextGroup, nextMessages] = await Promise.all([groupService.getGroup(groupId), groupService.listMessages(groupId)]);
        if (!cancelled) {
          setGroup(nextGroup);
          setMessages(nextMessages);
        }
      } catch (caught) {
        if (!cancelled) setError(toApiError(caught).message);
      }
    };
    void load();

    const socket = getSocket();
    if (!socket) {
      return () => {
        cancelled = true;
      };
    }

    socket.emit('group:join', groupId);

    const handleGroupMessage = (payload: { groupId: string; message: GroupMessageView }) => {
      if (payload.groupId !== groupId) return;
      const incoming: GroupMessageView = {
        ...payload.message,
        mine: user ? payload.message.userId === user.id : payload.message.mine,
      };
      setMessages((current) =>
        current.some((item) => item.id === incoming.id) ? current : [...current, incoming],
      );
    };

    const handleGroupUpdated = (payload: { groupId: string }) => {
      if (payload.groupId !== groupId) return;
      void groupService.getGroup(groupId).then((nextGroup) => {
        if (!cancelled) setGroup(nextGroup);
      });
    };

    socket.on('group:message', handleGroupMessage);
    socket.on('group:updated', handleGroupUpdated);

    return () => {
      cancelled = true;
      socket.off('group:message', handleGroupMessage);
      socket.off('group:updated', handleGroupUpdated);
      socket.emit('group:leave', groupId);
    };
  }, [groupId, user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const send = async () => {
    if (!groupId || !draft.trim()) return;
    setSending(true);
    try {
      setMessages(await groupService.sendMessage(groupId, draft));
      setDraft('');
      setError(undefined);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setSending(false);
    }
  };

  if (!group && !error) return <PageLoader kind="chat" label="Loading chat…" />;
  if (!group) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error}
      </p>
    );
  }

  return (
    <div className="flex min-h-[70dvh] flex-col gap-4">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appMessages)} />
        <div>
          <h1 className="text-2xl font-bold">Group Chat</h1>
          <p className="text-sm text-ink-muted">{group.name}</p>
        </div>
      </div>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <div className="flex items-center gap-2">
          {group.members.slice(0, 3).map((member) => (
            <Avatar key={member.userId} name={member.name} src={member.photoDataUrl} className="-ml-1 size-9 text-xs first:ml-0" />
          ))}
          <p className="text-sm font-semibold">{group.confirmedCount} confirmed</p>
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          {group.pickup} → {group.destination}
        </p>
      </section>

      <section className="flex flex-1 flex-col gap-3 rounded-card bg-surface p-4 shadow-sm">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-ink-muted">Today</p>
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">No messages yet. Confirmed members can coordinate here.</p>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={cn('flex gap-2', message.mine && 'flex-row-reverse')}>
              <Avatar name={message.name} src={message.photoDataUrl} className="size-8 text-xs" />
              <div className={cn('max-w-[80%] rounded-card px-3 py-2', message.mine ? 'bg-primary-soft' : 'bg-field')}>
                <p className="text-xs font-semibold text-ink-muted">
                  {message.mine ? 'You' : message.name} · {formatMessageTime(message.createdAt)}
                </p>
                <p className="mt-1 text-sm">{message.body}</p>
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />

        <button
          type="button"
          className="mt-2 flex w-full items-center justify-between rounded-control bg-field px-4 py-3 text-left"
          onClick={() => navigate(paths.appGroup.replace(':groupId', group.id))}
        >
          <span>
            <span className="block text-sm font-semibold">Pickup time confirmed</span>
            <span className="text-sm text-ink-muted">
              {formatTripTime(group.departure)} · {group.pickup}
            </span>
          </span>
        </button>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-control bg-field px-4 py-3 text-left"
          onClick={() => navigate(paths.appGroupContacts.replace(':groupId', group.id))}
        >
          <span>
            <span className="block text-sm font-semibold">Contact privacy</span>
            <span className="text-sm text-ink-muted">Phone numbers are private by default.</span>
          </span>
        </button>
      </section>

      <form
        className="sticky bottom-24 flex items-center gap-2 rounded-card bg-surface p-2 shadow-sm lg:bottom-4"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message"
          className="h-12 min-w-0 flex-1 rounded-control bg-field px-4 outline-none"
          maxLength={1000}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={sending || !draft.trim()}
          className="flex size-12 items-center justify-center rounded-full bg-primary text-on-primary disabled:opacity-50"
        >
          <Send className="size-5" aria-hidden />
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
