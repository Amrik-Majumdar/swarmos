import { useEffect, useState } from 'react';
import AnimatedList from '@/components/reactbits/AnimatedList';
import BlurText from '@/components/reactbits/BlurText';
import GradientText from '@/components/reactbits/GradientText';
import RippleGrid from '@/components/reactbits/RippleGrid';
import MetricCard from '@/components/MetricCard';
import { config } from '@/config';
import { useSwarmAPI, type PipelineStatus } from '@/hooks/useSwarmAPI';

export default function Dashboard() {
  const { request } = useSwarmAPI();
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [nextStatus, logs] = await Promise.all([
          request<PipelineStatus>('/api/status'),
          request<{ lines: string[] }>('/api/logs'),
        ]);
        if (!active) return;
        setStatus(nextStatus);
        setEvents(logs.lines.slice(-10).reverse());
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, config.refreshIntervalMs);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [request]);

  if (loading && !status) {
    return (
      <div className="relative flex h-[50vh] items-center justify-center">
        <div className="absolute inset-0 opacity-30">
          <RippleGrid gridColor="#6366f1" opacity={0.5} mouseInteraction={false} />
        </div>
        <p className="relative text-sm text-zinc-400">Loading pipeline…</p>
      </div>
    );
  }

  const subtitle = status
    ? `Active · ${status.source_count} Sources · ${status.approved_buyer_count} Approved Buyers`
    : 'Connecting…';

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <BlurText text="SwarmOS" className="text-4xl font-bold text-white" delay={80} />
        <GradientText className="text-sm font-medium" colors={['#a5b4fc', '#6366f1', '#22d3ee']}>
          {subtitle}
        </GradientText>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <MetricCard label="Active Sources" value={status?.active_sources ?? 0} />
        <MetricCard label="Candidates" value={status?.candidate_count ?? 0} />
        <MetricCard label="Leads Scored" value={status?.leads_scored ?? 0} />
        <MetricCard label="Revenue" value={status?.revenue ?? 0} prefix="$" />
      </div>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Live Events
        </h2>
        <AnimatedList
          items={events.length ? events : ['No recent events in agent_runtime.log']}
          showGradients={false}
          className="max-h-[320px] overflow-y-auto rounded-2xl border border-white/10 bg-black/20 p-3"
          itemClassName="rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-xs text-zinc-300 font-mono"
        />
      </section>
    </div>
  );
}
