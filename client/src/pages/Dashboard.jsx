import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import {
  LayoutDashboard, FilePlus, FileCheck, Clock, Bell, Shield, Mail, User,
  TrendingUp, CheckCircle, AlertCircle, Phone, MapPin, Compass, List, Target, LogOut, Menu
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { CardHeader, CardBody, CardFooter } from '../components/Card';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import { motion } from 'framer-motion';
import EmptyState from '../components/EmptyState';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [matches, setMatches] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      const [lostRes, foundRes, matchRes, notifRes] = await Promise.all([
        api.get('/lost/me'),
        api.get('/found/me'),
        api.get('/matches'),
        api.get('/notifications?unreadOnly=true'),
      ]);
      setLostReports(lostRes.data.lostItems || []);
      setFoundReports(foundRes.data.foundItems || []);
      setMatches(matchRes.data.matches || []);
      setNotifications(notifRes.data.notifications || []);
    } catch (err) {
      console.error('Dashboard load error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DashboardSidebar user={user} />
      <div className="flex-1 overflow-y-auto bg-background p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Total Lost Reports', value: lostReports.length, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
              { label: 'Total Found Reports', value: foundReports.length, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
              { label: 'Possible Matches', value: matches.length, icon: Clock, color: 'text-indigo-500', bg: 'bg-indigo-50' },
              { label: 'Items Recovered', value: lostReports.filter(l => l.status === 'recovered').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-2xl ${s.bg} flex items-center justify-center`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-navy">{s.value}</div>
                    <div className="text-xs text-muted">{s.label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <QuickAction icon={FilePlus} label="Report Lost Item" onClick={() => navigate('/report/lost')} />
            <QuickAction icon={FileCheck} label="Report Found Item" onClick={() => navigate('/report/found')} />
            <QuickAction icon={Compass} label="Browse Items" onClick={() => navigate('/browse')} />
            <QuickAction icon={Clock} label="Check Matches" onClick={() => navigate('/matches')} />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <section className="card">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-navy">Recent Reports</h2>
                  <Link to="/my-reports" className="text-sm text-indigo-600 hover:text-indigo-700">View all</Link>
                </CardHeader>
                <CardBody className="p-0">
                  {lostReports.length > 0 ? (
                    <div className="divide-y divide-slate-50">
                      {lostReports.slice(0, 5).map((r) => (
                        <ReportRow key={r._id} item={r} type="lost" />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="package" title="No lost reports yet" description="Report your first lost item to get started." action={() => navigate('/report/lost')} actionLabel="Report Lost Item" />
                  )}
                </CardBody>
              </section>

              <section className="card">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-navy">Recent Found Reports</h2>
                  <Link to="/my-reports" className="text-sm text-indigo-600 hover:text-indigo-700">View all</Link>
                </CardHeader>
                <CardBody className="p-0">
                  {foundReports.length > 0 ? (
                    <div className="divide-y divide-slate-50">
                      {foundReports.slice(0, 5).map((r) => (
                        <ReportRow key={r._id} item={r} type="found" />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="package" title="No found reports yet" description="Report items you've found to help others." action={() => navigate('/report/found')} actionLabel="Report Found Item" />
                  )}
                </CardBody>
              </section>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <section className="card">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-navy">Possible Matches</h2>
                  <Link to="/matches" className="text-sm text-indigo-600 hover:text-indigo-700">View all</Link>
                </CardHeader>
                <CardBody className="p-0">
                  {matches.length > 0 ? (
                    <div className="divide-y divide-slate-50">
                      {matches.slice(0, 5).map((m) => (
                        <MatchRow key={m._id} match={m} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="target" title="No matches yet" description="Matches appear when found items resemble your lost reports." />
                  )}
                </CardBody>
              </section>

              <section className="card">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-navy">Recent Notifications</h2>
                </CardHeader>
                <CardBody className="p-0">
                  {notifications.length > 0 ? (
                    <div className="divide-y divide-slate-50">
                      {notifications.slice(0, 5).map((n) => (
                        <NotificationRow key={n._id} n={n} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="bell" title="No notifications" description="You'll be notified about matches and messages here." />
                  )}
                </CardBody>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSidebar({ user }) {
  const { logout } = useAuth();
  const items = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/report/lost', label: 'Report Lost', icon: FilePlus },
    { to: '/report/found', label: 'Report Found', icon: FileCheck },
    { to: '/browse', label: 'Browse Items', icon: Compass },
    { to: '/my-reports', label: 'My Reports', icon: List },
    { to: '/matches', label: 'Possible Matches', icon: Clock },
    { to: '/messages', label: 'Messages', icon: Mail },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Shield },
  ];
  return (
    <aside className="hidden lg:flex lg:w-64 flex-col border-r border-slate-100 bg-white">
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">F</span>
          </div>
          <span className="font-display font-bold text-lg text-navy">FINDIT</span>
        </div>
      </div>
      <div className="p-3 space-y-1">
        {items.map((i) => {
        const isActive = typeof window !== 'undefined' && window.location.pathname === i.to;
        return (
          <Link
            key={i.to}
            to={i.to}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
              isActive ? 'bg-indigo-50 text-indigo-700' : 'text-muted hover:bg-slate-50 hover:text-navy'
            }`}
          >
            <Icon className={`w-5 h-5 text-slate-400 ${isActive ? 'text-indigo-700' : ''}`} />
            {i.label}
          </Link>
        );
      })}
      </div>
      <div className="mt-auto p-4 border-t border-slate-50">
        <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-2xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors" onClick={async () => { await logout(); window.location.href = '/login'; }}>
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
}

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      className="card p-6 cursor-pointer hover:bg-indigo-50/50 transition-colors"
    >
      <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-navy">{label}</h3>
    </div>
  );
}

function ReportRow({ item, type }) {
  const isFound = type === 'found';
  return (
    <Link to={`/item/${type}/${item._id}`} className="block">
      <div className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
          <WatchIcon className="w-5 h-5 text-slate-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-navy truncate">{item.itemName}</h4>
          <p className="text-xs text-muted truncate">{item.category} • {item.location || 'Location not specified'}</p>
        </div>
        <Badge variant={isFound ? 'success' : 'warning'}>{isFound ? 'Found' : 'Lost'}</Badge>
      </div>
    </Link>
  );
}

function MatchRow({ match }) {
  return (
    <div className="p-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
        <Clock className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-navy">{match.score}% Match</h4>
        <p className="text-xs text-muted">{match.reasons?.slice(0, 2).join(', ') || 'Item details match'}</p>
      </div>
      <Button variant="outline" size="sm" className="h-8 px-3">View</Button>
    </div>
  );
}

function NotificationRow({ n }) {
  return (
    <div className="p-4 flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mt-0.5">
        <Bell className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-navy">{n.title}</h4>
        <p className="text-xs text-muted">{n.message}</p>
      </div>
    </div>
  );
}

function WatchIcon({ className }) { return <Watch className={className} />; }