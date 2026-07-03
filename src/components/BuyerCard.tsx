import Magnet from '@/components/reactbits/Magnet';
import ShinyText from '@/components/reactbits/ShinyText';
import type { BuyerCandidate } from '@/hooks/useSwarmAPI';

type BuyerCardProps = {
  candidate: BuyerCandidate;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  busy?: boolean;
};

export default function BuyerCard({
  candidate,
  onApprove,
  onReject,
  busy = false,
}: BuyerCardProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{candidate.company_name}</h3>
          <p className="text-sm text-zinc-400">
            Fit score: <span className="text-indigo-300">{candidate.fit_score ?? '—'}</span>
          </p>
        </div>
        <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200">
          Pending
        </span>
      </div>

      <div className="mb-3 space-y-1 text-sm text-zinc-300">
        <p>
          <span className="text-zinc-500">Counties:</span>{' '}
          {candidate.counties.length ? candidate.counties.join(', ') : 'Unverified'}
        </p>
        <p>
          <span className="text-zinc-500">Email:</span> {candidate.public_email || '—'}
        </p>
        <p>
          <span className="text-zinc-500">Phone:</span> {candidate.public_phone || '—'}
        </p>
        <p>
          <span className="text-zinc-500">Fee:</span> ${candidate.proposed_fee ?? 75}/lead
        </p>
      </div>

      <div className="flex gap-3">
        <Magnet magnetStrength={3} padding={60} className="flex-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => onApprove(candidate.id)}
            className="w-full rounded-xl bg-emerald-500/90 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <ShinyText text="Approve" speed={3} color="#052e16" shineColor="#ffffff" />
          </button>
        </Magnet>
        <Magnet magnetStrength={2} padding={60} className="flex-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => onReject(candidate.id)}
            className="w-full rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            Reject
          </button>
        </Magnet>
      </div>
    </article>
  );
}
