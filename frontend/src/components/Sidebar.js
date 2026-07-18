import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChartLineUp, Wallet, TrendUp, TrendDown, ChartPieSlice, CurrencyCircleDollar,
  Bank, Vault, Target, Shield, Buildings, Coins, List, X, Bell, FilePdf,
  ChartBar, Calculator, Receipt, PiggyBank,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const Sidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navGroups = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: ChartLineUp },
        { name: 'Analytics', path: '/analytics', icon: ChartBar },
        { name: 'Transactions', path: '/transactions', icon: Receipt },
      ],
    },
    {
      label: 'Income & Expenses',
      items: [
        { name: 'Income', path: '/income', icon: TrendUp },
        { name: 'Expenses', path: '/expenses', icon: TrendDown },
      ],
    },
    {
      label: 'Investments',
      items: [
        { name: 'Mutual Funds', path: '/mutual-funds', icon: ChartPieSlice },
        { name: 'Stocks', path: '/stocks', icon: CurrencyCircleDollar },
        { name: 'Fixed Deposits', path: '/fd', icon: PiggyBank },
        { name: 'PPF', path: '/ppf', icon: Vault },
        { name: 'Gold', path: '/gold', icon: Coins },
        { name: 'Real Estate', path: '/real-estate', icon: Buildings },
      ],
    },
    {
      label: 'Liabilities & Protection',
      items: [
        { name: 'Loans', path: '/loans', icon: Bank },
        { name: 'Insurance', path: '/insurance', icon: Shield },
      ],
    },
    {
      label: 'Tools',
      items: [
        { name: 'Goals', path: '/goals', icon: Target },
        { name: 'Calculators', path: '/calculators', icon: Calculator },
        { name: 'Reports', path: '/reports', icon: FilePdf },
        { name: 'Notifications', path: '/notifications', icon: Bell },
      ],
    },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsOpen(false)} />}

      <aside className={cn(
        'fixed lg:sticky top-0 h-screen w-64 bg-[#0C1310]/60 backdrop-blur-2xl border-r border-white/5 z-50 transition-transform duration-300 overflow-y-auto',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex flex-col min-h-full p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FBBF24]/10 flex items-center justify-center">
                <Wallet size={24} weight="duotone" className="text-[#FBBF24]" />
              </div>
              <span className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>Wealth</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden text-[#9CA3AF] hover:text-white"><X size={24} /></button>
          </div>

          <nav className="flex-1 space-y-6">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B7280] font-bold mb-2 px-2">{group.label}</p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                          isActive
                            ? 'bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20'
                            : 'text-[#9CA3AF] hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <Icon size={18} weight={isActive ? 'fill' : 'regular'} />
                        <span className="text-sm font-medium">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="pt-6 mt-6 border-t border-white/5">
            <p className="text-xs text-[#6B7280] text-center">© 2026 Wealth Dashboard</p>
          </div>
        </div>
      </aside>

      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-4 right-4 w-14 h-14 bg-[#FBBF24] rounded-full flex items-center justify-center shadow-lg z-30"
        data-testid="mobile-menu-button"
      >
        <List size={24} className="text-[#060908]" />
      </button>
    </>
  );
};

export default Sidebar;
