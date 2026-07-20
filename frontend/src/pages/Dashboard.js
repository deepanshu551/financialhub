import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import MetricCard from '@/components/cards/MetricCard';
import NetWorthChart from '@/components/charts/NetWorthChart';
import AssetAllocationChart from '@/components/charts/AssetAllocationChart';
import ExpenseChart from '@/components/charts/ExpenseChart';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Wallet,
  TrendUp,
  TrendDown,
  CurrencyCircleDollar,
  ChartPieSlice,
  Bank,
  Vault,
  Buildings,
  Coins,
  Plus,
} from '@phosphor-icons/react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [expenseByCategory, setExpenseByCategory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock data for charts
  const netWorthData = [
    { month: 'Jan', value: 5000000 },
    { month: 'Feb', value: 5200000 },
    { month: 'Mar', value: 5100000 },
    { month: 'Apr', value: 5400000 },
    { month: 'May', value: 5600000 },
    { month: 'Jun', value: 5800000 },
  ];

  const assetAllocationData = [
    { name: 'Mutual Funds', value: 2500000, percentage: 43 },
    { name: 'Stocks', value: 1800000, percentage: 31 },
    { name: 'Fixed Deposits', value: 1000000, percentage: 17 },
    { name: 'PPF', value: 300000, percentage: 5 },
    { name: 'Gold', value: 200000, percentage: 4 },
  ];

  const recentTransactions = [
    { id: 1, type: 'expense', description: 'Grocery Shopping', amount: 5000, date: new Date(), category: 'Food' },
    { id: 2, type: 'income', description: 'Salary Credit', amount: 150000, date: new Date(), category: 'Salary' },
    { id: 3, type: 'expense', description: 'Electric Bill', amount: 3000, date: new Date(), category: 'Bills' },
    { id: 4, type: 'investment', description: 'SIP - HDFC Equity Fund', amount: 10000, date: new Date(), category: 'Mutual Fund' },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, expenseRes] = await Promise.all([
        axiosInstance.get('/dashboard/full-summary'),
        axiosInstance.get('/dashboard/expense-by-category'),
      ]);
      setSummary(summaryRes.data);
      setExpenseByCategory(expenseRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Hero Net Worth Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card
            data-testid="net-worth-card"
            className="col-span-full bg-gradient-to-br from-[#0C1310] to-[#0C1310] border-white/5 p-8 rounded-3xl relative overflow-hidden"
            style={{
              backgroundImage: 'url(https://images.pexels.com/photos/2439928/pexels-photo-2439928.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundBlendMode: 'overlay',
            }}
          >
            <div className="absolute inset-0 bg-[#060908]/80 backdrop-blur-sm"></div>
            <div className="relative z-10">
              <p className="text-[#9CA3AF] text-sm uppercase tracking-[0.2em] font-bold mb-4">
                Total Net Worth
              </p>
              <h1
                className="text-6xl font-light tracking-tight text-white mb-4 tabular-nums"
                style={{ fontFamily: 'Outfit' }}
                data-testid="net-worth-value"
              >
                {formatCurrency(summary?.net_worth || 5800000)}
              </h1>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/20 px-4 py-2 rounded-lg">
                  <TrendUp size={20} weight="bold" className="text-[#10B981]" />
                  <span className="text-[#10B981] font-medium tabular-nums">
                    {formatCurrency(summary?.todays_gain || 45000)}
                  </span>
                </div>
                <span className="text-[#9CA3AF] text-sm">Today's Gain</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Monthly Income"
            value={summary?.monthly_income || 0}
            change={5.2}
            changeType="positive"
            icon={TrendUp}
            index={0}
          />
          <MetricCard
            title="Monthly Expense"
            value={summary?.monthly_expense || 0}
            change={2.1}
            changeType="negative"
            icon={TrendDown}
            index={1}
          />
          <MetricCard
            title="Mutual Funds"
            value={summary?.mutual_fund_value || 0}
            change={8.5}
            changeType="positive"
            icon={ChartPieSlice}
            index={2}
          />
          <MetricCard
            title="Stocks"
            value={summary?.stocks_value || 0}
            change={12.3}
            changeType="positive"
            icon={CurrencyCircleDollar}
            index={3}
          />
          <MetricCard
            title="Fixed Deposits"
            value={summary?.fd_value || 0}
            icon={Bank}
            index={4}
          />
          <MetricCard
            title="PPF"
            value={summary?.ppf_value || 0}
            icon={Vault}
            index={5}
          />
          <MetricCard
            title="Real Estate"
            value={summary?.real_estate_value || 0}
            icon={Buildings}
            index={6}
          />
          <MetricCard
            title="Gold"
            value={summary?.gold_value || 0}
            icon={Coins}
            index={7}
          />
          {summary?.loan_outstanding > 0 && (
            <MetricCard
              title="Loan Outstanding"
              value={summary.loan_outstanding}
              icon={TrendDown}
              index={8}
            />
          )}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Net Worth Chart */}
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <div className="mb-4">
              <h3 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>
                Net Worth History
              </h3>
              <p className="text-[#9CA3AF] text-sm mt-1">Last 6 months</p>
            </div>
            <div className="h-80">
              <NetWorthChart data={netWorthData} />
            </div>
          </Card>

          {/* Asset Allocation Chart */}
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <div className="mb-4">
              <h3 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>
                Asset Allocation
              </h3>
              <p className="text-[#9CA3AF] text-sm mt-1">Current distribution</p>
            </div>
            <div className="h-80">
              <AssetAllocationChart data={assetAllocationData} />
            </div>
          </Card>

          {/* Expense by Category Chart */}
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl lg:col-span-2">
            <div className="mb-4">
              <h3 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>
                Monthly Expenses
              </h3>
              <p className="text-[#9CA3AF] text-sm mt-1">Breakdown by category</p>
            </div>
            <div className="h-80">
              <ExpenseChart data={expenseByCategory.length > 0 ? expenseByCategory : [
                { category: 'Food', amount: 15000 },
                { category: 'Travel', amount: 8000 },
                { category: 'Bills', amount: 12000 },
                { category: 'Shopping', amount: 20000 },
              ]} />
            </div>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>
                Recent Transactions
              </h3>
              <p className="text-[#9CA3AF] text-sm mt-1">Latest activity</p>
            </div>
            <Button
              onClick={() => navigate('/transactions')}
              data-testid="view-all-transactions"
              className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"
            >
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      transaction.type === 'income'
                        ? 'bg-[#10B981]/10 text-[#10B981]'
                        : transaction.type === 'expense'
                        ? 'bg-[#F43F5E]/10 text-[#F43F5E]'
                        : 'bg-[#FBBF24]/10 text-[#FBBF24]'
                    }`}
                  >
                    {transaction.type === 'income' ? (
                      <TrendUp size={20} weight="bold" />
                    ) : transaction.type === 'expense' ? (
                      <TrendDown size={20} weight="bold" />
                    ) : (
                      <ChartPieSlice size={20} weight="bold" />
                    )}
                  </div>
                  <div>
                    <p className="text-white font-medium">{transaction.description}</p>
                    <p className="text-[#9CA3AF] text-sm">{transaction.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-medium tabular-nums ${
                      transaction.type === 'income' ? 'text-[#10B981]' : 'text-white'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                  <p className="text-[#6B7280] text-sm">{formatDate(transaction.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            onClick={() => navigate('/expenses')}
            data-testid="add-expense-btn"
            className="bg-[#0C1310] border border-white/5 hover:border-white/10 text-white h-24 flex flex-col gap-2 hover:-translate-y-1 transition-all"
          >
            <Plus size={24} weight="bold" />
            <span>Add Expense</span>
          </Button>
          <Button
            onClick={() => navigate('/income')}
            data-testid="add-income-btn"
            className="bg-[#0C1310] border border-white/5 hover:border-white/10 text-white h-24 flex flex-col gap-2 hover:-translate-y-1 transition-all"
          >
            <Plus size={24} weight="bold" />
            <span>Add Income</span>
          </Button>
          <Button
            onClick={() => navigate('/mutual-funds')}
            data-testid="add-investment-btn"
            className="bg-[#0C1310] border border-white/5 hover:border-white/10 text-white h-24 flex flex-col gap-2 hover:-translate-y-1 transition-all"
          >
            <Plus size={24} weight="bold" />
            <span>Add Investment</span>
          </Button>
          <Button
            onClick={() => navigate('/goals')}
            data-testid="create-goal-btn"
            className="bg-[#0C1310] border border-white/5 hover:border-white/10 text-white h-24 flex flex-col gap-2 hover:-translate-y-1 transition-all"
          >
            <Plus size={24} weight="bold" />
            <span>Create Goal</span>
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
