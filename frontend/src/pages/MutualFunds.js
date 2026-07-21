import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { computeNextSipDate, sipCadenceLabel } from '@/lib/sipUtils';
import { Plus, ChartPieSlice, TrendUp } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const MutualFunds = () => {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    amc: '',
    scheme_name: '',
    folio_number: '',
    owner: 'Myself',
    investment_type: 'SIP',
    invested_value: '',
    current_value: '',
    units: '',
    purchase_nav: '',
    current_nav: '',
    purchase_date: new Date().toISOString().split('T')[0],
    sip_amount: '',
    sip_frequency: 'Monthly',
    sip_day: '',
    goal: 'Retirement',
  });

  useEffect(() => {
    fetchMutualFunds();
  }, []);

  const fetchMutualFunds = async () => {
    try {
      const { data } = await axiosInstance.get('/mutual-funds');
      setFunds(data);
    } catch (error) {
      console.error('Error fetching mutual funds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        invested_value: parseFloat(formData.invested_value),
        current_value: parseFloat(formData.current_value),
        units: parseFloat(formData.units),
        purchase_nav: parseFloat(formData.purchase_nav),
        current_nav: parseFloat(formData.current_nav),
        purchase_date: new Date(formData.purchase_date).toISOString(),
      };
      if (formData.investment_type === 'SIP') {
        payload.sip_amount = formData.sip_amount ? parseFloat(formData.sip_amount) : null;
        payload.sip_day = formData.sip_day ? parseInt(formData.sip_day, 10) : null;
        payload.next_sip_date = payload.sip_day
          ? computeNextSipDate(payload.sip_day, formData.sip_frequency)
          : null;
      } else {
        delete payload.sip_amount;
        delete payload.sip_frequency;
        delete payload.sip_day;
        delete payload.next_sip_date;
      }
      await axiosInstance.post('/mutual-funds', payload);
      toast.success('Mutual fund added successfully');
      setIsModalOpen(false);
      setFormData({
        amc: '',
        scheme_name: '',
        folio_number: '',
        owner: 'Myself',
        investment_type: 'SIP',
        invested_value: '',
        current_value: '',
        units: '',
        purchase_nav: '',
        current_nav: '',
        purchase_date: new Date().toISOString().split('T')[0],
        sip_amount: '',
        sip_frequency: 'Monthly',
        sip_day: '',
        goal: 'Retirement',
      });
      fetchMutualFunds();
    } catch (error) {
      toast.error('Failed to add mutual fund');
      console.error('Error adding mutual fund:', error);
    }
  };

  const totalInvested = funds.reduce((sum, fund) => sum + fund.invested_value, 0);
  const totalCurrent = funds.reduce((sum, fund) => sum + fund.current_value, 0);
  const totalGain = totalCurrent - totalInvested;
  const gainPercentage = totalInvested > 0 ? ((totalGain / totalInvested) * 100).toFixed(2) : 0;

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
              Mutual Funds
            </h1>
            <p className="text-[#9CA3AF] mt-2">Manage your mutual fund portfolio</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-mutual-fund-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                <Plus size={20} weight="bold" className="mr-2" />
                Add Mutual Fund
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>
                  Add Mutual Fund
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#9CA3AF]">AMC</Label>
                    <Input
                      value={formData.amc}
                      onChange={(e) => setFormData({ ...formData, amc: e.target.value })}
                      required
                      placeholder="HDFC AMC"
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Scheme Name</Label>
                    <Input
                      value={formData.scheme_name}
                      onChange={(e) => setFormData({ ...formData, scheme_name: e.target.value })}
                      required
                      placeholder="Equity Fund"
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Owner</Label>
                    <Select value={formData.owner} onValueChange={(value) => setFormData({ ...formData, owner: value })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                        {['Myself', 'Mother', 'Father', 'Wife', 'Other'].map((o) => (
                          <SelectItem key={o} value={o}>{o}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Type</Label>
                    <Select value={formData.investment_type} onValueChange={(value) => setFormData({ ...formData, investment_type: value })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                        <SelectItem value="SIP">SIP</SelectItem>
                        <SelectItem value="Lumpsum">Lumpsum</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Invested Value (₹)</Label>
                    <Input
                      type="number"
                      value={formData.invested_value}
                      onChange={(e) => setFormData({ ...formData, invested_value: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Current Value (₹)</Label>
                    <Input
                      type="number"
                      value={formData.current_value}
                      onChange={(e) => setFormData({ ...formData, current_value: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Units</Label>
                    <Input
                      type="number"
                      step="0.001"
                      value={formData.units}
                      onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Purchase NAV (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.purchase_nav}
                      onChange={(e) => setFormData({ ...formData, purchase_nav: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Current NAV (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.current_nav}
                      onChange={(e) => setFormData({ ...formData, current_nav: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Purchase Date</Label>
                    <Input
                      type="date"
                      value={formData.purchase_date}
                      onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Goal</Label>
                    <Select value={formData.goal} onValueChange={(value) => setFormData({ ...formData, goal: value })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                        {['Retirement', 'House', 'Child', 'Emergency', 'Vacation', 'Education'].map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.investment_type === 'SIP' && (
                    <>
                      <div>
                        <Label className="text-[#9CA3AF]">SIP Amount (₹)</Label>
                        <Input
                          type="number"
                          value={formData.sip_amount}
                          onChange={(e) => setFormData({ ...formData, sip_amount: e.target.value })}
                          data-testid="mf-sip-amount-input"
                          placeholder="5000"
                          className="bg-[#060908] border-white/5 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-[#9CA3AF]">SIP Frequency</Label>
                        <Select value={formData.sip_frequency} onValueChange={(v) => setFormData({ ...formData, sip_frequency: v })}>
                          <SelectTrigger data-testid="mf-sip-frequency-select" className="bg-[#060908] border-white/5 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                            {['Monthly', 'Quarterly', 'Yearly'].map((f) => (
                              <SelectItem key={f} value={f}>{f}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Label className="text-[#9CA3AF]">SIP Day of Month (1-31)</Label>
                        <Input
                          type="number"
                          min="1"
                          max="31"
                          value={formData.sip_day}
                          onChange={(e) => setFormData({ ...formData, sip_day: e.target.value })}
                          data-testid="mf-sip-day-input"
                          placeholder="e.g. 5 for 5th of every month"
                          className="bg-[#060908] border-white/5 text-white"
                        />
                        <p className="text-[10px] text-[#6B7280] mt-1">
                          Next SIP date is auto-calculated from this day.
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <Button type="submit" className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                  Add Fund
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Total Invested</p>
            <p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="total-invested">
              {formatCurrency(totalInvested)}
            </p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Current Value</p>
            <p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="current-value">
              {formatCurrency(totalCurrent)}
            </p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Total Gain</p>
            <div className="flex items-center gap-2">
              <p className={`text-2xl font-light tabular-nums ${totalGain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`} style={{ fontFamily: 'Outfit' }} data-testid="total-gain">
                {formatCurrency(Math.abs(totalGain))}
              </p>
              <span className={`text-sm ${totalGain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`}>({gainPercentage}%)</span>
            </div>
          </Card>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <h2 className="text-xl font-medium text-white mb-4" style={{ fontFamily: 'Outfit' }}>
            Portfolio
          </h2>
          <div className="space-y-3">
            {funds.length === 0 ? (
              <p className="text-[#9CA3AF] text-center py-8">No mutual funds yet. Add your first fund!</p>
            ) : (
              funds.map((fund, index) => {
                const gain = fund.current_value - fund.invested_value;
                const gainPct = ((gain / fund.invested_value) * 100).toFixed(2);
                return (
                  <motion.div
                    key={fund.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors"
                    data-testid={`fund-item-${index}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#FBBF24]/10 flex items-center justify-center">
                          <ChartPieSlice size={20} weight="duotone" className="text-[#FBBF24]" />
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{fund.scheme_name}</p>
                          <p className="text-[#9CA3AF] text-sm">{fund.amc} • {fund.owner}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-[#6B7280] flex-wrap">
                            <span>{fund.investment_type}</span>
                            <span>•</span>
                            <span>Units: {fund.units}</span>
                            <span>•</span>
                            <span>NAV: ₹{fund.current_nav}</span>
                          </div>
                          {fund.investment_type === 'SIP' && fund.sip_amount && (
                            <div className="flex items-center gap-3 mt-2 text-xs flex-wrap">
                              <span className="text-[#FBBF24]">₹{fund.sip_amount} / {fund.sip_frequency}</span>
                              {fund.sip_day && (
                                <>
                                  <span className="text-[#6B7280]">•</span>
                                  <span className="text-[#9CA3AF]">{sipCadenceLabel(fund.sip_day, fund.sip_frequency)}</span>
                                </>
                              )}
                              {fund.next_sip_date && (
                                <>
                                  <span className="text-[#6B7280]">•</span>
                                  <span className="text-[#9CA3AF]">Next: {new Date(fund.next_sip_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium tabular-nums">{formatCurrency(fund.current_value)}</p>
                        <p className="text-[#6B7280] text-sm">Invested: {formatCurrency(fund.invested_value)}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1 ${gain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`}>
                          <TrendUp size={14} weight="bold" />
                          <span className="text-sm tabular-nums">{formatCurrency(Math.abs(gain))} ({gainPct}%)</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default MutualFunds;
