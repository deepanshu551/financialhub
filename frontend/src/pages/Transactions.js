import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { TrendUp, TrendDown, ChartPieSlice, MagnifyingGlass } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => { fetchTransactions(); }, []);

  const fetchTransactions = async () => {
    try { const { data } = await axiosInstance.get('/transactions/all'); setTransactions(data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const filtered = transactions.filter(t => {
    if (typeFilter !== 'All' && t.type !== typeFilter.toLowerCase()) return false;
    if (search && !t.description.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalInvestment = transactions.filter(t => t.type === 'investment').reduce((s, t) => s + t.amount, 0);

  const iconFor = (type) => type === 'income' ? { icon: TrendUp, color: '#10B981' } : type === 'expense' ? { icon: TrendDown, color: '#F43F5E' } : { icon: ChartPieSlice, color: '#FBBF24' };

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Transaction History</h1>
          <p className="text-[#9CA3AF] mt-2">Unified view of all your financial activity</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Income</p><p className="text-2xl font-light text-[#10B981] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalIncome)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Expenses</p><p className="text-2xl font-light text-[#F43F5E] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalExpense)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Investments</p><p className="text-2xl font-light text-[#FBBF24] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalInvestment)}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions..." data-testid="transactions-search" className="bg-[#060908] border-white/5 text-white pl-10" />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger data-testid="transactions-type-filter" className="bg-[#060908] border-white/5 text-white w-full md:w-48"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                {['All', 'Income', 'Expense', 'Investment'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            {filtered.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No transactions found</p> :
              filtered.map((t, i) => {
                const { icon: Icon, color } = iconFor(t.type);
                return (
                  <motion.div key={t.id + '-' + i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="flex items-center justify-between p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors" data-testid={`transaction-item-${i}`}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}><Icon size={20} weight="bold" style={{ color }} /></div>
                      <div>
                        <p className="text-white font-medium">{t.description}</p>
                        <p className="text-[#9CA3AF] text-xs">{t.category} • <span className="capitalize">{t.type}</span></p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium tabular-nums" style={{ color: t.type === 'income' ? '#10B981' : t.type === 'expense' ? '#F43F5E' : '#FFFFFF' }}>
                        {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}{formatCurrency(t.amount)}
                      </p>
                      <p className="text-[#6B7280] text-xs">{formatDate(t.date)}</p>
                    </div>
                  </motion.div>
                );
              })
            }
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Transactions;
