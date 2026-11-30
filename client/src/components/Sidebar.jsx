import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Mic, ShoppingBag, ReceiptIndianRupee, Store } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/voice', label: 'Voice Bookkeeping', icon: Mic, highlight: true },
    { to: '/list', label: 'Voice Smart List', icon: ShoppingBag },
    { to: '/records', label: 'Records & Ledger', icon: ReceiptIndianRupee },
    { to: '/store', label: 'Store & Inventory', icon: Store },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-cream-300 min-h-[calc(100vh-5rem)] p-4 shrink-0">
        <div className="space-y-1.5 flex-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-dukaan-green text-white shadow-sm'
                    : item.highlight
                    ? 'bg-dukaan-saffron-light text-dukaan-saffron-hover hover:bg-dukaan-saffron-surface border border-dukaan-saffron/20'
                    : 'text-gray-700 hover:bg-cream-100 hover:text-dukaan-green'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : item.highlight ? 'text-dukaan-saffron' : 'text-dukaan-muted'}`} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Voice Tip Box in English */}
        <div className="mt-auto pt-4 border-t border-cream-200 text-xs">
          <div className="p-3.5 bg-cream-50 rounded-2xl border border-cream-200 text-gray-600">
            <p className="font-bold text-dukaan-green mb-1 flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-dukaan-saffron" />
              <span>Voice Tip</span>
            </p>
            <p className="text-[11px] leading-relaxed">
              Tap Voice to speak sales or credit. Your words transcribe in real time with zero manual keyboard entry needed.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-cream-300 shadow-lg px-2 py-2">
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-colors ${
                  isActive ? 'text-dukaan-green bg-dukaan-green-surface' : 'text-gray-500'
                }`
              }
            >
              <item.icon className="w-4 h-4 mb-0.5" />
              <span>{item.label.split(' ')[0]}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
