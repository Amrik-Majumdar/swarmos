import { useEffect, useState } from 'react';
import Aurora from '@/components/reactbits/Aurora';
import SplashCursor from '@/components/reactbits/SplashCursor';
import BottomDock from '@/components/BottomDock';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import type { PageId } from '@/config';
import Dashboard from '@/pages/Dashboard';
import Buyers from '@/pages/Buyers';
import Sources from '@/pages/Sources';
import Chat from '@/pages/Chat';
import Alerts from '@/pages/Alerts';

function LoginGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, setToken } = useAuth();
  const [value, setValue] = useState('');

  if (isAuthenticated) return <>{children}</>;

  return (
    <div className="relative flex min-h-dvh items-center justify-center p-6">
      <div className="absolute inset-0">
        <Aurora colorStops={['#312e81', '#6366f1', '#0ea5e9']} amplitude={1.2} blend={0.6} />
      </div>
      <form
        className="relative z-10 w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-black/40 p-6 backdrop-blur-xl"
        onSubmit={(event) => {
          event.preventDefault();
          setToken(value.trim());
        }}
      >
        <h1 className="text-xl font-semibold text-white">SwarmOS Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Enter your bearer token. Stored in memory only for this session.
        </p>
        <input
          type="password"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Bearer token"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none ring-indigo-500 focus:ring-2"
        />
        <button
          type="submit"
          className="w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white"
        >
          Connect via Tailscale
        </button>
      </form>
    </div>
  );
}

function AppShell() {
  const [page, setPage] = useState<PageId>('dashboard');
  const { isAuthenticated } = useAuth();
  const { register, supported, permission } = usePushNotifications();

  useEffect(() => {
    if (isAuthenticated && supported && permission === 'default') {
      void register();
    }
  }, [isAuthenticated, permission, register, supported]);

  return (
    <LoginGate>
      <div className="relative min-h-dvh overflow-hidden">
        <div className="pointer-events-none fixed inset-0 -z-10 opacity-70">
          <Aurora colorStops={['#1e1b4b', '#4338ca', '#0f172a']} amplitude={0.9} blend={0.55} />
        </div>
        <SplashCursor />

        <main className="safe-bottom mx-auto max-w-lg px-4 pb-24 pt-6">
          {page === 'dashboard' && <Dashboard />}
          {page === 'buyers' && <Buyers />}
          {page === 'sources' && <Sources />}
          {page === 'chat' && <Chat />}
          {page === 'alerts' && <Alerts />}
        </main>

        <BottomDock page={page} onNavigate={setPage} />
      </div>
    </LoginGate>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
