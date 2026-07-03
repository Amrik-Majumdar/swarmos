import { useCallback, useEffect, useState } from 'react';
import { config, DEFAULT_NOTIFICATION_PREFS, type NotificationType } from '@/config';
import { useAuth } from '@/context/AuthContext';
import { useSwarmAPI } from '@/hooks/useSwarmAPI';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

export function usePushNotifications() {
  const { token } = useAuth();
  const { request } = useSwarmAPI();
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [preferences, setPreferences] = useState(DEFAULT_NOTIFICATION_PREFS);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    setSupported('serviceWorker' in navigator && 'PushManager' in window);
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    request<Record<NotificationType, boolean>>('/api/notifications/preferences')
      .then((prefs) => setPreferences({ ...DEFAULT_NOTIFICATION_PREFS, ...prefs }))
      .catch(() => undefined);
  }, [request, token]);

  const register = useCallback(async () => {
    if (!supported || !token) return false;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== 'granted') return false;

    const registration = await navigator.serviceWorker.register(
      `${import.meta.env.BASE_URL}sw.js`,
    );
    await navigator.serviceWorker.ready;

    let publicKey = config.vapidPublicKey;
    if (!publicKey) {
      const keyResponse = await request<{ publicKey: string }>(
        '/api/notifications/vapid-public-key',
      );
      publicKey = keyResponse.publicKey;
    }
    if (!publicKey) return false;

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    await request('/api/notifications/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscription.toJSON()),
    });
    setRegistered(true);
    return true;
  }, [request, supported, token]);

  const updatePreference = useCallback(
    async (type: NotificationType, enabled: boolean) => {
      const next = { ...preferences, [type]: enabled };
      setPreferences(next);
      await request('/api/notifications/preferences', {
        method: 'PUT',
        body: JSON.stringify({ preferences: next }),
      });
    },
    [preferences, request],
  );

  return {
    supported,
    permission,
    registered,
    preferences,
    register,
    updatePreference,
  };
}
