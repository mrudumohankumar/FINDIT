import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import {
  Shield, Users, FileText, Clock, CheckCircle, AlertCircle,
  Navigate, Check
} from 'lucide-react';
import EmptyState from '../components/EmptyState';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Overview', icon: Shield },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/claims', label: 'Claims', icon: Clock },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, usersRes, lostRes, foundRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/lost'),
        api.get('/found'),
      ]);
      setStats(statsRes.data.stats || {});
      setUsers(usersRes.data.users || []);
      setLostReports(lostRes.data.lostItems || []);
      setFoundReports(foundRes.data.foundItems || []);
    } catch (err) {
      console.error('Admin load error', err);
    } finally {
      setLoading(false);
    }
  };

  const suspendUser = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/suspend`);
      loadDashboard();
    } catch (err) {
      console.error('Suspend error', err);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="space-y-2">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.label.toLowerCase().replace(' ', '-');
                return (
                  <button
                    key={item.to}
                    onClick={() => setActiveTab(item.label.toLowerCase().replace(' ', '-'))}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                      active ? 'bg-indigo-600 text-white shadow-glow' : 'text-muted hover:bg-slate-50 hover:text-navy'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="flex-1">
            {activeTab === 'overview' && <AdminOverview stats={stats} lostReports={lostReports} foundReports={foundReports} />}
            {activeTab === 'users' && <AdminUsers users={users} onSuspend={suspendUser} />}
            {activeTab === 'reports' && <AdminReports lostReports={lostReports} foundReports={foundReports} />}
            {activeTab === 'claims' && <AdminClaims />}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminOverview({ stats, lostReports, foundReports }) {
  const totalUsers = stats.totalUsers || 0;
  const totalReports = stats.totalReports || 0;
  const recoveryRate = stats.recoveryRate || 0;
  const totalMatches = stats.totalMatches || 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={totalUsers} icon={<Users className="w-5 h-5" />} color="text-indigo-500" />
        <StatCard title="Total Reports" value={totalReports} icon={<FileText className="w-5 h-5" />} color="text-indigo-500" />
        <StatCard title="Recovery Rate" value={`${recoveryRate}%`} icon={<CheckCircle className="w-5 h-5" />} color="text-emerald-500" />
        <StatCard title="Total Matches" value={totalMatches} icon={<Clock className="w-5 h-5" />} color="text-violet-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-navy mb-4">Recent Lost Reports</h3>
          <div className="space-y-3">
            {lostReports.slice(0, 8).map((r) => (
              <div key={r._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy truncate">{r.itemName}</p>
                  <p className="text-xs text-muted">{r.category}</p>
                </div>
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded">Lost</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-navy mb-4">Recent Found Reports</h3>
          <div className="space-y-3">
            {foundReports.slice(0, 8).map((r) => (
              <div key={r._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy truncate">{r.itemName}</p>
                  <p className="text-xs text-muted">{r.category}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Found</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <p className="text-2xl font-bold text-navy">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-indigo-600">
          {icon}
        </div>
      </div>
    </div>
  );
}

function AdminUsers({ users, onSuspend }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Users</h2>
      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-6 py-3 text-xs font-semibold text-navy">Name</th>
              <th className="px-6 py-3 text-xs font-semibold text-navy">Email</th>
              <th className="px-6 py-3 text-xs font-semibold text-navy">Role</th>
              <th className="px-6 py-3 text-xs font-semibold text-navy">Status</th>
              <th className="px-6 py-3 text-xs font-semibold text-navy">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3 text-sm text-text">{u.fullName}</td>
                <td className="px-6 py-3 text-sm text-muted">{u.email}</td>
                <td className="px-6 py-3 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                  }`}>{u.role}</span>
                </td>
                <td className="px-6 py-3 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    u.isSuspended ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>{u.isSuspended ? 'Suspended' : 'Active'}</span>
                </td>
                <td className="px-6 py-3">
                  <button
                    onClick={() => onSuspend(u._id)}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    {u.isSuspended ? 'Activate' : 'Suspend'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminReports({ lostReports, foundReports }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">All Reports</h2>
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="card">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-navy">Lost Reports ({lostReports.length})</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {lostReports.slice(0, 10).map((r) => (
              <div key={r._id} className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy truncate">{r.itemName}</p>
                  <p className="text-xs text-muted">{r.reporter?.fullName || 'Unknown'}</p>
                </div>
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-navy">Found Reports ({foundReports.length})</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {foundReports.slice(0, 10).map((r) => (
              <div key={r._id} className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy truncate">{r.itemName}</p>
                  <p className="text-xs text-muted">{r.finder?.fullName || 'Unknown'}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminClaims() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Claims Management</h2>
      <div className="card p-8 text-center">
        <Shield className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-navy mb-2">Claims</h3>
        <p className="text-muted text-sm">Review and manage ownership claims for found items.</p>
      </div>
    </div>
  );
}
