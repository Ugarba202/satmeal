export function formatNgn(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function formatSats(sats: number): string {
  return `${Math.round(sats).toLocaleString('en-US')} sats`;
}

export function formatBtc(sats: number): string {
  return `${(sats / 100_000_000).toFixed(6)} BTC`;
}

export function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('en-NG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeTime(ts: number): string {
  const mins = Math.floor(Math.abs(Date.now() - ts) / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
