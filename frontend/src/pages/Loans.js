import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Bank, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const Loans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    loan_type: 'Home Loan', lender: '', owner: 'Myself', principal: '', outstanding: '',
    interest_rate: '', emi: '', tenure_months: '', start_date: new Date().toISOString().split('T')[0], end_date: '',
  });

  useEffect(() => { fetchLoans(); }, []);
  const fetchLoans = async () => {
    try { const { data } = await axiosInstance.get('/loans'); setLoans(data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/loans', {
        ...formData,
        principal: parseFloat(formData.principal), outstanding: parseFloat(formData.outstanding),
        interest_rate: parseFloat(formData.interest_rate), emi: parseFloat(formData.emi),
        tenure_months: parseInt(formData.tenure_months),
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString(),
      });
      toast.success('Loan added'); setIsModalOpen(false); fetchLoans();
    } catch (e) { toast.error('Failed to add loan'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/loans/${id}`); toast.success('Loan deleted'); fetchLoans(); }
    catch (e) { toast.error('Failed to delete'); }
  };

  const totalPrincipal = loans.reduce((s, l) => s + l.principal, 0);
  const totalOutstanding = loans.reduce((s, l) => s + l.outstanding, 0);
  const totalPaid = totalPrincipal - totalOutstanding;
  const totalEMI = loans.reduce((s, l) => s + l.emi, 0);

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Loans</h1>
            <p className="text-[#9CA3AF] mt-2">Track your loan repayments and EMI schedule</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild><Button data-testid="add-loan-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add Loan</Button></DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add Loan</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Enter loan details and EMI schedule.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label className="text-[#9CA3AF]">Loan Type</Label>
                    <Select value={formData.loan_type} onValueChange={(v) => setFormData({ ...formData, loan_type: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Home Loan', 'Car Loan', 'Personal Loan', 'Education Loan', 'Other'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Lender</Label><Input value={formData.lender} onChange={(e) => setFormData({ ...formData, lender: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Interest Rate (%)</Label><Input type="number" step="0.01" value={formData.interest_rate} onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Principal (₹)</Label><Input type="number" value={formData.principal} onChange={(e) => setFormData({ ...formData, principal: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Outstanding (₹)</Label><Input type="number" value={formData.outstanding} onChange={(e) => setFormData({ ...formData, outstanding: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">EMI (₹)</Label><Input type="number" value={formData.emi} onChange={(e) => setFormData({ ...formData, emi: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Tenure (months)</Label><Input type="number" value={formData.tenure_months} onChange={(e) => setFormData({ ...formData, tenure_months: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Start Date</Label><Input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">End Date</Label><Input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add Loan</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Borrowed</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalPrincipal)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Outstanding</p><p className="text-2xl font-light text-[#F43F5E] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalOutstanding)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Paid</p><p className="text-2xl font-light text-[#10B981] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalPaid)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Monthly EMI</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalEMI)}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>All Loans</h2>
          <div className="space-y-4">
            {loans.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No loans. Add your first!</p> :
              loans.map((loan, i) => {
                const progress = loan.principal > 0 ? ((loan.principal - loan.outstanding) / loan.principal * 100) : 0;
                return (
                  <motion.div key={loan.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl" data-testid={`loan-item-${i}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#F43F5E]/10 flex items-center justify-center"><Bank size={20} weight="duotone" className="text-[#F43F5E]" /></div>
                        <div>
                          <p className="text-white font-medium">{loan.loan_type}</p>
                          <p className="text-[#9CA3AF] text-sm">{loan.lender} • {loan.owner} • {loan.interest_rate}%</p>
                          <p className="text-[#6B7280] text-xs mt-1">EMI: {formatCurrency(loan.emi)} • Ends: {formatDate(loan.end_date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[#F43F5E] font-medium tabular-nums">{formatCurrency(loan.outstanding)}</p>
                        <p className="text-[#6B7280] text-xs">of {formatCurrency(loan.principal)}</p>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(loan.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 mt-1"><Trash size={16} /></Button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs"><span className="text-[#9CA3AF]">Paid</span><span className="text-[#10B981] tabular-nums">{progress.toFixed(1)}%</span></div>
                      <Progress value={progress} className="h-2 bg-[#060908]" />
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

export default Loans;
