import {
  Activity,
  Bell,
  Database,
  MessageCircle,
  Users,
} from 'lucide-react';
import Dock from '@/components/reactbits/Dock';
import type { PageId } from '@/config';

type BottomDockProps = {
  page: PageId;
  onNavigate: (page: PageId) => void;
};

export default function BottomDock({ page, onNavigate }: BottomDockProps) {
  const items = [
    {
      icon: <Activity className="h-5 w-5 text-white" />,
      label: 'Dashboard',
      onClick: () => onNavigate('dashboard'),
      className: page === 'dashboard' ? 'ring-2 ring-indigo-400' : '',
    },
    {
      icon: <Users className="h-5 w-5 text-white" />,
      label: 'Buyers',
      onClick: () => onNavigate('buyers'),
      className: page === 'buyers' ? 'ring-2 ring-indigo-400' : '',
    },
    {
      icon: <Database className="h-5 w-5 text-white" />,
      label: 'Sources',
      onClick: () => onNavigate('sources'),
      className: page === 'sources' ? 'ring-2 ring-indigo-400' : '',
    },
    {
      icon: <MessageCircle className="h-5 w-5 text-white" />,
      label: 'Chat',
      onClick: () => onNavigate('chat'),
      className: page === 'chat' ? 'ring-2 ring-indigo-400' : '',
    },
    {
      icon: <Bell className="h-5 w-5 text-white" />,
      label: 'Alerts',
      onClick: () => onNavigate('alerts'),
      className: page === 'alerts' ? 'ring-2 ring-indigo-400' : '',
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50">
      <div className="pointer-events-auto">
        <Dock items={items} baseItemSize={44} magnification={58} panelHeight={58} />
      </div>
    </div>
  );
}
