import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axiosInstance from '@/lib/axios';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FilePdf, Download, ChartLineUp } from '@phosphor-icons/react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
  const [reportType, setReportType] = useState('net-worth');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summary, transactions, allocation] = await Promise.all([
        axiosInstance.get('/dashboard/full-summary'),
        axiosInstance.get('/transactions/all'),
        axiosInstance.get('/dashboard/asset-allocation'),
      ]);
      setData({ summary: summary.data, transactions: transactions.data, allocation: allocation.data });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generatePDF = () => {
    if (!data) { toast.error('Data not loaded'); return; }
    const doc = new jsPDF();
    const now = new Date();
    const reportTitle = {
      'net-worth': 'Net Worth Report',
      'expense': 'Expense Report',
      'income': 'Income Report',
      'investment': 'Investment Report',
      'monthly': 'Monthly Financial Report',
    }[reportType];

    // Header
    doc.setFontSize(22);
    doc.setTextColor(6, 9, 8);
    doc.text('Wealth Dashboard', 14, 20);
    doc.setFontSize(14);
    doc.setTextColor(107, 114, 128);
    doc.text(reportTitle, 14, 28);
    doc.setFontSize(10);
    doc.text(`Generated on ${now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 34);

    let yPos = 45;

    if (reportType === 'net-worth' || reportType === 'monthly') {
      doc.setFontSize(14);
      doc.setTextColor(6, 9, 8);
      doc.text('Net Worth Summary', 14, yPos);
      yPos += 8;

      autoTable(doc, {
        startY: yPos,
        head: [['Asset Class', 'Value (INR)']],
        body: [
          ['Total Net Worth', formatCurrency(data.summary.net_worth)],
          ['Total Assets', formatCurrency(data.summary.total_assets)],
          ['Mutual Funds', formatCurrency(data.summary.mutual_fund_value)],
          ['Stocks', formatCurrency(data.summary.stocks_value)],
          ['Fixed Deposits', formatCurrency(data.summary.fd_value)],
          ['PPF', formatCurrency(data.summary.ppf_value)],
          ['Real Estate', formatCurrency(data.summary.real_estate_value)],
          ['Gold', formatCurrency(data.summary.gold_value)],
          ['Loan Outstanding', formatCurrency(data.summary.loan_outstanding)],
        ],
        headStyles: { fillColor: [251, 191, 36], textColor: [6, 9, 8] },
        styles: { fontSize: 10 },
      });
      yPos = doc.lastAutoTable.finalY + 10;
    }

    if (reportType === 'investment' || reportType === 'monthly') {
      doc.setFontSize(14);
      doc.setTextColor(6, 9, 8);
      doc.text('Asset Allocation', 14, yPos);
      yPos += 8;

      autoTable(doc, {
        startY: yPos,
        head: [['Asset Class', 'Value (INR)', 'Allocation %']],
        body: data.allocation.map(a => [a.name, formatCurrency(a.value), `${a.percentage}%`]),
        headStyles: { fillColor: [251, 191, 36], textColor: [6, 9, 8] },
        styles: { fontSize: 10 },
      });
      yPos = doc.lastAutoTable.finalY + 10;
    }

    if (reportType === 'expense' || reportType === 'monthly') {
      const expenses = data.transactions.filter(t => t.type === 'expense');
      if (expenses.length > 0) {
        if (yPos > 240) { doc.addPage(); yPos = 20; }
        doc.setFontSize(14);
        doc.setTextColor(6, 9, 8);
        doc.text('Recent Expenses', 14, yPos);
        yPos += 8;

        autoTable(doc, {
          startY: yPos,
          head: [['Date', 'Category', 'Description', 'Amount (INR)']],
          body: expenses.slice(0, 25).map(e => [formatDate(e.date), e.category, e.description, formatCurrency(e.amount)]),
          headStyles: { fillColor: [244, 63, 94], textColor: [255, 255, 255] },
          styles: { fontSize: 9 },
        });
        yPos = doc.lastAutoTable.finalY + 10;
      }
    }

    if (reportType === 'income' || reportType === 'monthly') {
      const income = data.transactions.filter(t => t.type === 'income');
      if (income.length > 0) {
        if (yPos > 240) { doc.addPage(); yPos = 20; }
        doc.setFontSize(14);
        doc.setTextColor(6, 9, 8);
        doc.text('Income Records', 14, yPos);
        yPos += 8;

        autoTable(doc, {
          startY: yPos,
          head: [['Date', 'Source', 'Description', 'Amount (INR)']],
          body: income.slice(0, 25).map(i => [formatDate(i.date), i.category, i.description, formatCurrency(i.amount)]),
          headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
          styles: { fontSize: 9 },
        });
      }
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('Wealth Dashboard • Generated for personal use', 14, 285);
      doc.text(`Page ${i} of ${pageCount}`, 180, 285);
    }

    doc.save(`${reportTitle.replace(/ /g, '_')}_${now.toISOString().split('T')[0]}.pdf`);
    toast.success('Report downloaded');
  };

  const reportTypes = [
    { value: 'net-worth', label: 'Net Worth Report' },
    { value: 'expense', label: 'Expense Report' },
    { value: 'income', label: 'Income Report' },
    { value: 'investment', label: 'Investment Report' },
    { value: 'monthly', label: 'Monthly Complete Report' },
  ];

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Reports</h1>
          <p className="text-[#9CA3AF] mt-2">Generate and download financial reports as PDF</p>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-8 rounded-2xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl bg-[#FBBF24]/10 flex items-center justify-center">
              <FilePdf size={28} weight="duotone" className="text-[#FBBF24]" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>Generate PDF Report</h2>
              <p className="text-[#9CA3AF] text-sm mt-1">Select a report type below and download instantly</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger data-testid="report-type-select" className="bg-[#060908] border-white/5 text-white"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0C1310] border-white/10 text-white">
                  {reportTypes.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={generatePDF}
              data-testid="generate-pdf-button"
              className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908] py-6"
            >
              <Download size={20} weight="bold" className="mr-2" />
              Download PDF Report
            </Button>
          </div>
        </Card>

        {data && (
          <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <ChartLineUp size={24} weight="duotone" className="text-[#10B981]" />
              <h3 className="text-lg font-medium text-white" style={{ fontFamily: 'Outfit' }}>Preview: Financial Snapshot</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Net Worth</p><p className="text-lg text-white font-medium tabular-nums">{formatCurrency(data.summary.net_worth)}</p></div>
              <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Total Assets</p><p className="text-lg text-white font-medium tabular-nums">{formatCurrency(data.summary.total_assets)}</p></div>
              <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Loans</p><p className="text-lg text-[#F43F5E] font-medium tabular-nums">{formatCurrency(data.summary.loan_outstanding)}</p></div>
              <div><p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">Transactions</p><p className="text-lg text-white font-medium tabular-nums">{data.transactions.length}</p></div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
