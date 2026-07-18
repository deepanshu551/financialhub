import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/utils';
import { Calculator, ChartLineUp, Bank, Coins, House, Money, Umbrella, Shield, Rocket } from '@phosphor-icons/react';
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

const RetirementCalculator = () => {
  const [currentAge, setCurrentAge] = useState('30');
  const [retireAge, setRetireAge] = useState('60');
  const [monthlyExpense, setMonthlyExpense] = useState('50000');
  const [inflation, setInflation] = useState('6');
  const [returnRate, setReturnRate] = useState('12');
  const [postReturnRate, setPostReturnRate] = useState('7');
  const [lifeExpectancy, setLifeExpectancy] = useState('85');

  const yearsToRetire = Math.max(0, (parseFloat(retireAge) || 0) - (parseFloat(currentAge) || 0));
  const yearsInRetirement = Math.max(0, (parseFloat(lifeExpectancy) || 0) - (parseFloat(retireAge) || 0));
  const monthlyExp = parseFloat(monthlyExpense) || 0;
  const inflRate = (parseFloat(inflation) || 0) / 100;
  const preRet = (parseFloat(returnRate) || 0) / 100;
  const postRet = (parseFloat(postReturnRate) || 0) / 100;

  // Future monthly expense at retirement
  const futureMonthlyExp = monthlyExp * Math.pow(1 + inflRate, yearsToRetire);
  // Corpus needed = future expenses * appropriate multiplier considering post-retirement returns and inflation
  const realReturn = (postRet - inflRate) / (1 + inflRate);
  const corpusNeeded = realReturn > 0
    ? futureMonthlyExp * 12 * ((1 - Math.pow(1 + realReturn, -yearsInRetirement)) / realReturn)
    : futureMonthlyExp * 12 * yearsInRetirement;
  // Monthly SIP required
  const months = yearsToRetire * 12;
  const monthlyR = preRet / 12;
  const monthlySIP = months > 0 && monthlyR > 0
    ? (corpusNeeded * monthlyR) / (Math.pow(1 + monthlyR, months) - 1) / (1 + monthlyR)
    : corpusNeeded / Math.max(months, 1);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Current Age" value={currentAge} onChange={setCurrentAge} suffix="yrs" />
          <InputField label="Retirement Age" value={retireAge} onChange={setRetireAge} suffix="yrs" />
        </div>
        <InputField label="Life Expectancy" value={lifeExpectancy} onChange={setLifeExpectancy} suffix="yrs" />
        <InputField label="Current Monthly Expense (₹)" value={monthlyExpense} onChange={setMonthlyExpense} />
        <InputField label="Inflation Rate" value={inflation} onChange={setInflation} suffix="% p.a." />
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Return (Pre)" value={returnRate} onChange={setReturnRate} suffix="% p.a." />
          <InputField label="Return (Post)" value={postReturnRate} onChange={setPostReturnRate} suffix="% p.a." />
        </div>
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label={`Monthly Expense at ${retireAge}`} value={formatCurrency(futureMonthlyExp)} />
        <ResultCard label="Retirement Corpus Needed" value={formatCurrency(corpusNeeded)} color="text-[#FBBF24]" />
        <ResultCard label="Required Monthly SIP" value={formatCurrency(monthlySIP)} color="text-[#10B981]" />
        <div className="p-4 bg-[#060908]/40 rounded-xl">
          <p className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2">Timeline</p>
          <p className="text-sm text-white">Invest for {yearsToRetire} years, then draw for {yearsInRetirement} years</p>
        </div>
      </Card>
    </div>
  );
};

