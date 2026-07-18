import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/utils';
import { Calculator, ChartLineUp, Bank, Coins, House, Money } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

const InputField = ({ label, value, onChange, suffix }) => (
  <div>
    <Label className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">{label}</Label>
    <div className="relative">
      <Input type="number" value={value} onChange={(e) => onChange(e.target.value)} className="bg-[#060908] border-white/5 text-white pr-12" />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] text-sm">{suffix}</span>}
    </div>
  </div>
);

const ResultCard = ({ label, value, color = 'text-white' }) => (
  <div className="p-4 bg-[#060908]/40 rounded-xl">
    <p className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2">{label}</p>
    <p className={`text-2xl font-light tabular-nums ${color}`} style={{ fontFamily: 'Outfit' }}>{value}</p>
  </div>
);

const SIPCalculator = () => {
  const [monthly, setMonthly] = useState('10000');
  const [years, setYears] = useState('10');
  const [rate, setRate] = useState('12');

  const p = parseFloat(monthly) || 0;
  const n = (parseFloat(years) || 0) * 12;
  const r = (parseFloat(rate) || 0) / 100 / 12;
  const fv = r > 0 ? p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : p * n;
  const invested = p * n;
  const returns = fv - invested;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Monthly Investment (₹)" value={monthly} onChange={setMonthly} />
        <InputField label="Duration" value={years} onChange={setYears} suffix="years" />
        <InputField label="Expected Return" value={rate} onChange={setRate} suffix="% p.a." />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Invested Amount" value={formatCurrency(invested)} />
        <ResultCard label="Est. Returns" value={formatCurrency(returns)} color="text-[#10B981]" />
        <ResultCard label="Total Value" value={formatCurrency(fv)} color="text-[#FBBF24]" />
      </Card>
    </div>
  );
};

const LumpsumCalculator = () => {
  const [principal, setPrincipal] = useState('100000');
  const [years, setYears] = useState('10');
  const [rate, setRate] = useState('12');

  const p = parseFloat(principal) || 0;
  const n = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;
  const fv = p * Math.pow(1 + r, n);
  const returns = fv - p;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Investment Amount (₹)" value={principal} onChange={setPrincipal} />
        <InputField label="Duration" value={years} onChange={setYears} suffix="years" />
        <InputField label="Expected Return" value={rate} onChange={setRate} suffix="% p.a." />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Invested" value={formatCurrency(p)} />
        <ResultCard label="Est. Returns" value={formatCurrency(returns)} color="text-[#10B981]" />
        <ResultCard label="Total Value" value={formatCurrency(fv)} color="text-[#FBBF24]" />
      </Card>
    </div>
  );
};

const FDCalculator = () => {
  const [principal, setPrincipal] = useState('100000');
  const [years, setYears] = useState('5');
  const [rate, setRate] = useState('7');
  const [frequency, setFrequency] = useState('4');

  const p = parseFloat(principal) || 0;
  const t = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;
  const n = parseFloat(frequency) || 4;
  const maturity = p * Math.pow(1 + r / n, n * t);
  const interest = maturity - p;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Principal Amount (₹)" value={principal} onChange={setPrincipal} />
        <InputField label="Duration" value={years} onChange={setYears} suffix="years" />
        <InputField label="Interest Rate" value={rate} onChange={setRate} suffix="% p.a." />
        <InputField label="Compounding" value={frequency} onChange={setFrequency} suffix="times/yr" />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Principal" value={formatCurrency(p)} />
        <ResultCard label="Interest Earned" value={formatCurrency(interest)} color="text-[#10B981]" />
        <ResultCard label="Maturity Value" value={formatCurrency(maturity)} color="text-[#FBBF24]" />
      </Card>
    </div>
  );
};

