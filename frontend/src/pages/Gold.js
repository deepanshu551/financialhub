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
import { Plus, Coins, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const Gold = () => {
  const [gold, setGold] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    gold_type: 'Physical', owner: 'Myself', weight_grams: '',
    purchase_price: '', current_price: '',
    purchase_date: new Date().toISOString().split('T')[0], description: '',
  });

  useEffect(() => { fetchGold(); }, []);
  const fetchGold = async () => {
    try { const { data } = await axiosInstance.get('/gold'); setGold(data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/gold', {
        ...formData,
        weight_grams: formData.weight_grams ? parseFloat(formData.weight_grams) : null,
        purchase_price: parseFloat(formData.purchase_price),
        current_price: parseFloat(formData.current_price),
        purchase_date: new Date(formData.purchase_date).toISOString(),
      });
      toast.success('Gold added'); setIsModalOpen(false); fetchGold();
    } catch (e) { toast.error('Failed to add'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/gold/${id}`); toast.success('Deleted'); fetchGold(); }
    catch (e) { toast.error('Failed to delete'); }
  };

  const totalValue = gold.reduce((s, g) => s + g.current_price, 0);
  const totalCost = gold.reduce((s, g) => s + g.purchase_price, 0);
  const totalWeight = gold.reduce((s, g) => s + (g.weight_grams || 0), 0);
  const gain = totalValue - totalCost;

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Gold Portfolio</h1>
            <p className="text-[#9CA3AF] mt-2">Physical Gold, ETFs, SGB & Jewellery</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild><Button data-testid="add-gold-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add Gold</Button></DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Add Gold Holding</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Track gold in any form.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label className="text-[#9CA3AF]">Type</Label>
                    <Select value={formData.gold_type} onValueChange={(v) => setFormData({ ...formData, gold_type: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Physical', 'Gold ETF', 'SGB', 'Jewellery', 'Digital Gold'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(v) => setFormData({ ...formData, owner: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['Myself', 'Mother', 'Father', 'Wife', 'Other'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Weight (grams)</Label><Input type="number" step="0.01" value={formData.weight_grams} onChange={(e) => setFormData({ ...formData, weight_grams: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Purchase Date</Label><Input type="date" value={formData.purchase_date} onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Purchase Price (₹)</Label><Input type="number" value={formData.purchase_price} onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Current Value (₹)</Label><Input type="number" value={formData.current_price} onChange={(e) => setFormData({ ...formData, current_price: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div className="col-span-2"><Label className="text-[#9CA3AF]">Description</Label><Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Wedding jewellery, SBI Gold ETF etc." className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add Gold</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Value</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalValue)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Invested</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalCost)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Gain/Loss</p><p className={`text-2xl font-light tabular-nums ${gain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`} style={{ fontFamily: 'Outfit' }}>{formatCurrency(gain)}</p></Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl"><p className="text-[#9CA3AF] text-sm mb-2">Total Weight</p><p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{totalWeight.toFixed(2)}g</p></Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>All Holdings</h2>
          <div className="space-y-3">
            {gold.length === 0 ? <p className="text-[#9CA3AF] text-center py-8">No gold. Add your first!</p> :
              gold.map((g, i) => {
                const itemGain = g.current_price - g.purchase_price;
                const gainPct = g.purchase_price > 0 ? ((itemGain / g.purchase_price) * 100).toFixed(2) : 0;
                return (
                  <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-[#060908]/40 rounded-xl" data-testid={`gold-item-${i}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#FBBF24]/10 flex items-center justify-center"><Coins size={20} weight="duotone" className="text-[#FBBF24]" /></div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{g.gold_type}{g.weight_grams ? ` • ${g.weight_grams}g` : ''}</p>
                          <p className="text-[#9CA3AF] text-sm">{g.owner} • {formatDate(g.purchase_date)}</p>
                          {g.description && <p className="text-[#6B7280] text-xs mt-1">{g.description}</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium tabular-nums">{formatCurrency(g.current_price)}</p>
                        <p className="text-[#6B7280] text-xs">Cost: {formatCurrency(g.purchase_price)}</p>
                        <p className={`text-xs ${itemGain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'} tabular-nums`}>{itemGain >= 0 ? '+' : ''}{formatCurrency(itemGain)} ({gainPct}%)</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(g.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10 ml-2"><Trash size={16} /></Button>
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

export default Gold;
