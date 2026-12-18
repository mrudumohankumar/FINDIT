import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { Clock, Watch, MapPin, ChevronRight } from 'lucide-react';

export default function Matches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');

  useEffect(() => {
    loadMatches();
  }, [statusFilter]);

  const loadMatches = async () => {
    try {
      const res = await api.get('/matches', { params: { status: statusFilter } });
      setMatches(res.data.matches || []);
    } catch (err) {
      console.error('Matches load error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-navy mb-2">Possible Matches</h1>
            <p className="text-muted">Smart matches between your lost reports and found items.</p>
          </div>
          <div className="flex gap-3">
            {['pending', 'reviewed', 'dismissed', 'completed'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-muted hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {matches.length === 0 ? (
          <EmptyState
            icon="target"
            title="No matches"
            description="Matches appear when found items resemble your lost reports."
          />
        ) : (
          <div className="space-y-4">
            {matches.map((m) => (
              <MatchCard key={m._id} match={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MatchCard({ match }) {
  const lost = match.lostItem;
  const found = match.foundItem;
  return (
    <Link to={`/item/found/${found._id}`} className="block">
      <div className="card p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-semibold text-navy">{lost.itemName}</h3>
            <p className="text-xs text-muted">Lost • {lost.category}</p>
          </div>
          <Badge variant="info">{match.score}% match</Badge>
        </div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Watch className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-muted">{lost.category}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-muted">{lost.location || found.foundLocation || 'Location'}</span>
          </div>
        </div>
        <div className="bg-slate-50 p-3 rounded-xl mb-4">
          <p className="text-xs font-semibold text-navy mb-1">Why this matches:</p>
          <p className="text-xs text-muted line-clamp-2">{match.reasons?.join(', ') || 'Similar item details'}</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">Found: {found.itemName}</p>
          <span className="text-xs font-semibold text-indigo-600">View details <ChevronRight className="w-3 h-3 ml-1" /></span>
        </div>
      </div>
    </Link>
  );
}