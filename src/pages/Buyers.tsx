import { useCallback, useEffect, useState } from 'react';
import BuyerCard from '@/components/BuyerCard';
import RippleGrid from '@/components/reactbits/RippleGrid';
import { config } from '@/config';
import {
  useSwarmAPI,
  type ApprovedBuyer,
  type BuyerCandidate,
} from '@/hooks/useSwarmAPI';

export default function Buyers() {
  const { request } = useSwarmAPI();
  const [candidates, setCandidates] = useState<BuyerCandidate[]>([]);
  const [approved, setApproved] = useState<ApprovedBuyer[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [pending, live] = await Promise.all([
      request<BuyerCandidate[]>('/api/buyers/candidates'),
      request<ApprovedBuyer[]>('/api/buyers/approved'),
    ]);
    setCandidates(pending);
    setApproved(live);
    setLoading(false);
  }, [request]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, config.refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [load]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    setBusyId(id);
    try {
      await request(`/api/buyers/${action}`, {
        method: 'POST',
        body: JSON.stringify({ candidate_id: id }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="relative flex h-[40vh] items-center justify-center">
        <div className="absolute inset-0 opacity-20">
          <RippleGrid gridColor="#22c55e" mouseInteraction={false} />
        </div>
        <p className="relative text-sm text-zinc-400">Loading buyers…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-semibold text-white">Pending Approval</h2>
        {candidates.length === 0 ? (
          <p className="text-sm text-zinc-500">No buyers awaiting approval.</p>
        ) : (
          <div className="space-y-4">
            {candidates.map((candidate) => (
              <BuyerCard
                key={candidate.id}
                candidate={candidate}
                busy={busyId === candidate.id}
                onApprove={(id) => handleAction(id, 'approve')}
                onReject={(id) => handleAction(id, 'reject')}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-white">Approved Buyers</h2>
        {approved.length === 0 ? (
          <p className="text-sm text-zinc-500">No approved buyers in buyers.db yet.</p>
        ) : (
          <div className="space-y-3">
            {approved.map((buyer) => (
              <article
                key={buyer.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="font-medium text-white">{buyer.business_name}</h3>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      buyer.invoice_status === 'paid'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {buyer.invoice_status === 'paid' ? 'Paid' : `Unpaid · ${buyer.aging_days ?? 0}d`}
                  </span>
                </div>
                <p className="text-sm text-zinc-400">{buyer.delivery_email}</p>
                <p className="text-xs text-zinc-500">
                  {buyer.geographies.join(', ') || 'No geographies'}
                </p>
                {buyer.delivery_paused && (
                  <p className="mt-2 text-xs text-red-300">Paused: {buyer.pause_reason}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