const EMICalculator = () => {
  const [principal, setPrincipal] = useState('5000000');
  const [years, setYears] = useState('20');
  const [rate, setRate] = useState('8.5');

  const p = parseFloat(principal) || 0;
  const n = (parseFloat(years) || 0) * 12;
  const r = (parseFloat(rate) || 0) / 100 / 12;
  const emi = r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
  const totalPayment = emi * n;
  const interest = totalPayment - p;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Loan Amount (₹)" value={principal} onChange={setPrincipal} />
        <InputField label="Duration" value={years} onChange={setYears} suffix="years" />
        <InputField label="Interest Rate" value={rate} onChange={setRate} suffix="% p.a." />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Monthly EMI" value={formatCurrency(emi)} color="text-[#FBBF24]" />
        <ResultCard label="Total Interest" value={formatCurrency(interest)} color="text-[#F43F5E]" />
        <ResultCard label="Total Payment" value={formatCurrency(totalPayment)} />
      </Card>
    </div>
  );
};

const PPFCalculator = () => {
  const [yearly, setYearly] = useState('150000');
  const [years, setYears] = useState('15');
  const [rate, setRate] = useState('7.1');

  const p = parseFloat(yearly) || 0;
  const n = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;
  const maturity = r > 0 ? p * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : p * n;
  const invested = p * n;
  const interest = maturity - invested;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Yearly Investment (₹)" value={yearly} onChange={setYearly} />
        <InputField label="Duration" value={years} onChange={setYears} suffix="years" />
        <InputField label="Interest Rate" value={rate} onChange={setRate} suffix="% p.a." />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Total Invested" value={formatCurrency(invested)} />
        <ResultCard label="Interest Earned" value={formatCurrency(interest)} color="text-[#10B981]" />
        <ResultCard label="Maturity Value" value={formatCurrency(maturity)} color="text-[#FBBF24]" />
      </Card>
    </div>
  );
};

const InflationCalculator = () => {
  const [amount, setAmount] = useState('100000');
  const [years, setYears] = useState('10');
  const [rate, setRate] = useState('6');

  const p = parseFloat(amount) || 0;
  const n = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;
  const future = p * Math.pow(1 + r, n);
  const loss = future - p;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Current Cost (₹)" value={amount} onChange={setAmount} />
        <InputField label="Time Period" value={years} onChange={setYears} suffix="years" />
        <InputField label="Inflation Rate" value={rate} onChange={setRate} suffix="% p.a." />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Today's Cost" value={formatCurrency(p)} />
        <ResultCard label={`Cost after ${years} years`} value={formatCurrency(future)} color="text-[#F43F5E]" />
        <ResultCard label="Value Erosion" value={formatCurrency(loss)} color="text-[#F43F5E]" />
      </Card>
    </div>
  );
};

const Calculators = () => {
  const tabs = [
    { value: 'sip', label: 'SIP', icon: ChartLineUp, Component: SIPCalculator },
    { value: 'lumpsum', label: 'Lumpsum', icon: Money, Component: LumpsumCalculator },
    { value: 'fd', label: 'FD', icon: Bank, Component: FDCalculator },
    { value: 'emi', label: 'EMI', icon: House, Component: EMICalculator },
    { value: 'ppf', label: 'PPF', icon: Coins, Component: PPFCalculator },
    { value: 'inflation', label: 'Inflation', icon: Calculator, Component: InflationCalculator },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Financial Calculators</h1>
          <p className="text-[#9CA3AF] mt-2">Plan your investments with confidence</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Tabs defaultValue="sip" className="w-full">
            <TabsList className="grid grid-cols-3 md:grid-cols-6 bg-[#0C1310] border border-white/5 p-1 rounded-xl">
              {tabs.map(t => (
                <TabsTrigger key={t.value} value={t.value} data-testid={`calc-tab-${t.value}`} className="data-[state=active]:bg-[#FBBF24] data-[state=active]:text-[#060908] text-[#9CA3AF] rounded-lg">
                  <t.icon size={18} weight="duotone" className="mr-2" />{t.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map(t => (
              <TabsContent key={t.value} value={t.value} className="mt-6">
                <t.Component />
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Calculators;
