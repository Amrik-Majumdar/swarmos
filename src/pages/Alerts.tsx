import { useCallback, useEffect, useState } from 'react';
import AlertFeed from '@/components/AlertFeed';
import { config } from '@/config';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import {
  useSwarmAPI,
  type HealthSnapshot,
  type NotificationRecord,
} from '@/hooks/useSwarmAPI';

export default function Alerts() {
  const { request } = useSwarmAPI();
  const { preferences, updatePreference, register, supported, permission, registered } =
    usePushNotifications();
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  const load = useCallback(async () => {
    const [healthData, history] = await Promise.all([
      request<HealthSnapshot>('/api/health'),
      request<NotificationRecord[]>('/api/notifications/history'),
    ]);
    setHealth(healthData);
    setNotifications(history);
  }, [request]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, config.refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [load]);

  const markRead = async (id: string) => {
    await request(`/api/notifications/history/${id}/read`, { method: 'POST' });
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="mb-2 text-sm font-semibold text-white">Web Push</h2>
        <p className="mb-3 text-xs text-zinc-400">
          {supported
            ? `Permission: ${permission}${registered ? ' · registered' : ''}`
            : 'Push not supported in this browser.'}
        </p>
        {supported && permission !== 'granted' && (
          <button
            type="button"
            onClick={() => register()}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
          >
            Enable notifications
          </button>
        )}
      </div>

      <AlertFeed
        health={health}
        notifications={notifications}
        preferences={preferences}
        onTogglePreference={updatePreference}
        onMarkRead={markRead}
      />
    </div>
  );
}
