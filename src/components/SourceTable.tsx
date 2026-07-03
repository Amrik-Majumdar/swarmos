import FadeContent from '@/components/reactbits/FadeContent';
import type { SourceRow } from '@/hooks/useSwarmAPI';

const STATUS_STYLES: Record<string, string> = {
  OPEN_DATA_READY: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  SCRAPE_VERIFIED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  NEEDS_MANUAL_REVIEW: 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30',
  BLOCKED_BY_POLICY: 'bg-red-500/20 text-red-300 border-red-500/30',
};

function formatDate(value: string | null) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return value;
  }
}

type SourceTableProps = {
  sources: SourceRow[];
};

export default function SourceTable({ sources }: SourceTableProps) {
  return (
    <div className="space-y-2">
      {sources.map((source, index) => (
        <FadeContent key={source.id} delay={index * 40} duration={500}>
          <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="font-medium text-white">
                {source.county}, {source.state}
              </h3>
              <span
                className={`inline-flex rounded-full border px-2 py-1 text-xs ${STATUS_STYLES[source.status] ?? 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'}`}
              >
                {source.status}
              </span>
            </div>
            <p className="text-xs text-zinc-500">Last vetted: {formatDate(source.last_vetted)}</p>
            <p className="mt-2 text-sm text-zinc-400">{source.reason || '—'}</p>
          </article>
        </FadeContent>
      ))}
    </div>
  );
}
