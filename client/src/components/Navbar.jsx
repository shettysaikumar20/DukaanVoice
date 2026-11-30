import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Mic, ReceiptIndianRupee, Store, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { language, setLanguage } = useLanguage();
  const { storeSettings } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-cream-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-dukaan-green flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-dukaan-saffron animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-dukaan-green font-sans">
                  Dukaan<span className="text-dukaan-saffron">Voice</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-dukaan-green-surface text-dukaan-green px-2 py-0.5 rounded-full border border-dukaan-green/20 hidden sm:inline-block">
                  Voice Bookkeeping
                </span>
              </div>
              <p className="text-[11px] text-dukaan-muted font-medium hidden md:block">
                Speak Your Business. Manage It Smarter.
              </p>
            </div>
          </Link>

          {/* Core Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1 bg-cream-100 p-1.5 rounded-2xl border border-cream-300">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-dukaan-green text-white shadow-sm'
                    : 'text-gray-700 hover:text-dukaan-green hover:bg-cream-200'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/voice"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-dukaan-green text-white shadow-sm'
                    : 'text-gray-700 hover:text-dukaan-green hover:bg-cream-200'
                }`
              }
            >
              <Mic className="w-4 h-4 text-dukaan-saffron" />
              <span>Voice</span>
            </NavLink>

            <NavLink
              to="/records"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-dukaan-green text-white shadow-sm'
                    : 'text-gray-700 hover:text-dukaan-green hover:bg-cream-200'
                }`
              }
            >
              <ReceiptIndianRupee className="w-4 h-4" />
              <span>Records</span>
            </NavLink>

            <NavLink
              to="/store"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-dukaan-green text-white shadow-sm'
                    : 'text-gray-700 hover:text-dukaan-green hover:bg-cream-200'
                }`
              }
            >
              <Store className="w-4 h-4" />
              <span>Store</span>
            </NavLink>

            <a
              href="/DukaanVoice_Pitch_Deck.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-dukaan-saffron-hover hover:bg-dukaan-saffron-light transition-all border border-dukaan-saffron/20 ml-1"
              title="Download Pitch Deck PDF"
            >
              <span>Pitch Deck (PDF)</span>
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/voice"
              className="bg-dukaan-saffron hover:bg-dukaan-saffron-hover text-white text-xs font-bold px-3 py-2 rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors sm:hidden"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Speak</span>
            </Link>

            {/* Store Name */}
            <div className="hidden lg:flex items-center gap-2 bg-cream-100 border border-cream-200 px-3 py-1.5 rounded-xl text-xs font-bold text-dukaan-green">
              <Store className="w-3.5 h-3.5 text-dukaan-saffron" />
              <span className="truncate max-w-[140px]">{storeSettings.store_name}</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
