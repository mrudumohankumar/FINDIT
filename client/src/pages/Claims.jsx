import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { ShieldCheck, Clock, FileText, ChevronRight } from 'lucide-react';

const STATUS_CONFIG = {
  pending: { label: 'Pending', variant: 'info' },
  'under-review': { label: 'Under Review', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  completed: { label: 'Completed', variant: 'success' },
};

export default function Claims() {
  const { user, isAdmin } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    try {
      const res = await api.get('/claims');
      setClaims(res.data.claims || []);
    } catch (err) {
      console.error('Claims error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-navy mb-2">Claims</h1>
            <p className="text-muted">
              {isAdmin ? 'Review ownership claims for found items.' : 'Your submitted claims.'}
            </p>
          </div>
        </div>

        {claims.length === 0 ? (
          <EmptyState
            icon="shield"
            title="No claims"
            description="Claims appear here when you submit or receive a claim."
          />
        ) : (
          <div className="space-y-4">
            {claims.map((c) => (
              <ClaimCard key={c._id} claim={c} isAdmin={isAdmin} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ClaimCard({ claim, isAdmin }) {
  const config = STATUS_CONFIG[claim.status] || STATUS_CONFIG.pending;
  return (
    <div className="card p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-navy">{claim.item?.itemName || 'Claimed item'}</h3>
          <p className="text-xs text-muted">{claim.claimant?.fullName || 'Unknown'} is claiming this item</p>
        </div>
        <Badge variant={config.variant}>{config.label}</Badge>
      </div>
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-4">
        <p className="text-sm text-muted mb-2">Reason:</p>
        <p className="text-sm text-text">{claim.reason}</p>
      </div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          <Clock className="w-3 h-3 mr-1" />
          {new Date(claim.createdAt).toLocaleDateString()}
        </span>
        {isAdmin && claim.status === 'pending' && (
          <button className="text-indigo-600 font-semibold hover:text-indigo-700">
            Review <ChevronRight className="w-3 h-3 ml-1" />
          </button>
        )}
      </div>
    </div>
  );
}