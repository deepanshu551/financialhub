import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, TrendDown, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const CATEGORIES = [
  'Food', 'Travel', 'Shopping', 'Bills', 'Fuel',
  'Insurance', 'Medical', 'Entertainment', 'Household',
  'Education', 'Miscellaneous'
];

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0],
    is_recurring: false,
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const { data } = await axiosInstance.get('/expenses');
      setExpenses(data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
        date: new Date(formData.date).toISOString(),
      };
      await axiosInstance.post('/expenses', payload);
      toast.success('Expense added successfully');
      setIsModalOpen(false);
      setFormData({
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0],
        is_recurring: false,
      });
      fetchExpenses();
    } catch (error) {
      toast.error('Failed to add expense');
      console.error('Error adding expense:', error);
    }
  };

  const handleDelete = async (expenseId) => {
    try {
      await axiosInstance.delete(`/expenses/${expenseId}`);
      toast.success('Expense deleted');
      fetchExpenses();
    } catch (error) {
      toast.error('Failed to delete expense');
      console.error('Error deleting expense:', error);
    }
  };

  const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>
              Expenses
            </h1>
            <p className="text-[#9CA3AF] mt-2">Track and manage your expenses</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-expense-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                <Plus size={20} weight="bold" className="mr-2" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>
                  Add New Expense
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="amount" className="text-[#9CA3AF]">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    data-testid="expense-amount-input"
                    className="bg-[#060908] border-white/5 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="category" className="text-[#9CA3AF]">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger data-testid="expense-category-select" className="bg-[#060908] border-white/5 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="description" className="text-[#9CA3AF]">Description</Label>
                  <Input
                    id="description"
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    data-testid="expense-description-input"
                    className="bg-[#060908] border-white/5 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="date" className="text-[#9CA3AF]">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    data-testid="expense-date-input"
                    className="bg-[#060908] border-white/5 text-white"
                  />
                </div>
                <Button type="submit" data-testid="expense-submit-button" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                  Add Expense
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F43F5E]/10 flex items-center justify-center">
              <TrendDown size={24} weight="duotone" className="text-[#F43F5E]" />
            </div>
            <div>
              <p className="text-[#9CA3AF] text-sm">Total Expenses</p>
              <p className="text-3xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="total-expenses">
                {formatCurrency(totalExpense)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>
            All Expenses
          </h2>
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <p className="text-[#9CA3AF] text-center py-8">No expenses yet. Add your first expense!</p>
            ) : (
              expenses.map((expense, index) => (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors"
                  data-testid={`expense-item-${index}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-[#F43F5E]/10 flex items-center justify-center">
                      <TrendDown size={20} weight="bold" className="text-[#F43F5E]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{expense.description || expense.category}</p>
                      <p className="text-[#9CA3AF] text-sm">{expense.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-white font-medium tabular-nums">{formatCurrency(expense.amount)}</p>
                      <p className="text-[#6B7280] text-sm">{formatDate(expense.date)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(expense.id)}
                      data-testid={`delete-expense-${index}`}
                      className="text-[#F43F5E] hover:bg-[#F43F5E]/10"
                    >
                      <Trash size={18} />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Expenses;
