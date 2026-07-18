import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import axiosInstance from '@/lib/axios';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Heart, TrendUp } from '@phosphor-icons/react';

const COLORS = ['#FBBF24', '#10B981', '#3B82F6', '#F59E0B', '#F43F5E', '#8B5CF6'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const [summary, allocation, transactions, expenseByCategory] = await Promise.all([
        axiosInstance.get('/dashboard/full-summary'),
        axiosInstance.get('/dashboard/asset-allocation'),
        axiosInstance.get('/transactions/all'),
        axiosInstance.get('/dashboard/expense-by-category'),
      ]);
      setData({ summary: summary.data, allocation: allocation.data, transactions: transactions.data, expenseByCategory: expenseByCategory.data });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  const { summary, allocation, transactions, expenseByCategory } = data;

  // Financial Health Score calculation
  const savingsRate = summary.monthly_income > 0 ? ((summary.monthly_income - summary.monthly_expense) / summary.monthly_income * 100) : 0;
  const debtRatio = summary.total_assets > 0 ? (summary.loan_outstanding / summary.total_assets * 100) : 0;
  const investmentRatio = summary.total_assets > 0 ? ((summary.mutual_fund_value + summary.stocks_value) / summary.total_assets * 100) : 0;

  let healthScore = 50;
  if (savingsRate >= 30) healthScore += 20; else if (savingsRate >= 20) healthScore += 15; else if (savingsRate >= 10) healthScore += 10;
  if (debtRatio < 20) healthScore += 15; else if (debtRatio < 40) healthScore += 10; else if (debtRatio < 60) healthScore += 5;
  if (investmentRatio >= 40) healthScore += 15; else if (investmentRatio >= 20) healthScore += 10;
  healthScore = Math.min(100, healthScore);

  const healthColor = healthScore >= 75 ? '#10B981' : healthScore >= 50 ? '#FBBF24' : '#F43F5E';
  const healthLabel = healthScore >= 75 ? 'Excellent' : healthScore >= 50 ? 'Good' : 'Needs Attention';

  // Owner allocation
  const totalInvestment = summary.mutual_fund_value + summary.stocks_value;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0C1310]/90 backdrop-blur-xl border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">{payload[0].name || payload[0].payload.category}</p>
          <p className="text-[#9CA3AF] text-sm tabular-nums">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Analytics</h1>
          <p className="text-[#9CA3AF] mt-2">Deep insights into your financial health</p>
        </div>

        {/* Financial Health Score */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-[#0C1310] border-white/5 p-8 rounded-2xl">
            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32 flex-shrink-0">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.05)" strokeWidth="12" fill="none" />
                  <circle
                    cx="64" cy="64" r="56"
                    stroke={healthColor}
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${(healthScore / 100) * 352} 352`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-4xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{healthScore}</p>
                  <p className="text-xs text-[#9CA3AF]">/ 100</p>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Heart size={24} weight="duotone" style={{ color: healthColor }} />
                  <h2 className="text-2xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>Financial Health Score</h2>
                </div>
                <p className="text-lg mb-4" style={{ color: healthColor }}>{healthLabel}</p>
                <div className="grid grid-cols-3 gap-4">
                  <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Savings Rate</p><p className="text-lg text-white tabular-nums">{savingsRate.toFixed(1)}%</p></div>
                  <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Debt Ratio</p><p className="text-lg text-white tabular-nums">{debtRatio.toFixed(1)}%</p></div>
                  <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Investment Ratio</p><p className="text-lg text-white tabular-nums">{investmentRatio.toFixed(1)}%</p></div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Asset Allocation */}
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <h3 className="text-lg font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>Asset Allocation</h3>
            <div className="h-80">
              {allocation.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={allocation} cx="50%" cy="50%" outerRadius={100} dataKey="value" labelLine={false}>
                      {allocation.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-[#9CA3AF] text-center py-16">No data yet</p>}
            </div>
          </Card>

          {/* Expense by Category */}
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <h3 className="text-lg font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>Monthly Expenses by Category</h3>
            <div className="h-80">
              {expenseByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expenseByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="category" stroke="#9CA3AF" fontSize={10} angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="#9CA3AF" fontSize={12} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="amount" fill="#F43F5E" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-[#9CA3AF] text-center py-16">No expenses recorded this month</p>}
            </div>
          </Card>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><TrendUp size={16} className="text-[#10B981]" /><p className="text-xs text-[#9CA3AF] uppercase tracking-wider">Monthly Income</p></div>
            <p className="text-xl text-white font-medium tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(summary.monthly_income)}</p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-2">Monthly Expense</p>
            <p className="text-xl text-white font-medium tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(summary.monthly_expense)}</p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-2">Total Investments</p>
            <p className="text-xl text-white font-medium tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalInvestment)}</p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-2">Total Transactions</p>
            <p className="text-xl text-white font-medium tabular-nums" style={{ fontFamily: 'Outfit' }}>{transactions.length}</p>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
