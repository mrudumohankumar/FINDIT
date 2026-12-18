import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, Smartphone, Backpack, Key, Wallet, Headphones, Watch,
  Shield, Users, Target, ArrowRight, CheckCircle
} from 'lucide-react';
import Button from '../components/Button';

const STATS = [
  { label: 'Items Reported', value: '10k+', demo: true },
  { label: 'Items Recovered', value: '2.5k+', demo: true },
  { label: 'Community Members', value: '8k+', demo: true },
  { label: 'Successful Matches', value: '1.8k+', demo: true },
];

const HOW_IT_WORKS = [
  { step: 1, title: 'Report an item', desc: 'Share details and photos of your lost or found item in under a minute.' },
  { step: 2, title: 'Discover matches', desc: 'Our smart engine finds possible matches based on category, description, and location.' },
  { step: 3, title: 'Connect securely', desc: 'Chat in-app without sharing personal contact info until you are ready.' },
  { step: 4, title: 'Get it back', desc: 'Verify ownership and complete a safe, verified return.' },
];

const CATEGORIES = [
  { name: 'Electronics', icon: Watch },
  { name: 'Wallets', icon: Wallet },
  { name: 'Documents', icon: Watch },
  { name: 'Bags', icon: Backpack },
  { name: 'Keys', icon: Key },
  { name: 'Clothing', icon: Watch },
];

const RECENT_ITEMS = [
  { id: 1, name: 'Black Samsung Smartphone', category: 'Mobile Phones', type: 'lost', location: 'Campus Library', time: '2 hours ago' },
  { id: 2, name: 'Brown Leather Wallet', category: 'Wallets', type: 'found', location: 'Cafeteria', time: '5 hours ago' },
  { id: 3, name: 'Nike Backpack', category: 'Bags', type: 'lost', location: 'Student Center', time: '1 day ago' },
  { id: 4, name: 'University ID Card', category: 'Documents', type: 'found', location: 'Main Hall', time: '1 day ago' },
];

const TESTIMONIALS = [
  { name: 'Alex R.', role: 'University Student', text: "I lost my wallet on campus. Someone found it and messaged me through FINDIT. Got it back the same day!", rating: 5 },
  { name: 'Sam K.', role: 'Office Employee', text: "Found a set of keys near the elevator. Posted it on FINDIT and the owner claimed it within hours.", rating: 5 },
];

