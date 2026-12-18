import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { Bell, ChevronRight, Clock } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications?unreadOnly=true');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Notifications error', err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      loadNotifications();
    } catch (err) {
      console.error('Mark read error', err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      loadNotifications();
    } catch (err) {
      console.error('Mark all read error', err);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-navy mb-2">Notifications</h1>
            <p className="text-muted">Stay updated on matches and activity.</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold">
              Mark all as read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon="bell"
            title="No notifications"
            description="You'll be notified about matches and activity here."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`card p-4 flex items-start gap-3 transition-colors hover:border-indigo-200 ${!n.read ? 'border-indigo-100 bg-indigo-50' : ''}`}
                onClick={() => markRead(n._id)}
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 mt-0.5 shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-navy">{n.title}</h4>
                  <p className="text-sm text-muted line-clamp-2">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}