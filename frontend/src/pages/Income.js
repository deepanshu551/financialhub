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
import { Plus, TrendUp, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const SOURCES = ['Salary', 'Rent', 'Interest', 'Dividend', 'Freelance', 'Business', 'Other'];

const Income = () => {
  const [incomeList, setIncomeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    source: 'Salary',
    description: '',
    date: new Date().toISOString().split('T')[0],
    is_taxable: true,
  });

  useEffect(() => {
    fetchIncome();
  }, []);

  const fetchIncome = async () => {
    try {
      const { data } = await axiosInstance.get('/income');
      setIncomeList(data);
    } catch (error) {
      console.error('Error fetching income:', error);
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
      await axiosInstance.post('/income', payload);
      toast.success('Income added successfully');
      setIsModalOpen(false);
      setFormData({
        amount: '',
        source: 'Salary',
        description: '',
        date: new Date().toISOString().split('T')[0],
        is_taxable: true,
      });
      fetchIncome();
    } catch (error) {
      toast.error('Failed to add income');
      console.error('Error adding income:', error);
    }
  };

  const handleDelete = async (incomeId) => {
    try {
      await axiosInstance.delete(`/income/${incomeId}`);
      toast.success('Income deleted');
      fetchIncome();
    } catch (error) {
      toast.error('Failed to delete income');
      console.error('Error deleting income:', error);
    }
  };

  const totalIncome = incomeList.reduce((sum, inc) => sum + inc.amount, 0);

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
              Income
            </h1>
            <p className="text-[#9CA3AF] mt-2">Track and manage your income sources</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-income-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                <Plus size={20} weight="bold" className="mr-2" />
                Add Income
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>
                  Add New Income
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
                    data-testid="income-amount-input"
                    className="bg-[#060908] border-white/5 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="source" className="text-[#9CA3AF]">Source</Label>
                  <Select
                    value={formData.source}
                    onValueChange={(value) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger data-testid="income-source-select" className="bg-[#060908] border-white/5 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                      {SOURCES.map((src) => (
                        <SelectItem key={src} value={src}>{src}</SelectItem>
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
                    data-testid="income-description-input"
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
                    data-testid="income-date-input"
                    className="bg-[#060908] border-white/5 text-white"
                  />
                </div>
                <Button type="submit" data-testid="income-submit-button" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                  Add Income
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#10B981]/10 flex items-center justify-center">
              <TrendUp size={24} weight="duotone" className="text-[#10B981]" />
            </div>
            <div>
              <p className="text-[#9CA3AF] text-sm">Total Income</p>
              <p className="text-3xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="total-income">
                {formatCurrency(totalIncome)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>
            All Income
          </h2>
          <div className="space-y-3">
            {incomeList.length === 0 ? (
              <p className="text-[#9CA3AF] text-center py-8">No income recorded yet. Add your first income!</p>
            ) : (
              incomeList.map((income, index) => (
                <motion.div
                  key={income.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors"
                  data-testid={`income-item-${index}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                      <TrendUp size={20} weight="bold" className="text-[#10B981]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{income.description || income.source}</p>
                      <p className="text-[#9CA3AF] text-sm">{income.source}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[#10B981] font-medium tabular-nums">+{formatCurrency(income.amount)}</p>
                      <p className="text-[#6B7280] text-sm">{formatDate(income.date)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(income.id)}
                      data-testid={`delete-income-${index}`}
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

export default Income;
