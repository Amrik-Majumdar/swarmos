import { useEffect, useState } from 'react';
import SourceTable from '@/components/SourceTable';
import RippleGrid from '@/components/reactbits/RippleGrid';
import { config } from '@/config';
import { useSwarmAPI, type SourceRow } from '@/hooks/useSwarmAPI';

export default function Sources() {
  const { request } = useSwarmAPI();
  const [sources, setSources] = useState<SourceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const rows = await request<SourceRow[]>('/api/sources');
      if (active) {
        setSources(rows);
        setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, config.refreshIntervalMs * 2);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [request]);

  if (loading) {
    return (
      <div className="relative flex h-[40vh] items-center justify-center">
        <div className="absolute inset-0 opacity-20">
          <RippleGrid gridColor="#3b82f6" mouseInteraction={false} />
        </div>
        <p className="relative text-sm text-zinc-400">Loading sources…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Source Registry</h2>
      <SourceTable sources={sources} />
    </div>
  );
}
