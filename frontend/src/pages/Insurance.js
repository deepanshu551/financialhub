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
import { Plus, Shield, Trash, Warning } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const Insurance = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    policy_name: '', insurance_type: 'Life', provider: '', owner: 'Myself', policy_number: '',
    premium: '', frequency: 'Yearly', coverage: '',
    start_date: new Date().toISOString().split('T')[0], renewal_date: '', nominee: '',
  });

  useEffect(() => { fetchPolicies(); }, []);
  const fetchPolicies = async () => {
    try { const { data } = await axiosInstance.get('/insurance'); setPolicies(data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/insurance', {
        ...formData,
        premium: parseFloat(formData.premium), coverage: parseFloat(formData.coverage),
        start_date: new Date(formData.start_date).toISOString(),
        renewal_date: new Date(formData.renewal_date).toISOString(),
      });
      toast.success('Insurance policy added'); setIsModalOpen(false); fetchPolicies();
    } catch (e) { toast.error('Failed to add policy'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/insurance/${id}`); toast.success('Policy deleted'); fetchPolicies(); }
    catch (e) { toast.error('Failed to delete'); }
  };

  const totalCoverage = policies.reduce((s, p) => s + p.coverage, 0);
  const totalPremium = policies.reduce((s, p) => s + p.premium, 0);

  const isRenewalSoon = (date) => {
    const days = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
    return days > 0 && days <= 30;
  };

  const typeColor = { Life: '#10B981', Health: '#F43F5E', Vehicle: '#3B82F6', Property: '#FBBF24', Travel: '#8B5CF6' };

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Insurance</h1>
            <p className="text-[#9CA3AF] mt-2">Life, Health, Vehicle & Property coverage</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild><Button data-testid="add-insurance-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add Policy</Button></DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add Insurance</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Track your insurance policies and renewals.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Policy Name</Label><Input value={formData.policy_name} onChange={(e) => setFormData({ ...formData, policy_name: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Type</Label>
                    <Select value={formData.insurance_type} onValueChange={(v) => setFormData({ ...formData, insurance_type: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Life', 'Health', 'Vehicle', 'Property', 'Travel'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Provider</Label><Input value={formData.provider} onChange={(e) => setFormData({ ...formData, provider: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Policy Number</Label><Input value={formData.policy_number} onChange={(e) => setFormData({ ...formData, policy_number: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Premium (₹)</Label><Input type="number" value={formData.premium} onChange={(e) => setFormData({ ...formData, premium: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Frequency</Label>
                    <Select value={formData.frequency} onValueChange={(v) => setFormData({ ...formData, frequency: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Coverage (₹)</Label><Input type="number" value={formData.coverage} onChange={(e) => setFormData({ ...formData, coverage: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Start Date</Label><Input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Renewal Date</Label><Input type="date" value={formData.renewal_date} onChange={(e) => setFormData({ ...formData, renewal_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Nominee</Label><Input value={formData.nominee} onChange={(e) => setFormData({ ...formData, nominee: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add Policy</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Coverage</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalCoverage)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Annual Premium</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalPremium)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Active Policies</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{policies.length}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>All Policies</h2>
          <div className="space-y-3">
            {policies.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No policies. Add your first!</p> :
              policies.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl" data-testid={`insurance-item-${i}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${typeColor[p.insurance_type]}15` }}><Shield size={20} weight="duotone" style={{ color: typeColor[p.insurance_type] }} /></div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-white font-medium">{p.policy_name}</p>
                          {isRenewalSoon(p.renewal_date) && <span className="flex items-center gap-1 text-xs bg-[#F43F5E]/10 text-[#F43F5E] px-2 py-0.5 rounded"><Warning size={10} weight="bold" />Renewal Soon</span>}
                        </div>
                        <p className="text-[#9CA3AF] text-sm">{p.insurance_type} • {p.provider} • {p.owner}</p>
                        <p className="text-[#6B7280] text-xs mt-1">Policy: {p.policy_number} • Renewal: {formatDate(p.renewal_date)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium tabular-nums">{formatCurrency(p.coverage)}</p>
                      <p className="text-[#6B7280] text-xs">Premium: {formatCurrency(p.premium)}/{p.frequency}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 ml-2"><Trash size={16} /></Button>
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

export default Insurance;
