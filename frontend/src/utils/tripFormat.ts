export const formatTripDate = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};

export const formatTripTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  if (hours === undefined || minutes === undefined || !Number.isFinite(hours) || !Number.isFinite(minutes)) return time;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export const formatMessageTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export const invitedAgo = (timestamp: number) => {
  const minutes = Math.max(1, Math.round((Date.now() - timestamp) / 60_000));
  if (minutes < 60) return `Invited ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Invited ${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `Invited ${days} day${days === 1 ? '' : 's'} ago`;
};
