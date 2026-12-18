import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FilePlus, FileCheck, Compass, List, Clock, Bell, MessageCircle, User, Settings, LogOut, ChevronLeft, ArrowRight, Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/report/lost', label: 'Report Lost', icon: FilePlus },
  { to: '/report/found', label: 'Report Found', icon: FileCheck },
  { to: '/browse', label: 'Browse Items', icon: Compass },
  { to: '/my-reports', label: 'My Reports', icon: List },
  { to: '/matches', label: 'Possible Matches', icon: Clock },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        initial={{ x: collapsed ? '-100%' : 0 }}
        animate={{ x: collapsed ? '-100%' : 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`fixed lg:relative lg:inset-0 z-30 w-64 bg-white border-r border-slate-100 shadow-card transition-all duration-300 ${
          collapsed ? 'lg:-left-64' : ''
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-50">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            {!collapsed && <span className="font-display font-bold text-lg tracking-tight text-navy">FINDIT</span>}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 text-muted hover:text-navy lg:hidden"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-muted hover:bg-slate-50 hover:text-navy'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? '' : 'text-slate-400'}`} />
                {!collapsed && item.label}
              </Link>
            );
          })}

          <div className="pt-4 border-t border-slate-50">
            <button
              onClick={async () => { await logout(); window.location.href = '/login'; }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              {!collapsed && 'Logout'}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-50 bg-white">
            <p className="text-xs text-muted">Collapsible sidebar</p>
          </div>
        )}
      </motion.div>

      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden p-3 text-muted hover:text-navy z-40"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto bg-background">
        <Outlet context={{ collapsed, setCollapsed }} />
      </div>
    </div>
  );
}

export function LayoutLink({ to, children, ...props }) {
  return <Link to={to} {...props}>{children}</Link>;
}
