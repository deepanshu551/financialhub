import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Vault, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const PPF = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    account_number: '', owner: 'Myself', opening_date: new Date().toISOString().split('T')[0],
    yearly_deposit: '', current_balance: '', interest_rate: '7.1', nominee: '',
  });

  useEffect(() => { fetchAccounts(); }, []);

  const fetchAccounts = async () => {
    try { const { data } = await axiosInstance.get('/ppf'); setAccounts(data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/ppf', {
        ...formData,
        yearly_deposit: parseFloat(formData.yearly_deposit),
        current_balance: parseFloat(formData.current_balance),
        interest_rate: parseFloat(formData.interest_rate),
        opening_date: new Date(formData.opening_date).toISOString(),
      });
      toast.success('PPF account added');
      setIsModalOpen(false);
      fetchAccounts();
    } catch (error) { toast.error('Failed to add PPF'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/ppf/${id}`); toast.success('PPF deleted'); fetchAccounts(); }
    catch (error) { toast.error('Failed to delete'); }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + a.current_balance, 0);
  const totalYearly = accounts.reduce((sum, a) => sum + a.yearly_deposit, 0);

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>PPF Accounts</h1>
            <p className="text-[#9CA3AF] mt-2">Public Provident Fund tracker</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-ppf-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add PPF</Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add PPF Account</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Track your PPF deposits and balance.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Account Number</Label><Input value={formData.account_number} onChange={(e) => setFormData({ ...formData, account_number: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Opening Date</Label><Input type="date" value={formData.opening_date} onChange={(e) => setFormData({ ...formData, opening_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Yearly Deposit (₹)</Label><Input type="number" value={formData.yearly_deposit} onChange={(e) => setFormData({ ...formData, yearly_deposit: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Current Balance (₹)</Label><Input type="number" value={formData.current_balance} onChange={(e) => setFormData({ ...formData, current_balance: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Interest Rate (%)</Label><Input type="number" step="0.01" value={formData.interest_rate} onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Nominee</Label><Input value={formData.nominee} onChange={(e) => setFormData({ ...formData, nominee: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add PPF</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Balance</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalBalance)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Annual Deposits</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalYearly)}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>PPF Accounts</h2>
          <div className="space-y-3">
            {accounts.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No PPF accounts. Add your first!</p> :
              accounts.map((acc, i) => (
                <motion.div key={acc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl" data-testid={`ppf-item-${i}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center"><Vault size={20} weight="duotone" className="text-[#F59E0B]" /></div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{acc.account_number}</p>
                        <p className="text-[#9CA3AF] text-sm">{acc.owner} • Opened: {formatDate(acc.opening_date)}</p>
                        <p className="text-[#6B7280] text-xs mt-1">Rate: {acc.interest_rate}% • Yearly: {formatCurrency(acc.yearly_deposit)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium tabular-nums">{formatCurrency(acc.current_balance)}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(acc.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 ml-2"><Trash size={18} /></Button>
                  </div>
                </motion.div>
              ))
            }
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default PPF;
