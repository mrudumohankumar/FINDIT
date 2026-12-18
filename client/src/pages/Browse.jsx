import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, List, Grid, MapPin, Calendar, ChevronRight } from 'lucide-react';
import api from '../hooks/useApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const CATEGORIES = [
  'Electronics', 'Mobile phones', 'Wallets', 'Documents', 'Bags',
  'Jewelry', 'Keys', 'Clothing', 'Books', 'Accessories', 'Others',
];

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);

  useEffect(() => {
    loadItems();
  }, [query, category, type, page]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('search', query);
      if (category) params.set('category', category);
      params.set('page', page);
      params.set('limit', 20);

      const [lostRes, foundRes] = await Promise.all([
        api.get('/lost', { params }),
        api.get('/found', { params }),
      ]);
      const lost = (lostRes.data.lostItems || []).map(i => ({ ...i, type: 'lost' }));
      const found = (foundRes.data.foundItems || []).map(i => ({ ...i, type: 'found' }));
      setItems([...lost, ...found].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      console.error('Browse load error', err);
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
    setPage(1);
    if (key === 'search') setQuery(value || '');
    if (key === 'category') setCategory(value || '');
    if (key === 'type') setType(value || '');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-navy mb-2">Browse Items</h1>
            <p className="text-muted">Discover lost and found items in your community.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="btn btn-outline flex items-center gap-2"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
            <div className="flex items-center gap-1 border border-slate-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setView('grid')}
                className={`px-4 py-2 text-sm transition-colors ${view === 'grid' ? 'bg-indigo-600 text-white' : 'text-muted hover:bg-slate-100'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-4 py-2 text-sm transition-colors ${view === 'list' ? 'bg-indigo-600 text-white' : 'text-muted hover:bg-slate-100'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-10"
              placeholder="Search for lost phones, wallets, bags..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && updateParam('search', e.target.value)}
            />
            <button
              onClick={() => updateParam('search', query)}
              className="absolute right-3 top-1/2 -translate-y-1/2 btn indigo text-xs px-3"
            >
              Search
            </button>
          </div>
        </div>

        <div className={`mb-8 p-4 rounded-2xl border border-slate-100 bg-white ${filtersOpen ? '' : 'hidden'}`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-navy">Filters</h3>
            <button onClick={() => setFiltersOpen(false)} className="text-sm text-indigo-600">Done</button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="label">Category</label>
              <select
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                className="input w-full"
              >
                <option value="">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Item type</label>
              <select
                value={type}
                onChange={(e) => updateParam('type', e.target.value)}
                className="input w-full"
              >
                <option value="">Lost & Found</option>
                <option value="lost">Lost items</option>
                <option value="found">Found items</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => {
                setQuery(''); setCategory(''); setType('');
                const params = new URLSearchParams();
                setSearchParams(params);
              }}
              className="btn btn-outline text-sm px-4"
            >
              Clear all
            </button>
          </div>
        </div>

  if (loading) return <Loader size="lg" className="mx-auto" />;

        {items.length === 0 ? (
          <EmptyState
            icon="package"
            title="No items found"
            description="Try adjusting your search or filters."
            action={() => {
              setQuery(''); setCategory(''); setType('');
              const params = new URLSearchParams();
              setSearchParams(params);
            }}
            actionLabel="Clear filters"
          />
        ) : (
          <div className={view === 'grid' ? 'grid md:grid-cols-3 lg:grid-cols-4 gap-6' : 'space-y-4'}>
            {items.map((item) => (
              <ItemCard key={item._id} item={item} view={view} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ItemCard({ item, view }) {
  const isFound = item.type === 'found';
  const image = item.images?.[0];
  return (
    <Link to={`/item/${item.type}/${item._id}`} className="group block">
      <div className={`rounded-3xl bg-white border border-slate-100 shadow-soft overflow-hidden transition-all hover:shadow-card ${view === 'list' ? 'flex flex-col md:flex-row' : ''}`}>
        <div className="h-40 md:h-auto md:w-48 bg-slate-100 relative overflow-hidden shrink-0">
          {image ? (
            <img src={image} alt={item.itemName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              <ChevronRight className="w-8 h-8" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant={isFound ? 'success' : 'warning'}>{isFound ? 'Found' : 'Lost'}</Badge>
          </div>
        </div>
        <div className="p-4 flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-navy line-clamp-1">{item.itemName}</h3>
          </div>
          <p className="text-xs text-muted mb-3">{item.category} • {item.location || item.foundLocation || 'Location not specified'}</p>
          <div className="flex items-center gap-2 text-xs text-muted">
            <MapPin className="w-3 h-3" />
            <span>{new Date(item.dateLost || item.foundDate).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}