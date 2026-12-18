import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Search, User, Shield, LogOut, Mail, ChevronDown, LogIn, Plus, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/browse', label: 'Browse Items' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About Us' },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const handleScroll = () => setScrolled(window.scrollY > 10);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activePath = location.pathname;

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/90 backdrop-blur-md shadow-soft' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-glow">
                <span className="text-white font-bold text-lg">F</span>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-navy">FINDIT</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-medium transition-colors ${
                    activePath === link.to ? 'text-indigo-600' : 'text-muted hover:text-navy'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-4">
                <Link to="/browse" className="btn btn-outline hidden sm:block">
                  <Search className="w-4 h-4 mr-2" /> Browse
                </Link>
                <Link to="/report/lost" className="btn btn-primary hidden sm:block">
                  <Plus className="w-4 h-4" /> Report Item
                </Link>
                <UserMenu user={user} logout={logout} isAdmin={isAdmin} />
              </div>
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-muted hover:text-navy"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-100"
            >
              <MobileMenu user={user} logout={logout} isAdmin={isAdmin} setMobileOpen={setMobileOpen} />
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}

function UserMenu({ user, logout, isAdmin }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-muted hover:text-navy transition-colors"
      >
        {user ? <User className="w-6 h-6" /> : <LogIn className="w-6 h-6" />}
        <span className="hidden md:inline font-medium">
          {user ? 'Account' : 'Login'}
        </span>
        <ChevronDown className="w-4 h-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-slate-100 shadow-card py-2 z-50"
          >
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted hover:bg-slate-50 hover:text-navy transition-colors block"
                  >
                    <Shield className="w-4 h-4" /> Admin
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted hover:bg-slate-50 hover:text-navy transition-colors block"
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <Link
                  to="/messages"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted hover:bg-slate-50 hover:text-navy transition-colors block"
                >
                  <Mail className="w-4 h-4" /> Messages
                </Link>
                <button
                  onClick={() => { setOpen(false); logout(); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted hover:bg-slate-50 hover:text-navy transition-colors block"
                >
                  <LogIn className="w-4 h-4" /> Login
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Get Started
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileMenu({ user, logout, isAdmin, setMobileOpen }) {
  return (
    <div className="px-4 py-4 space-y-4">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          onClick={() => setMobileOpen(false)}
          className="block px-4 py-3 text-sm font-medium text-muted hover:bg-slate-50 hover:text-navy rounded-xl transition-colors"
        >
          {link.label}
        </Link>
      ))}
      <div className="pt-2 border-t border-slate-100">
        {user ? (
          <>
            <button
              onClick={() => { setMobileOpen(false); logout(); }}
              className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              Logout
            </button>
            <Link
              to="/dashboard"
              className="block px-4 py-3 text-sm text-muted hover:bg-slate-50 hover:text-navy rounded-xl transition-colors"
            >
              Dashboard
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="block px-4 py-3 text-sm text-muted hover:bg-slate-50 hover:text-navy rounded-xl transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="block px-4 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors text-center"
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
