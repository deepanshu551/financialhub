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
import { Plus, Bank, Trash, Calendar } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const FixedDeposits = () => {
  const [fds, setFds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    bank: '', fd_number: '', owner: 'Myself', principal: '', interest_rate: '',
    compounding: 'Quarterly', start_date: new Date().toISOString().split('T')[0],
    maturity_date: '', maturity_amount: '', nominee: '',
  });

  useEffect(() => { fetchFDs(); }, []);

  const fetchFDs = async () => {
    try { const { data } = await axiosInstance.get('/fixed-deposits'); setFds(data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const calculateMaturity = () => {
    const p = parseFloat(formData.principal || 0);
    const r = parseFloat(formData.interest_rate || 0) / 100;
    const start = new Date(formData.start_date);
    const end = new Date(formData.maturity_date);
    if (!p || !r || !formData.maturity_date) return;
    const years = (end - start) / (1000 * 60 * 60 * 24 * 365.25);
    const n = { 'Monthly': 12, 'Quarterly': 4, 'Half Yearly': 2, 'Yearly': 1 }[formData.compounding] || 4;
    const maturity = p * Math.pow(1 + r / n, n * years);
    setFormData({ ...formData, maturity_amount: maturity.toFixed(0) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/fixed-deposits', {
        ...formData,
        principal: parseFloat(formData.principal),
        interest_rate: parseFloat(formData.interest_rate),
        maturity_amount: parseFloat(formData.maturity_amount),
        start_date: new Date(formData.start_date).toISOString(),
        maturity_date: new Date(formData.maturity_date).toISOString(),
      });
      toast.success('Fixed Deposit added');
      setIsModalOpen(false);
      fetchFDs();
    } catch (error) { toast.error('Failed to add FD'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/fixed-deposits/${id}`); toast.success('FD deleted'); fetchFDs(); }
    catch (error) { toast.error('Failed to delete'); }
  };

  const totalPrincipal = fds.reduce((sum, fd) => sum + fd.principal, 0);
  const totalMaturity = fds.reduce((sum, fd) => sum + fd.maturity_amount, 0);
  const totalInterest = totalMaturity - totalPrincipal;

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Fixed Deposits</h1>
            <p className="text-[#9CA3AF] mt-2">Manage your bank FDs and interest earnings</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-fd-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add FD</Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add Fixed Deposit</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Enter FD details. Maturity amount can be auto-calculated.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label className="text-[#9CA3AF]">Bank</Label><Input value={formData.bank} onChange={(e) => setFormData({ ...formData, bank: e.target.value })} required placeholder="SBI" className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">FD Number</Label><Input value={formData.fd_number} onChange={(e) => setFormData({ ...formData, fd_number: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Principal (₹)</Label><Input type="number" value={formData.principal} onChange={(e) => setFormData({ ...formData, principal: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Interest Rate (%)</Label><Input type="number" step="0.01" value={formData.interest_rate} onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Compounding</Label>
                    <Select value={formData.compounding} onValueChange={(v) => setFormData({ ...formData, compounding: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Start Date</Label><Input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Maturity Date</Label><Input type="date" value={formData.maturity_date} onChange={(e) => setFormData({ ...formData, maturity_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div className="col-span-2">
                    <div className="flex items-end gap-2">
                      <div className="flex-1"><Label className="text-[#9CA3AF]">Maturity Amount (₹)</Label><Input type="number" value={formData.maturity_amount} onChange={(e) => setFormData({ ...formData, maturity_amount: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                      <Button type="button" onClick={calculateMaturity} className="bg-white/5 hover:bg-white/10 text-white border border-white/10">Calculate</Button>
                    </div>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add FD</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Principal</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalPrincipal)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Maturity Amount</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalMaturity)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Interest</p><p className="text-2xl font-light text-[#10B981] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalInterest)}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>All Deposits</h2>
          <div className="space-y-3">
            {fds.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No FDs yet. Add your first FD!</p> :
              fds.map((fd, i) => (
                <motion.div key={fd.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors" data-testid={`fd-item-${i}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center"><Bank size={20} weight="duotone" className="text-[#3B82F6]" /></div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{fd.bank}</p>
                        <p className="text-[#9CA3AF] text-sm">{fd.owner} • {fd.interest_rate}% • {fd.compounding}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-[#6B7280]"><Calendar size={12} /><span>Matures: {formatDate(fd.maturity_date)}</span></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium tabular-nums">{formatCurrency(fd.maturity_amount)}</p>
                      <p className="text-[#6B7280] text-sm">Principal: {formatCurrency(fd.principal)}</p>
                      <p className="text-[#10B981] text-xs">+{formatCurrency(fd.maturity_amount - fd.principal)} interest</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(fd.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 ml-2"><Trash size={18} /></Button>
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

export default FixedDeposits;
