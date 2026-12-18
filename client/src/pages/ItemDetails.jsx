import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { Mail, Phone, MessageCircle, ShieldCheck, Info, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ItemDetails() {
  const { type, id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimReason, setClaimReason] = useState('');
  const [claimIdentifying, setClaimIdentifying] = useState('');

  useEffect(() => {
    loadItem();
  }, [type, id]);

  const loadItem = async () => {
    try {
      const endpoint = type === 'lost' ? '/lost' : '/found';
      const res = await api.get(`${endpoint}/${id}`);
      const data = type === 'lost' ? res.data.lostItem : res.data.foundItem;
      setItem(data);
    } catch (err) {
      console.error('Item load error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (type !== 'found') {
      toast.error('Claims can only be made on found items');
      return;
    }
    if (!claimReason.trim()) {
      toast.error('Please provide a reason for your claim');
      return;
    }
    setClaimSubmitting(true);
    try {
      await api.post('/claims', {
        item: id,
        reason: claimReason,
        identifyingInfo: claimIdentifying,
        evidence: [],
      });
      toast.success('Claim submitted successfully!');
      setClaimOpen(false);
      setClaimReason('');
      setClaimIdentifying('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setClaimSubmitting(false);
    }
  };

  const handleContact = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const owner = item[type === 'lost' ? 'reporter' : 'finder'];
    const ownerId = typeof owner === 'object' ? owner._id : owner;
    try {
      const res = await api.post('/messages/conversation', {
        participantId: ownerId,
        relatedItem: id,
        relatedItemModel: type.charAt(0).toUpperCase() + type.slice(1),
      });
      toast.success('Conversation started!');
      navigate('/messages');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start conversation');
    }
  };

  if (loading) return <Loader size="lg" className="mx-auto" />;
  if (!item) return <EmptyState title="Item not found" description="This item may have been removed." />;

  const isFound = type === 'found';
  const owner = item[type === 'lost' ? 'reporter' : 'finder'];
  const ownerName = typeof owner === 'object' ? owner.fullName : 'Community member';

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to={`/browse?type=${type}`} className="flex items-center gap-2 text-muted hover:text-navy mb-6">
            <span className="w-4 h-4 text-slate-400">←</span> Browse
          </Link>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative h-80 rounded-3xl bg-slate-100 overflow-hidden">
              {item.images?.[0] ? (
                <img src={item.images[0]} alt={item.itemName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Info className="w-10 h-10" />
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="flex items-start justify-between gap-3 mb-2">
              <Badge variant={isFound ? 'success' : 'warning'}>{isFound ? 'Found' : 'Lost'}</Badge>
              <span className="text-xs font-semibold text-navy">{item.status}</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-navy">{item.itemName}</h1>
            <p className="text-muted text-sm">{item.category}</p>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-muted mb-2">Description</p>
                <p className="text-sm text-text">{item.description}</p>
              </div>
              {item.brand && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-semibold text-muted uppercase">Brand</span>
                  <span className="text-sm text-text">{item.brand}</span>
                </div>
              )}
              {item.color && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs font-semibold text-muted uppercase">Color</span>
                  <span className="text-sm text-text">{item.color}</span>
                </div>
              )}
              {item.location || item.foundLocation && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="w-4 h-4 text-slate-400">📍</span>
                  <span className="text-sm text-text">{item.location || item.foundLocation}</span>
                </div>
              )}
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="w-4 h-4 text-slate-400">📅</span>
                <span className="text-sm text-text">{new Date(item.dateLost || item.foundDate).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-100 bg-white">
              <p className="text-xs font-semibold text-muted uppercase mb-3">Reported by</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-indigo-700">{ownerName.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy">{ownerName}</p>
                  <p className="text-xs text-muted">Community member</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {isAuthenticated ? (
                isFound ? (
                  <button
                    onClick={() => setClaimOpen(true)}
                    className="w-full btn-indigo py-3"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" /> Claim this item
                  </button>
                ) : (
                  <button
                    onClick={handleContact}
                    className="w-full btn-indigo py-3"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" /> Contact reporter
                  </button>
                )
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-center text-muted">
                    Please <Link to="/login" className="text-indigo-600 font-semibold">sign in</Link> to contact or claim.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {claimOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-card">
            <h2 className="text-xl font-display font-bold text-navy mb-4">Submit a claim</h2>
            <p className="text-muted text-sm mb-6">
              Explain why you believe this item belongs to you.
            </p>
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="label">Why do you believe this item belongs to you?</label>
                <textarea
                  value={claimReason}
                  onChange={(e) => setClaimReason(e.target.value)}
                  rows={4}
                  className="input"
                  placeholder="Describe identifying features, where you lost it, etc..."
                />
              </div>
              <div>
                <label className="label">Additional identifying information (optional)</label>
                <textarea
                  value={claimIdentifying}
                  onChange={(e) => setClaimIdentifying(e.target.value)}
                  rows={3}
                  className="input"
                  placeholder="Keep one detail private for verification..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setClaimOpen(false)}
                  className="flex-1 btn outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={claimSubmitting}
                  className="flex-1 btn-indigo"
                >
                  {claimSubmitting ? 'Submitting...' : 'Submit claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
