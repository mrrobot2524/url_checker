import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  Clock,
  Zap,
  Settings,
  HelpCircle,
  Shield,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/new-check', icon: PlusCircle, label: 'New Check' },
  { to: '/check-results', icon: FileText, label: 'Check Results' },
  { to: '/history', icon: Clock, label: 'History' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-56 bg-navy-800 border-r border-navy-700 flex flex-col z-30">
      {/* Logo */}
      <div className="p-5 border-b border-navy-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-accent/20 flex items-center justify-center">
            <Shield className="w-4.5 h-4.5 text-cyan-accent" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-cyan-accent leading-tight">
              URL Intelligence
            </h1>
            <p className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">
              Professional
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-cyan-accent/10 text-cyan-accent border-l-2 border-cyan-accent -ml-px'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-navy-700/50'
              }`
            }
          >
            <item.icon className="w-4.5 h-4.5" />
            {item.label}
          </NavLink>
        ))}

        <div className="my-4 border-t border-navy-700" />

        <NavLink
          to="/new-check"
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-lg bg-cyan-accent text-navy-900 text-sm font-semibold hover:bg-cyan-accent/90 transition-colors"
        >
          <Zap className="w-4 h-4" />
          Quick Scan
        </NavLink>

        <div className="my-4 border-t border-navy-700" />

        <button
          disabled
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 cursor-not-allowed w-full"
        >
          <Settings className="w-4.5 h-4.5" />
          Settings
        </button>
        <button
          disabled
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 cursor-not-allowed w-full"
        >
          <HelpCircle className="w-4.5 h-4.5" />
          Support
        </button>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-navy-700">
        <p className="text-[10px] text-gray-600 text-center">
          URL Intelligence v2.4.1
        </p>
      </div>
    </aside>
  );
}