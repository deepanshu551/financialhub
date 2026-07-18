import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Target, Trash, Trophy } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const GOAL_TYPES = ['Retirement', 'House', 'Car', 'Emergency Fund', 'Vacation', 'Education', 'Marriage', 'Other'];

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', goal_type: 'Retirement', target_amount: '', current_amount: '0',
    target_date: '', monthly_sip: '', priority: 'Medium',
  });

  useEffect(() => { fetchGoals(); }, []);

  const fetchGoals = async () => {
    try { const { data } = await axiosInstance.get('/goals'); setGoals(data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/goals', {
        ...formData,
        target_amount: parseFloat(formData.target_amount),
        current_amount: parseFloat(formData.current_amount || 0),
        monthly_sip: formData.monthly_sip ? parseFloat(formData.monthly_sip) : null,
        target_date: new Date(formData.target_date).toISOString(),
      });
      toast.success('Goal added');
      setIsModalOpen(false);
      fetchGoals();
    } catch (error) { toast.error('Failed to add goal'); }
  };

  const handleDelete = async (id) => {
    try { await axiosInstance.delete(`/goals/${id}`); toast.success('Goal deleted'); fetchGoals(); }
    catch (error) { toast.error('Failed to delete'); }
  };

  const totalTarget = goals.reduce((sum, g) => sum + g.target_amount, 0);
  const totalSaved = goals.reduce((sum, g) => sum + g.current_amount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget * 100) : 0;

  const priorityColor = { High: '#F43F5E', Medium: '#FBBF24', Low: '#3B82F6' };

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Financial Goals</h1>
            <p className="text-[#9CA3AF] mt-2">Track your progress toward life milestones</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-goal-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]"><Plus size={20} weight="bold" className="mr-2" />Add Goal</Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>Create New Goal</DialogTitle>
                <DialogDescription className="text-[#9CA3AF]">Set a financial target with a deadline.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label className="text-[#9CA3AF]">Goal Name</Label><Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required placeholder="Buy Dream House" className="bg-[#060908] border-white/5 text-white" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label className="text-[#9CA3AF]">Type</Label>
                    <Select value={formData.goal_type} onValueChange={(v) => setFormData({ ...formData, goal_type: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{GOAL_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Priority</Label>
                    <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">{['High', 'Medium', 'Low'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-[#9CA3AF]">Target Amount (₹)</Label><Input type="number" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Current Saved (₹)</Label><Input type="number" value={formData.current_amount} onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Target Date</Label><Input type="date" value={formData.target_date} onChange={(e) => setFormData({ ...formData, target_date: e.target.value })} required className="bg-[#060908] border-white/5 text-white" /></div>
                  <div><Label className="text-[#9CA3AF]">Monthly SIP (₹)</Label><Input type="number" value={formData.monthly_sip} onChange={(e) => setFormData({ ...formData, monthly_sip: e.target.value })} className="bg-[#060908] border-white/5 text-white" /></div>
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">Add Goal</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/10 flex items-center justify-center"><Trophy size={24} weight="duotone" className="text-[#FBBF24]" /></div>
            <div className="flex-1">
              <p className="text-[#9CA3AF] text-sm">Overall Progress</p>
              <p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }}>{formatCurrency(totalSaved)} / {formatCurrency(totalTarget)}</p>
            </div>
            <span className="text-2xl font-light text-[#FBBF24] tabular-nums">{overallProgress.toFixed(1)}%</span>
          </div>
          <Progress value={overallProgress} className="h-2 bg-[#060908]" />
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.length === 0 ? <p className="col-span-2 text-[#9CA3AF] text-center py-12">No goals set. Create your first financial goal!</p> :
            goals.map((goal, i) => {
              const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount * 100) : 0;
              const remaining = goal.target_amount - goal.current_amount;
              return (
                <motion.div key={goal.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} data-testid={`goal-item-${i}`}>
                  <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl hover:border-white/10 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#FBBF24]/10 flex items-center justify-center"><Target size={20} weight="duotone" className="text-[#FBBF24]" /></div>
                        <div>
                          <p className="text-white font-medium">{goal.name}</p>
                          <p className="text-[#9CA3AF] text-sm">{goal.goal_type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 rounded" style={{ background: `${priorityColor[goal.priority]}20`, color: priorityColor[goal.priority] }}>{goal.priority}</span>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(goal.id)} className="text-[#F43F5E] hover:bg-[#F43F5E]/10"><Trash size={16} /></Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#9CA3AF]">Progress</span>
                        <span className="text-white tabular-nums">{progress.toFixed(1)}%</span>
                      </div>
                      <Progress value={progress} className="h-2 bg-[#060908]" />
                      <div className="flex justify-between text-xs pt-2">
                        <div><p className="text-[#6B7280]">Current</p><p className="text-white tabular-nums">{formatCurrency(goal.current_amount)}</p></div>
                        <div className="text-right"><p className="text-[#6B7280]">Target</p><p className="text-white tabular-nums">{formatCurrency(goal.target_amount)}</p></div>
                      </div>
                      <div className="pt-2 border-t border-white/5 mt-2 flex justify-between text-xs">
                        <span className="text-[#9CA3AF]">Remaining: <span className="text-white tabular-nums">{formatCurrency(remaining)}</span></span>
                        <span className="text-[#9CA3AF]">Target: <span className="text-white">{formatDate(goal.target_date)}</span></span>
                      </div>
                      {goal.monthly_sip && <p className="text-xs text-[#10B981]">Required SIP: {formatCurrency(goal.monthly_sip)}/month</p>}
                    </div>
                  </Card>
                </motion.div>
              );
            })
          }
        </div>
      </div>
    </Layout>
  );
};

export default Goals;
