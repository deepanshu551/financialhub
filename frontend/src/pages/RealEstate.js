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
import { Plus, Buildings, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const RealEstate = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    property_name: '', property_type: 'Apartment', owner: 'Myself',
    purchase_date: new Date().toISOString().split('T')[0], purchase_cost: '',
    current_market_value: '', rental_income: '0', address: '',
  });

  useEffect(() => { fetchProperties(); }, []);
  const fetchProperties = async () => {
    try { const { data } = await axiosInstance.get('/real-estate'); setProperties(data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/real-estate', {
        ...formData,
        purchase_cost: parseFloat(formData.purchase_cost),
        current_market_value: parseFloat(formData.current_market_value),
        rental_income: parseFloat(formData.rental_income || 0),
        purchase_date: new Date(formData.purchase_date).toISOString(),
      });
      toast.success('Property added'); setIsModalOpen(false); fetchProperties();
    } catch (e) { toast.error('Failed to add'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/real-estate/${id}`); toast.success('Deleted'); fetchProperties(); }
    catch (e) { toast.error('Failed to delete'); }
  };

  const totalValue = properties.reduce((s, p) => s + p.current_market_value, 0);
  const totalCost = properties.reduce((s, p) => s + p.purchase_cost, 0);
  const totalRental = properties.reduce((s, p) => s + (p.rental_income || 0), 0);
  const totalGain = totalValue - totalCost;

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Real Estate</h1>
            <p className="text-[#9CA3AF] mt-2">Property portfolio and rental income</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild><Button data-testid="add-property-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add Property</Button></DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add Property</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Track real estate holdings.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Property Name</Label><Input value={formData.property_name} onChange={(e) => setFormData({ ...formData, property_name: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Type</Label>
                    <Select value={formData.property_type} onValueChange={(v) => setFormData({ ...formData, property_type: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Apartment', 'House', 'Land', 'Commercial', 'Other'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Purchase Date</Label><Input type="date" value={formData.purchase_date} onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Purchase Cost (₹)</Label><Input type="number" value={formData.purchase_cost} onChange={(e) => setFormData({ ...formData, purchase_cost: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Current Value (₹)</Label><Input type="number" value={formData.current_market_value} onChange={(e) => setFormData({ ...formData, current_market_value: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Monthly Rental (₹)</Label><Input type="number" value={formData.rental_income} onChange={(e) => setFormData({ ...formData, rental_income: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Address</Label><Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add Property</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Value</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalValue)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Cost</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalCost)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Appreciation</p><p className={`text-2xl font-light tabular-nums ${totalGain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`} style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalGain)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Monthly Rental</p><p className="text-2xl font-light text-[#10B981] tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalRental)}</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>Properties</h2>
          <div className="space-y-3">
            {properties.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No properties. Add your first!</p> :
              properties.map((p, i) => {
                const gain = p.current_market_value - p.purchase_cost;
                const gainPct = p.purchase_cost > 0 ? ((gain / p.purchase_cost) * 100).toFixed(2) : 0;
                return (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl" data-testid={`property-item-${i}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center"><Buildings size={20} weight="duotone" className="text-[#8B5CF6]" /></div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{p.property_name}</p>
                          <p className="text-[#9CA3AF] text-sm">{p.property_type} • {p.owner}</p>
                          {p.address && <p className="text-[#6B7280] text-xs mt-1">{p.address}</p>}
                          {p.rental_income > 0 && <p className="text-[#10B981] text-xs mt-1">+{formatCurrency(p.rental_income)}/month rental</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium tabular-nums">{formatCurrency(p.current_market_value)}</p>
                        <p className="text-[#6B7280] text-xs">Cost: {formatCurrency(p.purchase_cost)}</p>
                        <p className={`text-xs ${gain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'} tabular-nums`}>{gain >= 0 ? '+' : ''}{formatCurrency(gain)} ({gainPct}%)</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 ml-2"><Trash size={16} /></Button>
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

export default RealEstate;