export default function Landing() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    window.location.href = `/browse?search=${encodeURIComponent(searchQuery)}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <span className="font-display font-bold text-xl text-navy tracking-tight">FINDIT</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/browse" className="text-sm font-medium text-muted hover:text-navy transition-colors">Browse Items</Link>
              <Link to="/how-it-works" className="text-sm font-medium text-muted hover:text-navy transition-colors">How It Works</Link>
              <Link to="/about" className="text-sm font-medium text-muted hover:text-navy transition-colors">About Us</Link>
              <Link to="/login" className="text-sm font-medium text-muted hover:text-navy transition-colors">Login</Link>
              <Link to="/register" className="btn indigo px-5 py-2.5">Get Started</Link>
            </div>
          </div>
        </div>
      </nav>
      {/* Hero */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-[float_6s_ease-in-out_infinite]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-violet-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-[float_6s_ease-in-out_infinite]" style={{ animationDelay: '-2s' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-100">
                <Shield className="w-3 h-3" /> Verified Returns
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-navy leading-tight text-balance">
                Lost something? Let's bring it home.
              </h1>
              <p className="text-lg text-muted max-w-md leading-relaxed">
                Your missing belongings deserve another chance. Connect with your community,
                discover possible matches, and reunite with what matters.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={handleSearch} className="btn btn-primary flex-1 sm:flex-auto">
                  <Search className="w-4 h-4 mr-2" /> Report a Lost Item
                </button>
                <Link to="/browse" className="btn btn-outline flex-1 sm:flex-auto">
                  Explore Found Items
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="relative"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-[2rem] blur-xl opacity-50 animate-[float_6s_ease-in-out_infinite]" />
                <div className="relative grid grid-cols-2 gap-4 p-4">
                  {[Smartphone, Backpack, Key, Wallet, Headphones, Watch].map((Icon, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ y: -5 }}
                      className="w-full h-24 rounded-2xl bg-white shadow-soft flex items-center justify-center border border-slate-100 hover:shadow-card transition-all"
                    >
                      <Icon className="w-8 h-8 text-navy" />
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-6 left-4 flex items-center gap-3 px-4 py-2 bg-white rounded-2xl shadow-card border border-slate-100 animate-[fade-in_0.5s_ease-out_forwards]" style={{ animationDelay: '1.2s' }}>
                <Search className="w-4 h-4 text-indigo-500" />
                <span className="text-sm text-muted">Search lost phones, wallets, bags...</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* Search bar section */}
      <section className="py-16 bg-slate-50 border-y border-slate-100">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearch} className="relative">
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                className="input flex-1"
                placeholder="Search for lost phones, wallets, bags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary px-8">
                Search <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Connects to live backend API.
            </p>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -5 }}
                className="p-6 rounded-3xl bg-slate-50 border border-slate-100"
              >
                <div className="text-3xl font-display font-bold text-navy">{stat.value}</div>
                <div className="text-sm text-muted">{stat.label}</div>
                {stat.demo && <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">demo</div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-navy mb-4">How it works</h2>
            <p className="text-muted max-w-xl mx-auto">Simple steps to reunite with your belongings.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <motion.div
                key={item.step}
                whileHover={{ y: -5 }}
                className="p-8 rounded-3xl bg-white border border-slate-100 shadow-soft"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 font-bold">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-navy mb-3">{item.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* Categories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-display font-bold text-navy">Featured Categories</h2>
              <p className="text-muted">Explore items by category.</p>
            </div>
            <Link to="/browse" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/browse?category=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-indigo-50 hover:border-indigo-100 transition-all group"
              >
                <cat.icon className="w-6 h-6 text-indigo-500 group-hover:text-indigo-600 transition-colors" />
                <span className="text-sm font-medium text-navy">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {/* Recent items */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-display font-bold text-navy">Recently Reported</h2>
              <p className="text-muted">Latest activity from the community.</p>
            </div>
            <Link to="/browse" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Browse all</Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {RECENT_ITEMS.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>
      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-navy">Community Stories</h2>
            <p className="text-muted max-w-xl mx-auto">Hear from people who reunited with their belongings.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {TESTIMONIALS.map((t) => (
              <motion.div key={t.name} whileHover={{ y: -5 }} className="p-8 rounded-3xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-yellow-400 mb-4">
                  {[1,2,3,4,5].map((i) => <Star key={i} filled={i <= t.rating} />)}
                </div>
                <p className="text-muted italic text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-indigo-700">{t.name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-navy">{t.name}</div>
                    <div className="text-xs text-muted">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-12 text-center text-xs text-slate-400 uppercase tracking-wider">
            Demo testimonials — real stories appear as users join.
          </p>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-navy text-slate-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-xs">F</span>
              </div>
              <span className="font-display font-bold text-lg text-white tracking-tight">FINDIT</span>
            </div>
            <p className="text-sm text-slate-500">
              Lost something? Let's bring it home. &copy; {new Date().getFullYear()} FINDIT
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ItemCard({ item }) {
  const isFound = item.type === 'found';
  return (
    <Link to={`/item/${item.type}/${item.id}`} className="group block">
      <div className="rounded-3xl bg-white border border-slate-100 shadow-soft overflow-hidden transition-all hover:shadow-card">
        <div className="h-32 bg-slate-100 relative overflow-hidden">
          <div className="absolute top-3 left-3">
            <StatusBadge variant={isFound ? 'success' : 'warning'}>{isFound ? 'Found' : 'Lost'}</StatusBadge>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Watch className="w-10 h-10 text-slate-400" />
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-navy line-clamp-1">{item.name}</h3>
          <p className="text-xs text-muted mb-3">{item.category} • {item.location}</p>
          <div className="flex items-center gap-2 text-xs text-muted">
            <ClockIcon className="w-3 h-3" /> {item.time}
          </div>
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({ children, variant = 'info' }) {
  const variants = {
    success: 'bg-emerald-50/100 text-emerald-700 border-emerald-100',
    warning: 'bg-amber-50/100 text-amber-700 border-amber-100',
    error: 'bg-red-50/100 text-red-700 border-red-100',
    info: 'bg-indigo-50/100 text-indigo-700 border-indigo-100',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${variants[variant]}`}>
      {children}
    </span>
  );
}

function ClockIcon({ className }) { return <Watch className={className} />; }

function Star({ filled }) {
  return (
    <svg
      className={`w-3 h-3 ${filled ? 'fill-yellow-400' : 'text-slate-300'}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.417 3.967 1.481-8.279-6.064-5.828 8.331-1.151z" />
    </svg>
  );
}