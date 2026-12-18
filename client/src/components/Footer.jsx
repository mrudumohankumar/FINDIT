import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Github, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 md:col-span-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">FINDIT</span>
            </div>
            <p className="text-slate-400 text-sm max-w-xs leading-relaxed">
              Helping people recover lost belongings through an intelligent, secure, and community-driven platform.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Platform</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/browse" className="text-slate-400 hover:text-white transition-colors">Browse Items</Link></li>
              <li><Link to="/how-it-works" className="text-slate-400 hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="#" className="text-slate-400 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="#" className="text-slate-400 hover:text-white transition-colors">Privacy</Link></li>
              <li><Link to="#" className="text-slate-400 hover:text-white transition-colors">Terms</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-indigo-500 transition-colors text-white text-xs">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-indigo-500 transition-colors text-white text-xs">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} FINDIT. All rights reserved.</p>
          <p className="text-xs">Demo data used until real data exists.</p>
        </div>
      </div>
    </footer>
  );
}