const EmergencyFundCalculator = () => {
  const [monthlyExpense, setMonthlyExpense] = useState('50000');
  const [monthsBuffer, setMonthsBuffer] = useState('6');
  const [currentSavings, setCurrentSavings] = useState('0');

  const exp = parseFloat(monthlyExpense) || 0;
  const months = parseFloat(monthsBuffer) || 0;
  const saved = parseFloat(currentSavings) || 0;
  const target = exp * months;
  const shortfall = Math.max(0, target - saved);
  const progress = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
  const monthsToGoal = exp > 0 ? Math.ceil(shortfall / exp) : 0;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Monthly Expenses (₹)" value={monthlyExpense} onChange={setMonthlyExpense} />
        <InputField label="Buffer" value={monthsBuffer} onChange={setMonthsBuffer} suffix="months" />
        <InputField label="Current Emergency Savings (₹)" value={currentSavings} onChange={setCurrentSavings} />
        <div className="pt-2 text-xs text-[#6B7280]">
          <p>Recommended: 6 months for stable income, 12 months for freelancers/business owners.</p>
        </div>
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label="Target Emergency Fund" value={formatCurrency(target)} color="text-[#FBBF24]" />
        <ResultCard label="Current Saved" value={formatCurrency(saved)} />
        <ResultCard label="Shortfall" value={formatCurrency(shortfall)} color={shortfall > 0 ? 'text-[#F43F5E]' : 'text-[#10B981]'} />
        <div className="p-4 bg-[#060908]/40 rounded-xl">
          <div className="flex justify-between mb-2">
            <span className="text-[#9CA3AF] text-xs uppercase tracking-wider">Progress</span>
            <span className="text-white tabular-nums text-sm">{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full h-2 bg-[#060908] rounded-full overflow-hidden">
            <div className="h-full bg-[#10B981] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          {shortfall > 0 && <p className="text-xs text-[#9CA3AF] mt-3">Save one month's expense at a time — you're {monthsToGoal} months away from your goal.</p>}
          {shortfall === 0 && saved > 0 && <p className="text-xs text-[#10B981] mt-3">🎉 Goal achieved! Your emergency fund is fully funded.</p>}
        </div>
      </Card>
    </div>
  );
};

const NetWorthForecastCalculator = () => {
  const [currentNW, setCurrentNW] = useState('1000000');
  const [monthlySaving, setMonthlySaving] = useState('30000');
  const [returnRate, setReturnRate] = useState('12');
  const [years, setYears] = useState('20');

  const nw = parseFloat(currentNW) || 0;
  const monthly = parseFloat(monthlySaving) || 0;
  const r = (parseFloat(returnRate) || 0) / 100;
  const n = parseFloat(years) || 0;
  const monthlyR = r / 12;
  const months = n * 12;

  // Future value = existing wealth compounded + SIP future value
  const fvNW = nw * Math.pow(1 + r, n);
  const fvSIP = monthlyR > 0 ? monthly * (((Math.pow(1 + monthlyR, months) - 1) / monthlyR) * (1 + monthlyR)) : monthly * months;
  const total = fvNW + fvSIP;
  const invested = nw + (monthly * months);
  const growth = total - invested;

  // Milestones
  const yearBreakdowns = [];
  for (let y = 5; y <= n; y += 5) {
    const ynw = nw * Math.pow(1 + r, y);
    const ysip = monthlyR > 0 ? monthly * (((Math.pow(1 + monthlyR, y * 12) - 1) / monthlyR) * (1 + monthlyR)) : monthly * y * 12;
    yearBreakdowns.push({ year: y, value: ynw + ysip });
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-4">
        <InputField label="Current Net Worth (₹)" value={currentNW} onChange={setCurrentNW} />
        <InputField label="Monthly Savings (₹)" value={monthlySaving} onChange={setMonthlySaving} />
        <InputField label="Expected Return" value={returnRate} onChange={setReturnRate} suffix="% p.a." />
        <InputField label="Forecast Period" value={years} onChange={setYears} suffix="years" />
      </Card>
      <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl space-y-3">
        <ResultCard label={`Net Worth after ${years} years`} value={formatCurrency(total)} color="text-[#FBBF24]" />
        <ResultCard label="Total Invested" value={formatCurrency(invested)} />
        <ResultCard label="Wealth Growth" value={formatCurrency(growth)} color="text-[#10B981]" />
        {yearBreakdowns.length > 0 && (
          <div className="p-4 bg-[#060908]/40 rounded-xl">
            <p className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-3">Milestones</p>
            <div className="space-y-2">
              {yearBreakdowns.map((m) => (
                <div key={m.year} className="flex justify-between text-sm">
                  <span className="text-[#9CA3AF]">Year {m.year}</span>
                  <span className="text-white tabular-nums">{formatCurrency(m.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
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
    { value: 'retirement', label: 'Retirement', icon: Umbrella, Component: RetirementCalculator },
    { value: 'emergency', label: 'Emergency', icon: Shield, Component: EmergencyFundCalculator },
    { value: 'forecast', label: 'Forecast', icon: Rocket, Component: NetWorthForecastCalculator },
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
            <TabsList className="grid grid-cols-3 md:grid-cols-9 bg-[#0C1310] border border-white/5 p-1 rounded-xl h-auto">
              {tabs.map(t => (
                <TabsTrigger key={t.value} value={t.value} data-testid={`calc-tab-${t.value}`} className="data-[state=active]:bg-[#FBBF24] data-[state=active]:text-[#060908] text-[#9CA3AF] rounded-lg py-2">
                  <t.icon size={16} weight="duotone" className="mr-1.5" /><span className="text-xs md:text-sm">{t.label}</span>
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
