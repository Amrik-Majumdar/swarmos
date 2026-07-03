import type { HealthSnapshot, NotificationRecord } from '@/hooks/useSwarmAPI';
import type { NotificationType } from '@/config';

type AlertFeedProps = {
  health: HealthSnapshot | null;
  notifications: NotificationRecord[];
  preferences: Record<NotificationType, boolean>;
  onTogglePreference: (type: NotificationType, enabled: boolean) => void;
  onMarkRead: (id: string) => void;
};

const PREF_LABELS: Record<NotificationType, string> = {
  buyer_approval: 'Buyer approval needed',
  lead_scored: 'Lead scored',
  invoice_paid: 'Invoice paid',
  invoice_overdue: 'Invoice overdue (7+ days)',
  failure_curator: 'Failure curator diagnosis',
  supervisor_silent: 'Supervisor silent (30+ min)',
};

export default function AlertFeed({
  health,
  notifications,
  preferences,
  onTogglePreference,
  onMarkRead,
}: AlertFeedProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
          System Health
        </h2>
        {health ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Metric label="CPU" value={`${health.telemetry.cpu_percent}%`} />
            <Metric label="Memory" value={`${health.telemetry.memory_percent}%`} />
            <Metric label="GPU" value={`${health.telemetry.gpu_percent}%`} />
            <Metric
              label="GPU Mem"
              value={`${health.telemetry.gpu_memory_used_mb}/${health.telemetry.gpu_memory_total_mb} MB`}
            />
            <Metric
              label="Curator"
              value={String(
                (health.failure_curator_status as { state?: string }).state ?? 'unknown',
              )}
            />
            <Metric
              label="Supervisor"
              value={
                health.supervisor_silent_minutes != null
                  ? `${health.supervisor_silent_minutes}m ago`
                  : '—'
              }
            />
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Loading telemetry…</p>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Notification Types
        </h2>
        <div className="space-y-2">
          {(Object.keys(PREF_LABELS) as NotificationType[]).map((type) => (
            <label
              key={type}
              className="flex items-center justify-between rounded-xl border border-white/5 px-3 py-2 text-sm"
            >
              <span className="text-zinc-200">{PREF_LABELS[type]}</span>
              <input
                type="checkbox"
                checked={preferences[type]}
                onChange={(event) => onTogglePreference(type, event.target.checked)}
                className="h-4 w-4 accent-indigo-500"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Push Log
        </h2>
        <div className="space-y-2">
          {notifications.length === 0 ? (
            <p className="text-sm text-zinc-500">No notifications yet.</p>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onMarkRead(item.id)}
                className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                  item.read
                    ? 'border-white/5 bg-transparent opacity-60'
                    : 'border-indigo-500/30 bg-indigo-500/10'
                }`}
              >
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="text-xs text-zinc-400">{item.body}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-500">
                  {item.type} · {new Date(item.sent_at).toLocaleString()}
                </p>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-black/20 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      <p className="text-sm font-medium text-zinc-100">{value}</p>
    </div>
  );
}
