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
  const [assetAllocation, setAssetAllocation] = useState([]);
  const [netWorthHistory, setNetWorthHistory] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, expenseRes, allocRes, historyRes, txnRes] = await Promise.all([
        axiosInstance.get('/dashboard/full-summary'),
        axiosInstance.get('/dashboard/expense-by-category'),
        axiosInstance.get('/dashboard/asset-allocation'),
        axiosInstance.get('/dashboard/net-worth-history'),
        axiosInstance.get('/transactions/all'),
      ]);
      setSummary(summaryRes.data);
      setExpenseByCategory(expenseRes.data || []);
      setAssetAllocation(allocRes.data || []);
      setNetWorthHistory(historyRes.data || []);
      setRecentTransactions((txnRes.data || []).slice(0, 5));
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

  const todaysGain = summary?.todays_gain || 0;
  const gainPositive = todaysGain >= 0;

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
                {formatCurrency(summary?.net_worth || 0)}
              </h1>
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 border px-4 py-2 rounded-lg ${gainPositive ? 'bg-[#10B981]/10 border-[#10B981]/20' : 'bg-[#F43F5E]/10 border-[#F43F5E]/20'}`}>
                  {gainPositive ? (
                    <TrendUp size={20} weight="bold" className="text-[#10B981]" />
                  ) : (
                    <TrendDown size={20} weight="bold" className="text-[#F43F5E]" />
                  )}
                  <span className={`font-medium tabular-nums ${gainPositive ? 'text-[#10B981]' : 'text-[#F43F5E]'}`} data-testid="todays-gain">
                    {formatCurrency(Math.abs(todaysGain))}
                  </span>
                </div>
                <span className="text-[#9CA3AF] text-sm">Unrealised Gain</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Monthly Income"
            value={summary?.monthly_income || 0}
            change={summary?.monthly_income_change_pct}
            changeType={(summary?.monthly_income_change_pct || 0) >= 0 ? 'positive' : 'negative'}
            icon={TrendUp}
            index={0}
          />
          <MetricCard
            title="Monthly Expense"
            value={summary?.monthly_expense || 0}
            change={summary?.monthly_expense_change_pct}
            changeType={(summary?.monthly_expense_change_pct || 0) <= 0 ? 'positive' : 'negative'}
            icon={TrendDown}
            index={1}
          />
          <MetricCard
            title="Mutual Funds"
            value={summary?.mutual_fund_value || 0}
            change={summary?.mutual_fund_gain_pct}
            changeType={(summary?.mutual_fund_gain_pct || 0) >= 0 ? 'positive' : 'negative'}
            icon={ChartPieSlice}
            index={2}
          />
          <MetricCard
            title="Stocks"
            value={summary?.stocks_value || 0}
            change={summary?.stocks_gain_pct}
            changeType={(summary?.stocks_gain_pct || 0) >= 0 ? 'positive' : 'negative'}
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
            <div className="h-80" data-testid="net-worth-history-chart">
              {netWorthHistory.length > 0 ? (
                <NetWorthChart data={netWorthHistory} />
              ) : (
                <div className="h-full flex items-center justify-center text-[#6B7280] text-sm">
                  Not enough data yet. Add income, expenses or investments to see your trend.
                </div>
              )}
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
            <div className="h-80" data-testid="asset-allocation-chart">
              {assetAllocation.length > 0 ? (
                <AssetAllocationChart data={assetAllocation} />
              ) : (
                <div className="h-full flex items-center justify-center text-[#6B7280] text-sm">
                  No assets recorded yet. Add a mutual fund, stock, FD, PPF, real estate, or gold entry.
                </div>
              )}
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
            <div className="h-80" data-testid="expense-category-chart">
              {expenseByCategory.length > 0 ? (
                <ExpenseChart data={expenseByCategory} />
              ) : (
                <div className="h-full flex items-center justify-center text-[#6B7280] text-sm">
                  No expenses recorded this month.
                </div>
              )}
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
          <div className="space-y-4" data-testid="recent-transactions-list">
            {recentTransactions.length === 0 ? (
              <p className="text-[#9CA3AF] text-center py-8">No transactions yet. Add an expense, income or investment to get started.</p>
            ) : (
              recentTransactions.map((transaction) => (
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
              ))
            )}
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
