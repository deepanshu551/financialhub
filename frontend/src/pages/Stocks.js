import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axiosInstance from '@/lib/axios';
import { formatCurrency } from '@/lib/utils';
import { computeNextSipDate, sipCadenceLabel } from '@/lib/sipUtils';
import { Plus, CurrencyCircleDollar, TrendUp, Trash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const Stocks = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formData, setFormData] = useState({
    stock_name: '',
    ticker: '',
    exchange: 'NSE',
    quantity: '',
    average_price: '',
    current_price: '',
    sector: '',
    broker: '',
    purchase_date: new Date().toISOString().split('T')[0],
    investment_type: 'Lumpsum',
    sip_amount: '',
    sip_frequency: 'Monthly',
    sip_day: '',
  });

  useEffect(() => {
    fetchStocks();
  }, []);

  const fetchStocks = async () => {
    try {
      const { data } = await axiosInstance.get('/stocks');
      setStocks(data);
    } catch (error) {
      console.error('Error fetching stocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        quantity: parseFloat(formData.quantity),
        average_price: parseFloat(formData.average_price),
        current_price: parseFloat(formData.current_price),
        purchase_date: new Date(formData.purchase_date).toISOString(),
      };
      if (formData.investment_type === 'SIP') {
        payload.sip_amount = formData.sip_amount ? parseFloat(formData.sip_amount) : null;
        payload.sip_day = formData.sip_day ? parseInt(formData.sip_day, 10) : null;
        payload.next_sip_date = payload.sip_day
          ? computeNextSipDate(payload.sip_day, formData.sip_frequency)
          : null;
      } else {
        // Lumpsum: strip empty SIP fields so backend Pydantic validation passes
        delete payload.sip_amount;
        delete payload.sip_frequency;
        delete payload.sip_day;
        delete payload.next_sip_date;
      }
      await axiosInstance.post('/stocks', payload);
      toast.success('Stock added successfully');
      setIsModalOpen(false);
      setFormData({
        stock_name: '',
        ticker: '',
        exchange: 'NSE',
        quantity: '',
        average_price: '',
        current_price: '',
        sector: '',
        broker: '',
        purchase_date: new Date().toISOString().split('T')[0],
        investment_type: 'Lumpsum',
        sip_amount: '',
        sip_frequency: 'Monthly',
        sip_day: '',
      });
      fetchStocks();
    } catch (error) {
      toast.error('Failed to add stock');
      console.error('Error adding stock:', error);
    }
  };

  const handleDelete = async (stockId) => {
    try {
      await axiosInstance.delete(`/stocks/${stockId}`);
      toast.success('Stock deleted');
      fetchStocks();
    } catch (error) {
      toast.error('Failed to delete stock');
      console.error('Error deleting stock:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const totalInvested = stocks.reduce((sum, stock) => sum + (stock.quantity * stock.average_price), 0);
  const totalCurrent = stocks.reduce((sum, stock) => sum + (stock.quantity * stock.current_price), 0);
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
              Stocks
            </h1>
            <p className="text-[#9CA3AF] mt-2">Manage your stock portfolio</p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-stock-button" className="bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908]">
                <Plus size={20} weight="bold" className="mr-2" />
                Add Stock
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0C1310] border-white/10 text-white max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium" style={{ fontFamily: 'Outfit' }}>
                  Add Stock
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#9CA3AF]">Stock Name</Label>
                    <Input
                      value={formData.stock_name}
                      onChange={(e) => setFormData({ ...formData, stock_name: e.target.value })}
                      required
                      placeholder="Reliance Industries"
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Ticker</Label>
                    <Input
                      value={formData.ticker}
                      onChange={(e) => setFormData({ ...formData, ticker: e.target.value })}
                      required
                      placeholder="RELIANCE"
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Exchange</Label>
                    <Select value={formData.exchange} onValueChange={(value) => setFormData({ ...formData, exchange: value })}>
                      <SelectTrigger className="bg-[#060908] border-white/5 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                        <SelectItem value="NSE">NSE</SelectItem>
                        <SelectItem value="BSE">BSE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Investment Type</Label>
                    <Select value={formData.investment_type} onValueChange={(value) => setFormData({ ...formData, investment_type: value })}>
                      <SelectTrigger data-testid="stock-investment-type-select" className="bg-[#060908] border-white/5 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                        <SelectItem value="Lumpsum">Lumpsum</SelectItem>
                        <SelectItem value="SIP">SIP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Quantity</Label>
                    <Input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Average Price (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.average_price}
                      onChange={(e) => setFormData({ ...formData, average_price: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Current Price (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.current_price}
                      onChange={(e) => setFormData({ ...formData, current_price: e.target.value })}
                      required
                      className="bg-[#060908] border-white/5 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-[#9CA3AF]">Sector</Label>
                    <Input
                      value={formData.sector}
                      onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                      placeholder="Technology"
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
                  {formData.investment_type === 'SIP' && (
                    <>
                      <div>
                        <Label className="text-[#9CA3AF]">SIP Amount (₹)</Label>
                        <Input
                          type="number"
                          value={formData.sip_amount}
                          onChange={(e) => setFormData({ ...formData, sip_amount: e.target.value })}
                          data-testid="stock-sip-amount-input"
                          placeholder="5000"
                          className="bg-[#060908] border-white/5 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-[#9CA3AF]">SIP Frequency</Label>
                        <Select value={formData.sip_frequency} onValueChange={(v) => setFormData({ ...formData, sip_frequency: v })}>
                          <SelectTrigger data-testid="stock-sip-frequency-select" className="bg-[#060908] border-white/5 text-white">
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
                          data-testid="stock-sip-day-input"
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
                  Add Stock
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Total Invested</p>
            <p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="stocks-invested">
              {formatCurrency(totalInvested)}
            </p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Current Value</p>
            <p className="text-2xl font-light text-white tabular-nums" style={{ fontFamily: 'Outfit' }} data-testid="stocks-current">
              {formatCurrency(totalCurrent)}
            </p>
          </Card>
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <p className="text-[#9CA3AF] text-sm mb-2">Total Gain</p>
            <div className="flex items-center gap-2">
              <p className={`text-2xl font-light tabular-nums ${totalGain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`} style={{ fontFamily: 'Outfit' }} data-testid="stocks-gain">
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
            {stocks.length === 0 ? (
              <p className="text-[#9CA3AF] text-center py-8">No stocks yet. Add your first stock!</p>
            ) : (
              stocks.map((stock, index) => {
                const invested = stock.quantity * stock.average_price;
                const current = stock.quantity * stock.current_price;
                const gain = current - invested;
                const gainPct = ((gain / invested) * 100).toFixed(2);
                return (
                  <motion.div
                    key={stock.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors"
                    data-testid={`stock-item-${index}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                          <CurrencyCircleDollar size={20} weight="duotone" className="text-[#10B981]" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-white font-medium">{stock.stock_name}</p>
                            {stock.investment_type === 'SIP' && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20 font-bold">SIP</span>
                            )}
                          </div>
                          <p className="text-[#9CA3AF] text-sm">{stock.ticker} • {stock.exchange}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-[#6B7280] flex-wrap">
                            <span>Qty: {stock.quantity}</span>
                            <span>•</span>
                            <span>Avg: ₹{stock.average_price}</span>
                            <span>•</span>
                            <span>LTP: ₹{stock.current_price}</span>
                            {stock.sector && (
                              <>
                                <span>•</span>
                                <span>{stock.sector}</span>
                              </>
                            )}
                          </div>
                          {stock.investment_type === 'SIP' && stock.sip_amount && (
                            <div className="flex items-center gap-3 mt-2 text-xs flex-wrap">
                              <span className="text-[#FBBF24]">₹{stock.sip_amount} / {stock.sip_frequency}</span>
                              {stock.sip_day && (
                                <>
                                  <span className="text-[#6B7280]">•</span>
                                  <span className="text-[#9CA3AF]">{sipCadenceLabel(stock.sip_day, stock.sip_frequency)}</span>
                                </>
                              )}
                              {stock.next_sip_date && (
                                <>
                                  <span className="text-[#6B7280]">•</span>
                                  <span className="text-[#9CA3AF]">Next: {new Date(stock.next_sip_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className="text-white font-medium tabular-nums">{formatCurrency(current)}</p>
                        <p className="text-[#6B7280] text-sm">Invested: {formatCurrency(invested)}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1 ${gain >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}`}>
                          <TrendUp size={14} weight="bold" />
                          <span className="text-sm tabular-nums">{formatCurrency(Math.abs(gain))} ({gainPct}%)</span>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`delete-stock-${index}`}
                              className="text-[#F43F5E] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E] h-8 w-8"
                              aria-label={`Delete ${stock.stock_name}`}
                            >
                              <Trash size={16} />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-[#0C1310] border-white/10 text-white">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-white" style={{ fontFamily: 'Outfit' }}>
                                Delete this stock?
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-[#9CA3AF]">
                                This will permanently remove <span className="text-white font-medium">{stock.stock_name}</span> ({stock.ticker}) from your portfolio. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="bg-transparent border-white/10 text-white hover:bg-white/5 hover:text-white">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  setDeletingId(stock.id);
                                  handleDelete(stock.id);
                                }}
                                className="bg-[#F43F5E] hover:bg-[#E11D48] text-white border-none"
                                data-testid={`confirm-delete-stock-${index}`}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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

export default Stocks;
