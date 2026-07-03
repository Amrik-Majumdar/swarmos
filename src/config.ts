const envBase = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const config = {
  /** Tailscale private IP of the Windows machine, e.g. http://100.x.x.x:8000 */
  apiBaseUrl: envBase ?? (import.meta.env.DEV ? '' : 'http://100.64.0.1:8000'),
  /** Optional build-time token; runtime token lives in AuthContext memory only */
  initialToken: (import.meta.env.VITE_DASHBOARD_TOKEN as string | undefined) ?? '',
  /** VAPID public key for Web Push (from backend / env) */
  vapidPublicKey: (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) ?? '',
  refreshIntervalMs: 30_000,
};

export type PageId = 'dashboard' | 'buyers' | 'sources' | 'chat' | 'alerts';

export const NOTIFICATION_TYPES = [
  'buyer_approval',
  'lead_scored',
  'invoice_paid',
  'invoice_overdue',
  'failure_curator',
  'supervisor_silent',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const DEFAULT_NOTIFICATION_PREFS: Record<NotificationType, boolean> = {
  buyer_approval: true,
  lead_scored: true,
  invoice_paid: true,
  invoice_overdue: true,
  failure_curator: true,
  supervisor_silent: true,
};
