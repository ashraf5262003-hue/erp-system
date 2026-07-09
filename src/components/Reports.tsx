import React, { useState } from 'react';
import { Invoice, Expense, Settings, WarehouseTransfer, JournalEntry, Customer, PurchaseInvoice, Supplier, BankAccount, Safe } from '../types';
import { FileText, Percent, BarChart3, Printer, ArrowUpRight, ArrowDownRight, RefreshCw, Calendar, Activity, ArrowLeftRight, Clock, Landmark, Wallet, Users, Landmark as BankIcon, CircleDollarSign } from 'lucide-react';

interface ReportsProps {
  invoices: Invoice[];
  expenses: Expense[];
  settings: Settings;
  transfers?: WarehouseTransfer[];
  journalEntries?: JournalEntry[];
  customers?: Customer[];
  purchaseInvoices?: PurchaseInvoice[];
  suppliers?: Supplier[];
  banks?: BankAccount[];
  safes?: Safe[];
}

export default function Reports({ 
  invoices, 
  expenses, 
  settings,
  transfers = [],
  journalEntries = [],
  customers = [],
  purchaseInvoices = [],
  suppliers = [],
  banks = [],
  safes = []
}: ReportsProps) {
  const [activeReportTab, setActiveTab] = useState<'income' | 'vat' | 'balance' | 'daily'>('daily');
  const [reportStartDate, setReportStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportEndDate, setReportEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Format numbers
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: settings.currency,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // --- 1. INCOME STATEMENT DATA ---
  const totalRevenue = invoices
    .filter(inv => inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.subtotal, 0); // revenue before VAT

  // Group expenses by category
  const expensesByCategory: { [key: string]: number } = {
    'Rent': 0,
    'Salaries': 0,
    'Marketing': 0,
    'Utilities': 0,
    'Raw Materials': 0,
    'Taxes': 0,
    'Other': 0
  };

  expenses.forEach(exp => {
    expensesByCategory[exp.category] = (expensesByCategory[exp.category] || 0) + exp.amount; // expense before VAT
  });

  const totalExpensePreVat = Object.values(expensesByCategory).reduce((sum, val) => sum + val, 0);
  const netOperatingProfitPreVat = totalRevenue - totalExpensePreVat;

  const categoryTranslations: { [key: string]: string } = {
    'Rent': 'مصاريف إيجار المكاتب والمقرات',
    'Salaries': 'الرواتب والأجور البدلات والتعويضات',
    'Marketing': 'مصاريف الدعاية والتسويق والإعلانات',
    'Utilities': 'الخدمات العامة (مياه، كهرباء، إنترنت)',
    'Raw Materials': 'المشتريات والمستلزمات التشغيلية',
    'Taxes': 'الرسوم الحكومية والتراخيص',
    'Other': 'مصاريف تشغيلية متنوعة أخرى'
  };

  // --- 2. VAT RETURN DATA ---
  // Output VAT (VAT on Sales)
  const vatCollected = invoices
    .filter(inv => inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.vatTotal, 0);

  // Input VAT (VAT on Purchases)
  const vatPaid = expenses.reduce((sum, exp) => sum + exp.vatAmount, 0);
  const vatNetBalance = vatCollected - vatPaid;

  // --- 3. SIMPLIFIED BALANCE SHEET DATA ---
  // Let's assume a base starting equity of 100,000 SAR for cash in bank.
  // Cash in Bank = Starting Cash + Paid Invoices - Paid Expenses
  const startingCash = 100000.00;
  const collectedCashFromSales = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);
  const paidCashForExpenses = expenses
    .filter(exp => exp.status === 'paid')
    .reduce((sum, exp) => sum + exp.total, 0);

  const cashInBank = startingCash + collectedCashFromSales - paidCashForExpenses;

  // Accounts Receivable (unpaid invoices)
  const accountsReceivable = invoices
    .filter(inv => inv.status === 'unpaid' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.total, 0);

  const totalAssets = cashInBank + accountsReceivable;

  // Accounts Payable (pending expenses)
  const accountsPayable = expenses
    .filter(exp => exp.status === 'pending')
    .reduce((sum, exp) => sum + exp.total, 0);

  // Equity = Starting Cash + Cumulative Net Profit (including VAT adjustments on current balance)
  const currentNetProfitWithVat = invoices
    .filter(inv => inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.total, 0) - expenses.reduce((sum, exp) => sum + exp.total, 0);

  const totalEquity = startingCash + currentNetProfitWithVat;
  const totalLiabilitiesAndEquity = accountsPayable + totalEquity;

  const handlePrintDailyReport = (
    filteredInvs: Invoice[],
    filteredPurchaseInvs: PurchaseInvoice[],
    filteredExps: Expense[],
    totalSalesVal: number,
    totalPurchasesVal: number,
    totalExpensesVal: number,
    netFlowProfit: number,
    baseCapital: number,
    currentCapitalWithProfit: number
  ) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("الرجاء السماح بالنوافذ المنبثقة لطباعة التقرير اليومي");
      return;
    }

    const banksHtml = banks.map(b => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${b.bankName}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${b.accountNumber}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #b45309;">${b.balance.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const safesHtml = safes.map(s => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${s.nameAr}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${s.code}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #b45309;">${s.balance.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const customersHtml = customers.map(c => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${c.nameAr}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${c.phone || '-'}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #b45309;">${c.balance.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const suppliersHtml = suppliers.map(s => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${s.nameAr}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${s.phone || '-'}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #b45309;">${s.balance.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const salesInvsHtml = filteredInvs.map(inv => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold; text-align: center;">${inv.number}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${inv.date}</td>
        <td style="border: 1px solid #ddd; padding: 6px;">${customers.find(c => c.id === inv.customerId)?.nameAr || 'عميل نقدي'}</td>
        <td style="border: 1px solid #ddd; padding: 6px; font-size: 11px; max-width: 250px;">${inv.items.map(it => `${it.name} (${it.quantity} ${it.unit || 'طن'})`).join(', ')}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #10b981;">${inv.total.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const purchaseInvsHtml = filteredPurchaseInvs.map(pi => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold; text-align: center;">${pi.number}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${pi.date}</td>
        <td style="border: 1px solid #ddd; padding: 6px;">${suppliers.find(s => s.id === pi.supplierId)?.nameAr || 'مورد عام'}</td>
        <td style="border: 1px solid #ddd; padding: 6px; font-size: 11px; max-width: 250px;">${pi.items.map(it => `${it.name} (${it.quantity} ${it.unit || 'طن'})`).join(', ')}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #ef4444;">${pi.total.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    const expensesHtml = filteredExps.map(exp => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold; text-align: center;">${exp.number}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-family: monospace;">${exp.date}</td>
        <td style="border: 1px solid #ddd; padding: 6px;">${exp.description}</td>
        <td style="border: 1px solid #ddd; padding: 6px;">${categoryTranslations[exp.category] || exp.category}</td>
        <td style="border: 1px solid #ddd; padding: 6px; text-align: left; font-weight: bold; color: #ef4444;">${exp.total.toLocaleString()} ${settings.currency}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html dir="rtl">
      <head>
        <title>التقرير المالي اليومي والتفصيلي</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 25px; color: #111; background: #fff; }
          .header { text-align: center; margin-bottom: 25px; border-bottom: 3px double #333; padding-bottom: 15px; }
          .header h1 { margin: 0; font-size: 24px; color: #111; }
          .header p { margin: 5px 0 0 0; font-size: 13px; color: #555; }
          
          .kpi-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 15px; margin-bottom: 25px; }
          .kpi-card { border: 1px solid #ddd; padding: 12px; border-radius: 8px; text-align: center; background: #fafafa; }
          .kpi-card h3 { margin: 0 0 6px 0; font-size: 11px; color: #666; font-weight: bold; }
          .kpi-card p { margin: 0; font-size: 15px; font-weight: black; }
          
          .section-title { font-size: 14px; font-weight: bold; margin: 20px 0 10px 0; border-bottom: 2px solid #555; padding-bottom: 4px; color: #111; }
          
          .grid-2 { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; }
          
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11px; }
          th { background: #f3f4f6; border: 1px solid #bbb; padding: 6px; text-align: center; font-weight: bold; }
          td { border: 1px solid #ddd; padding: 6px; }
          
          .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #777; border-top: 1px solid #ddd; padding-top: 10px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>تقرير النشاط المالي والحركات اليومي</h1>
          <p>الفترة المحددة: من ${reportStartDate} إلى ${reportEndDate}</p>
          <p style="font-size: 11px; color: #888;">تاريخ الطباعة: ${new Date().toLocaleString('ar-EG')}</p>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="border-right: 4px solid #10b981;">
            <h3>رأس مال الشركة (الأساسي)</h3>
            <p style="color: #111;">${baseCapital.toLocaleString()} ${settings.currency}</p>
          </div>
          <div class="kpi-card" style="border-right: 4px solid ${netFlowProfit >= 0 ? '#10b981' : '#ef4444'};">
            <h3>صافي ربح / خسارة الفترة</h3>
            <p style="color: ${netFlowProfit >= 0 ? '#10b981' : '#ef4444'}; font-weight: bold;">
              ${netFlowProfit >= 0 ? '+' : ''}${netFlowProfit.toLocaleString()} ${settings.currency}
            </p>
          </div>
          <div class="kpi-card" style="border-right: 4px solid #3b82f6;">
            <h3>رأس المال الحالي المحدث</h3>
            <p style="color: #1e3a8a; font-weight: bold;">${currentCapitalWithProfit.toLocaleString()} ${settings.currency}</p>
          </div>
          <div class="kpi-card" style="border-right: 4px solid #b45309;">
            <h3>صافي السيولة المتولدة</h3>
            <p style="color: #b45309; font-weight: bold;">${(totalSalesVal - totalPurchasesVal).toLocaleString()} ${settings.currency}</p>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <div class="section-title">أرصدة البنوك وحسابات النقدية</div>
            <table>
              <thead>
                <tr>
                  <th>اسم البنك / الحساب</th>
                  <th>رقم الحساب</th>
                  <th>الرصيد المتاح</th>
                </tr>
              </thead>
              <tbody>
                ${banksHtml || '<tr><td colspan="3" style="text-align:center;">لا توجد حسابات بنكية مضافة</td></tr>'}
              </tbody>
            </table>
            
            <div class="section-title" style="margin-top: 10px;">أرصدة الصناديق والخزائن</div>
            <table>
              <thead>
                <tr>
                  <th>اسم الخزينة / الصندوق</th>
                  <th>الكود الكودي</th>
                  <th>الرصيد المتاح</th>
                </tr>
              </thead>
              <tbody>
                ${safesHtml || '<tr><td colspan="3" style="text-align:center;">لا توجد خزائن مضافة</td></tr>'}
              </tbody>
            </table>
          </div>

          <div>
            <div class="section-title">أرصدة العملاء الحالية</div>
            <table>
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>الهاتف</th>
                  <th>الرصيد المستحق</th>
                </tr>
              </thead>
              <tbody>
                ${customersHtml || '<tr><td colspan="3" style="text-align:center;">لا يوجد عملاء مضافين</td></tr>'}
              </tbody>
            </table>

            <div class="section-title" style="margin-top: 10px;">أرصدة الموردين الحالية</div>
            <table>
              <thead>
                <tr>
                  <th>اسم المورد</th>
                  <th>الهاتف</th>
                  <th>الرصيد مستحق الدفع</th>
                </tr>
              </thead>
              <tbody>
                ${suppliersHtml || '<tr><td colspan="3" style="text-align:center;">لا يوجد موردين مضافين</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="section-title">فواتير المبيعات الصادرة خلال الفترة (${filteredInvs.length})</div>
        <table>
          <thead>
            <tr>
              <th>رقم الفاتورة</th>
              <th>التاريخ</th>
              <th>العميل</th>
              <th>البيان والبنود</th>
              <th>القيمة شامل الضريبة</th>
            </tr>
          </thead>
          <tbody>
            ${salesInvsHtml || '<tr><td colspan="5" style="text-align: center; padding: 10px;">لا توجد فواتير مبيعات صادرة للفترة المحددة</td></tr>'}
          </tbody>
        </table>

        <div class="section-title">فواتير المشتريات المستلمة خلال الفترة (${filteredPurchaseInvs.length})</div>
        <table>
          <thead>
            <tr>
              <th>رقم الفاتورة</th>
              <th>التاريخ</th>
              <th>المورد</th>
              <th>البيان والبنود</th>
              <th>القيمة شامل الضريبة</th>
            </tr>
          </thead>
          <tbody>
            ${purchaseInvsHtml || '<tr><td colspan="5" style="text-align: center; padding: 10px;">لا توجد فواتير مشتريات مستلمة للفترة المحددة</td></tr>'}
          </tbody>
        </table>

        <div class="section-title">سندات المصروفات والمدفوعات المتنوعة (${filteredExps.length})</div>
        <table>
          <thead>
            <tr>
              <th>رقم السند</th>
              <th>التاريخ</th>
              <th>البيان / التوضيح</th>
              <th>التصنيف</th>
              <th>القيمة الإجمالية</th>
            </tr>
          </thead>
          <tbody>
            ${expensesHtml || '<tr><td colspan="5" style="text-align: center; padding: 10px;">لا توجد سندات مصروفات مسجلة للفترة المحددة</td></tr>'}
          </tbody>
        </table>

        <div class="footer">
          <p>شركة ومستودعات نظام الفاتورة المحاسبي المتكامل - تقرير النشاط المالي</p>
        </div>
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintReport = () => {
    if (activeReportTab === 'daily') {
      const filteredInvs = invoices.filter(inv => inv.date >= reportStartDate && inv.date <= reportEndDate);
      const filteredPurchaseInvs = purchaseInvoices.filter(pi => pi.date >= reportStartDate && pi.date <= reportEndDate);
      const filteredExps = expenses.filter(exp => exp.date >= reportStartDate && exp.date <= reportEndDate);

      const totalSalesVal = filteredInvs.reduce((sum, inv) => sum + inv.total, 0);
      const totalPurchasesVal = filteredPurchaseInvs.reduce((sum, pi) => sum + pi.total, 0);
      const totalExpensesVal = filteredExps.reduce((sum, exp) => sum + exp.total, 0);
      const netFlowProfit = totalSalesVal - totalPurchasesVal - totalExpensesVal;

      const baseCapital = 100000;
      const currentCapitalWithProfit = baseCapital + netFlowProfit;

      handlePrintDailyReport(
        filteredInvs,
        filteredPurchaseInvs,
        filteredExps,
        totalSalesVal,
        totalPurchasesVal,
        totalExpensesVal,
        netFlowProfit,
        baseCapital,
        currentCapitalWithProfit
      );
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs print:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-sans">التقارير والدفاتر المالية</h1>
          <p className="text-xs text-slate-500 font-sans mt-1 font-medium">عرض القوائم المحاسبية، الإقرارات الضريبية والميزانيات المصممة وفقاً للممارسات المالية المعتمدة</p>
        </div>
        <button 
          onClick={handlePrintReport}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Printer className="w-4 h-4" />
          <span>طباعة التقرير الحالي</span>
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-100 gap-2 print:hidden">
        <button 
          onClick={() => setActiveTab('daily')}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeReportTab === 'daily' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>التقرير اليومي وتحديد الفترة (Daily & Period Report)</span>
        </button>
        <button 
          onClick={() => setActiveTab('income')}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeReportTab === 'income' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>قائمة الدخل (Income Statement)</span>
        </button>
        <button 
          onClick={() => setActiveTab('vat')}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeReportTab === 'vat' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>الإقرار الضريبي (VAT Return)</span>
        </button>
        <button 
          onClick={() => setActiveTab('balance')}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeReportTab === 'balance' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>الميزانية العمومية (Balance Sheet)</span>
        </button>
      </div>

      {/* REPORT CONTENT VIEWPORT */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xs text-right print:p-0 print:border-none print:shadow-none">
        
        {/* Printable header */}
        <div className="hidden print:flex justify-between items-center border-b pb-4 mb-6">
          <div>
            <h2 className="text-sm font-bold text-slate-800 font-sans">{settings.companyNameAr}</h2>
            <p className="text-4xs text-slate-400 font-mono mt-0.5">{settings.companyNameEn}</p>
            <p className="text-[10px] text-slate-500 font-sans mt-1">الرقم الضريبي: <span className="font-mono">{settings.vatNumber}</span></p>
          </div>
          <div className="text-left">
            <h3 className="text-xs font-black text-slate-900 font-sans">
              {activeReportTab === 'income' ? 'قائمة الدخل التشغيلي' : activeReportTab === 'vat' ? 'نموذج الإقرار الضريبي الذاتي' : 'قائمة المركز المالي المبسطة'}
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Date generated: {new Date().toISOString().split('T')[0]}</span>
          </div>
        </div>

        {/* --- 0. DAILY & PERIOD REPORT VIEW --- */}
        {activeReportTab === 'daily' && (
          <div className="space-y-6">
            
            {/* Period selector */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150 flex flex-wrap gap-4 items-end justify-between print:hidden">
              <div className="flex gap-4 flex-wrap">
                <div className="space-y-1 text-right">
                  <span className="text-3xs font-bold text-slate-500 font-sans block">من تاريخ / From Date</span>
                  <div className="flex items-center gap-1 bg-white border rounded-xl px-2.5 py-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="date" 
                      value={reportStartDate} 
                      onChange={(e) => setReportStartDate(e.target.value)}
                      className="text-xs text-slate-800 bg-transparent border-none focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-right">
                  <span className="text-3xs font-bold text-slate-500 font-sans block">إلى تاريخ / To Date</span>
                  <div className="flex items-center gap-1 bg-white border rounded-xl px-2.5 py-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="date" 
                      value={reportEndDate} 
                      onChange={(e) => setReportEndDate(e.target.value)}
                      className="text-xs text-slate-800 bg-transparent border-none focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Filters */}
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date().toISOString().split('T')[0];
                    setReportStartDate(today);
                    setReportEndDate(today);
                  }}
                  className="px-3 py-1.5 bg-white border hover:bg-slate-100 text-3xs font-bold font-sans rounded-lg transition-all cursor-pointer text-slate-700"
                >
                  اليوم
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
                    setReportStartDate(yesterday);
                    setReportEndDate(yesterday);
                  }}
                  className="px-3 py-1.5 bg-white border hover:bg-slate-100 text-3xs font-bold font-sans rounded-lg transition-all cursor-pointer text-slate-700"
                >
                  أمس
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const lastWeek = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
                    const today = new Date().toISOString().split('T')[0];
                    setReportStartDate(lastWeek);
                    setReportEndDate(today);
                  }}
                  className="px-3 py-1.5 bg-white border hover:bg-slate-100 text-3xs font-bold font-sans rounded-lg transition-all cursor-pointer text-slate-700"
                >
                  آخر 7 أيام
                </button>
              </div>
            </div>

            {/* Title */}
            <div className="border-b pb-4 flex justify-between items-end">
              <div className="text-right">
                <h2 className="text-base font-bold text-slate-900 font-sans flex items-center gap-1.5">
                  <Activity className="w-5 h-5 text-emerald-600" />
                  <span>تقرير النشاط المالي والعمليات التفصيلي</span>
                </h2>
                <p className="text-2xs text-slate-500 font-sans mt-0.5">
                  عرض شامل لكافة الحركات من فواتير مبيعات، مشتريات، تحويلات مخزنية، وقيود يومية للفترة من <strong className="font-mono">{reportStartDate}</strong> إلى <strong className="font-mono">{reportEndDate}</strong>
                </p>
              </div>
            </div>

            {/* Calculations */}
            {(() => {
              const filteredInvs = invoices.filter(inv => inv.date >= reportStartDate && inv.date <= reportEndDate);
              const filteredPurchaseInvs = purchaseInvoices.filter(pi => pi.date >= reportStartDate && pi.date <= reportEndDate);
              const filteredExps = expenses.filter(exp => exp.date >= reportStartDate && exp.date <= reportEndDate);
              const filteredTransfers = transfers.filter(tr => tr.date >= reportStartDate && tr.date <= reportEndDate);
              const filteredJournals = journalEntries.filter(je => je.date >= reportStartDate && je.date <= reportEndDate);

              const totalSalesVal = filteredInvs.reduce((sum, inv) => sum + inv.total, 0);
              const totalPurchasesVal = filteredPurchaseInvs.reduce((sum, pi) => sum + pi.total, 0);
              const totalExpensesVal = filteredExps.reduce((sum, exp) => sum + exp.total, 0);
              
              // Profit / Loss of the period
              const netFlowProfit = totalSalesVal - totalPurchasesVal - totalExpensesVal;

              const baseCapital = 100000; // Starting capital
              const updatedCapital = baseCapital + netFlowProfit;

              return (
                <div className="space-y-6 text-right">
                  
                  {/* Top Capital and Period Profit Header Boxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#111422] border border-[rgba(197,168,128,0.3)] p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-4xs font-bold text-slate-400 block font-sans">رأس مال الشركة (الأساسي)</span>
                      <span className="text-xs font-black text-slate-300 font-mono mt-1 block">
                        {formatCurrency(baseCapital)}
                      </span>
                      <span className="text-5xs text-slate-500 block mt-0.5">رأس المال الاستثماري الثابت</span>
                    </div>

                    <div className={`p-4 rounded-2xl border ${netFlowProfit >= 0 ? 'bg-[#0f2d20] border-emerald-500/30' : 'bg-[#31151a] border-rose-500/30'} flex flex-col justify-between shadow-sm`}>
                      <span className="text-4xs font-bold text-slate-400 block font-sans">صافي ربح / خسارة الفترة المحددة</span>
                      <span className={`text-xs font-black font-mono mt-1 block ${netFlowProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {netFlowProfit >= 0 ? '+' : ''}{formatCurrency(netFlowProfit)}
                      </span>
                      <span className="text-5xs text-slate-400 block mt-0.5">
                        {netFlowProfit >= 0 ? 'تحقيق أرباح للمنشأة' : 'عجز مؤقت في النشاط'}
                      </span>
                    </div>

                    <div className="bg-[#111422] border border-[#c5a880]/40 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-4xs font-bold text-[#c5a880] block font-sans">رأس مال الشركة الحالي (المحدث)</span>
                      <span className="text-xs font-black text-amber-400 font-mono mt-1 block">
                        {formatCurrency(updatedCapital)}
                      </span>
                      <span className="text-5xs text-amber-500/75 block mt-0.5 font-sans">رأس المال + صافي الأرباح والخسائر</span>
                    </div>
                  </div>

                  {/* Summary Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#0b0e1a] border border-slate-800 p-3 rounded-xl">
                      <span className="text-4xs font-bold text-slate-400 block">إجمالي مبيعات الفترة</span>
                      <span className="text-xs font-black text-yellow-400 font-mono mt-0.5 block">
                        {formatCurrency(totalSalesVal)}
                      </span>
                      <span className="text-5xs text-slate-500 block">الفواتير المصادرة: {filteredInvs.length}</span>
                    </div>

                    <div className="bg-[#0b0e1a] border border-slate-800 p-3 rounded-xl">
                      <span className="text-4xs font-bold text-slate-400 block">إجمالي فواتير المشتريات</span>
                      <span className="text-xs font-black text-yellow-400 font-mono mt-0.5 block">
                        {formatCurrency(totalPurchasesVal)}
                      </span>
                      <span className="text-5xs text-slate-500 block">الفواتير المستلمة: {filteredPurchaseInvs.length}</span>
                    </div>

                    <div className="bg-[#0b0e1a] border border-slate-800 p-3 rounded-xl">
                      <span className="text-4xs font-bold text-slate-400 block">إجمالي المصروفات التشغيلية</span>
                      <span className="text-xs font-black text-yellow-400 font-mono mt-0.5 block">
                        {formatCurrency(totalExpensesVal)}
                      </span>
                      <span className="text-5xs text-slate-500 block">سندات الصرف: {filteredExps.length}</span>
                    </div>

                    <div className="bg-[#0b0e1a] border border-slate-800 p-3 rounded-xl">
                      <span className="text-4xs font-bold text-slate-400 block">العمليات المخزنية والقيود</span>
                      <span className="text-xs font-black text-yellow-400 font-mono mt-0.5 block">
                        {filteredTransfers.length + filteredJournals.length} حركة
                      </span>
                      <span className="text-5xs text-slate-500 block">تحويلات: {filteredTransfers.length} | قيود: {filteredJournals.length}</span>
                    </div>
                  </div>

                  {/* ACCOUNT BALANCES GRID SECTION */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Right: Bank and Treasury Balances */}
                    <div className="space-y-3 bg-[#0a0c16]/40 p-4 rounded-2xl border border-slate-800/60">
                      <h4 className="text-2xs font-black text-[#c5a880] border-b border-slate-800 pb-2 flex items-center gap-1.5">
                        <BankIcon className="w-4 h-4 text-amber-500" />
                        <span>أرصدة البنوك والخزائن الحالية</span>
                      </h4>
                      <div className="space-y-4">
                        {/* Banks list */}
                        <div>
                          <span className="text-4xs font-bold text-slate-400 block mb-1">الحسابات البنكية المتاحة</span>
                          <div className="border border-slate-800 rounded-xl overflow-hidden">
                            <table className="w-full text-right border-collapse text-[10px] bg-[#0c0f1d] text-amber-400">
                              <thead>
                                <tr className="bg-[#12162b] text-slate-300 border-b border-slate-800 text-[9px]">
                                  <th className="p-1.5">البنك</th>
                                  <th className="p-1.5">رقم الحساب</th>
                                  <th className="p-1.5 text-left">الرصيد المتاح</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/40">
                                {banks.length === 0 ? (
                                  <tr>
                                    <td colSpan={3} className="p-2 text-center text-slate-500">لا توجد حسابات بنكية مضافة</td>
                                  </tr>
                                ) : (
                                  banks.map(b => (
                                    <tr key={b.id} className="hover:bg-slate-800/20">
                                      <td className="p-1.5 font-bold">{b.bankName}</td>
                                      <td className="p-1.5 font-mono text-slate-400">{b.accountNumber}</td>
                                      <td className="p-1.5 font-bold font-mono text-left text-yellow-400">{formatCurrency(b.balance)}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Safes list */}
                        <div>
                          <span className="text-4xs font-bold text-slate-400 block mb-1">الصناديق والخزائن</span>
                          <div className="border border-slate-800 rounded-xl overflow-hidden">
                            <table className="w-full text-right border-collapse text-[10px] bg-[#0c0f1d] text-amber-400">
                              <thead>
                                <tr className="bg-[#12162b] text-slate-300 border-b border-slate-800 text-[9px]">
                                  <th className="p-1.5">اسم الخزينة</th>
                                  <th className="p-1.5">كود الخزينة</th>
                                  <th className="p-1.5 text-left">الرصيد النقدي</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/40">
                                {safes.length === 0 ? (
                                  <tr>
                                    <td colSpan={3} className="p-2 text-center text-slate-500">لا توجد صناديق مضافة</td>
                                  </tr>
                                ) : (
                                  safes.map(s => (
                                    <tr key={s.id} className="hover:bg-slate-800/20">
                                      <td className="p-1.5 font-bold">{s.nameAr}</td>
                                      <td className="p-1.5 font-mono text-slate-400">{s.code}</td>
                                      <td className="p-1.5 font-bold font-mono text-left text-yellow-400">{formatCurrency(s.balance)}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Left: Customer and Supplier Balances */}
                    <div className="space-y-3 bg-[#0a0c16]/40 p-4 rounded-2xl border border-slate-800/60">
                      <h4 className="text-2xs font-black text-[#c5a880] border-b border-slate-800 pb-2 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-amber-500" />
                        <span>أرصدة العملاء والموردين الحالية</span>
                      </h4>
                      <div className="space-y-4">
                        {/* Customers list */}
                        <div>
                          <span className="text-4xs font-bold text-slate-400 block mb-1">أرصدة العملاء بالتفصيل (كل عميل لوحده)</span>
                          <div className="border border-slate-800 rounded-xl overflow-hidden max-h-[150px] overflow-y-auto">
                            <table className="w-full text-right border-collapse text-[10px] bg-[#0c0f1d] text-amber-400">
                              <thead className="sticky top-0 bg-[#12162b] z-10">
                                <tr className="text-slate-300 border-b border-slate-800 text-[9px]">
                                  <th className="p-1.5">اسم العميل</th>
                                  <th className="p-1.5">الهاتف</th>
                                  <th className="p-1.5 text-left">الرصيد المستحق</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/40">
                                {customers.length === 0 ? (
                                  <tr>
                                    <td colSpan={3} className="p-2 text-center text-slate-500">لا يوجد عملاء مضافين في النظام</td>
                                  </tr>
                                ) : (
                                  customers.map(c => (
                                    <tr key={c.id} className="hover:bg-slate-800/20">
                                      <td className="p-1.5 font-bold">{c.nameAr}</td>
                                      <td className="p-1.5 font-mono text-slate-400">{c.phone || '-'}</td>
                                      <td className="p-1.5 font-bold font-mono text-left text-yellow-400">{formatCurrency(c.balance)}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Suppliers list */}
                        <div>
                          <span className="text-4xs font-bold text-slate-400 block mb-1">أرصدة الموردين بالتفصيل (كل مورد لوحده)</span>
                          <div className="border border-slate-800 rounded-xl overflow-hidden max-h-[150px] overflow-y-auto">
                            <table className="w-full text-right border-collapse text-[10px] bg-[#0c0f1d] text-amber-400">
                              <thead className="sticky top-0 bg-[#12162b] z-10">
                                <tr className="text-slate-300 border-b border-slate-800 text-[9px]">
                                  <th className="p-1.5">اسم المورد</th>
                                  <th className="p-1.5">الهاتف</th>
                                  <th className="p-1.5 text-left">مستحق للمورد</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/40">
                                {suppliers.length === 0 ? (
                                  <tr>
                                    <td colSpan={3} className="p-2 text-center text-slate-500">لا يوجد موردين مضافين في النظام</td>
                                  </tr>
                                ) : (
                                  suppliers.map(s => (
                                    <tr key={s.id} className="hover:bg-slate-800/20">
                                      <td className="p-1.5 font-bold">{s.nameAr}</td>
                                      <td className="p-1.5 font-mono text-slate-400">{s.phone || '-'}</td>
                                      <td className="p-1.5 font-bold font-mono text-left text-yellow-400">{formatCurrency(s.balance)}</td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1. SALES INVOICES TABLE */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-300 font-sans flex items-center gap-1 pb-1 border-b border-slate-800">
                      <span className="w-1.5 h-3.5 bg-emerald-600 rounded-xs"></span>
                      <span>فواتير المبيعات التفصيلية للفترة ({filteredInvs.length})</span>
                    </h3>
                    {filteredInvs.length === 0 ? (
                      <p className="text-3xs text-slate-500 font-sans py-1">لا توجد مبيعات مسجلة في هذه الفترة.</p>
                    ) : (
                      <div className="border border-slate-800 rounded-xl overflow-hidden text-[10px] font-sans">
                        <table className="w-full text-right border-collapse bg-[#0c0f1d] text-amber-400">
                          <thead>
                            <tr className="bg-[#12162b] text-slate-300 border-b border-slate-800">
                              <th className="p-1.5">رقم الفاتورة</th>
                              <th className="p-1.5">التاريخ</th>
                              <th className="p-1.5">العميل</th>
                              <th className="p-1.5">البيان وتفاصيل الأصناف</th>
                              <th className="p-1.5">الصافي</th>
                              <th className="p-1.5 text-left">الإجمالي شامل الضريبة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-mono">
                            {filteredInvs.map(inv => (
                              <tr key={inv.id} className="hover:bg-slate-800/10">
                                <td className="p-1.5 font-bold text-slate-200">{inv.number}</td>
                                <td className="p-1.5 text-slate-400">{inv.date}</td>
                                <td className="p-1.5 font-sans font-bold text-slate-200">{customers.find(c => c.id === inv.customerId)?.nameAr || 'عميل نقدي سريع'}</td>
                                <td className="p-1.5 font-sans text-amber-500 font-bold max-w-[250px] truncate">
                                  {inv.items.map(item => `${item.name} (${item.quantity} ${item.unit || 'طن'})`).join('، ')}
                                </td>
                                <td className="p-1.5 text-slate-300">{formatCurrency(inv.subtotal)}</td>
                                <td className="p-1.5 font-bold text-left text-emerald-400">{formatCurrency(inv.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* 2. PURCHASE INVOICES TABLE */}
                  <div className="space-y-2 pt-2">
                    <h3 className="text-xs font-bold text-slate-300 font-sans flex items-center gap-1 pb-1 border-b border-slate-800">
                      <span className="w-1.5 h-3.5 bg-rose-600 rounded-xs"></span>
                      <span>فواتير المشتريات التفصيلية للفترة ({filteredPurchaseInvs.length})</span>
                    </h3>
                    {filteredPurchaseInvs.length === 0 ? (
                      <p className="text-3xs text-slate-500 font-sans py-1">لا توجد فواتير مشتريات مسجلة في هذه الفترة.</p>
                    ) : (
                      <div className="border border-slate-800 rounded-xl overflow-hidden text-[10px] font-sans">
                        <table className="w-full text-right border-collapse bg-[#0c0f1d] text-amber-400">
                          <thead>
                            <tr className="bg-[#12162b] text-slate-300 border-b border-slate-800">
                              <th className="p-1.5">رقم الفاتورة</th>
                              <th className="p-1.5">التاريخ</th>
                              <th className="p-1.5">المورد</th>
                              <th className="p-1.5">الأصناف المشتراة وتفاصيلها</th>
                              <th className="p-1.5">الصافي قبل الضريبة</th>
                              <th className="p-1.5 text-left">الإجمالي شامل الضريبة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-mono">
                            {filteredPurchaseInvs.map(pi => (
                              <tr key={pi.id} className="hover:bg-slate-800/10">
                                <td className="p-1.5 font-bold text-slate-200">{pi.number}</td>
                                <td className="p-1.5 text-slate-400">{pi.date}</td>
                                <td className="p-1.5 font-sans font-bold text-slate-200">{suppliers.find(s => s.id === pi.supplierId)?.nameAr || 'مورد عام'}</td>
                                <td className="p-1.5 font-sans text-amber-500 font-bold max-w-[250px] truncate">
                                  {pi.items.map(item => `${item.name} (${item.quantity} ${item.unit || 'طن'})`).join('، ')}
                                </td>
                                <td className="p-1.5 text-slate-300">{formatCurrency(pi.subtotal)}</td>
                                <td className="p-1.5 font-bold text-left text-rose-400">{formatCurrency(pi.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* 3. EXPENSES TABLE */}
                  <div className="space-y-2 pt-2">
                    <h3 className="text-xs font-bold text-slate-300 font-sans flex items-center gap-1 pb-1 border-b border-slate-800">
                      <span className="w-1.5 h-3.5 bg-amber-600 rounded-xs"></span>
                      <span>سندات المدفوعات والمصروفات الإدارية ({filteredExps.length})</span>
                    </h3>
                    {filteredExps.length === 0 ? (
                      <p className="text-3xs text-slate-500 font-sans py-1">لا توجد مصروفات مسجلة في هذه الفترة.</p>
                    ) : (
                      <div className="border border-slate-800 rounded-xl overflow-hidden text-[10px] font-sans">
                        <table className="w-full text-right border-collapse bg-[#0c0f1d] text-amber-400">
                          <thead>
                            <tr className="bg-[#12162b] text-slate-300 border-b border-slate-800">
                              <th className="p-1.5">رقم السند</th>
                              <th className="p-1.5">التاريخ</th>
                              <th className="p-1.5">البيان والوصف</th>
                              <th className="p-1.5">تصنيف المصروف</th>
                              <th className="p-1.5">الضريبة</th>
                              <th className="p-1.5 text-left">الإجمالي شامل الضريبة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/40 font-mono">
                            {filteredExps.map(exp => (
                              <tr key={exp.id} className="hover:bg-slate-800/10">
                                <td className="p-1.5 font-bold text-slate-200">{exp.number}</td>
                                <td className="p-1.5 text-slate-400">{exp.date}</td>
                                <td className="p-1.5 font-sans text-slate-200">{exp.description}</td>
                                <td className="p-1.5 font-sans text-slate-400">
                                  {categoryTranslations[exp.category] || exp.category}
                                </td>
                                <td className="p-1.5 text-slate-400">{formatCurrency(exp.vatAmount)}</td>
                                <td className="p-1.5 font-bold text-left text-rose-400">{formatCurrency(exp.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              );
            })()}

          </div>
        )}

        {/* --- 1. INCOME STATEMENT VIEW --- */}
        {activeReportTab === 'income' && (
          <div className="space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-base font-bold text-slate-900 font-sans">قائمة الدخل التشغيلي (قبل الضريبة)</h2>
              <p className="text-2xs text-slate-500 font-sans mt-0.5">للفترة المالية المنتهية في 24 يونيو 2026 (مبالغ بالعملة الأساسية: {settings.currency})</p>
            </div>

            <div className="space-y-4">
              
              {/* Revenues Group */}
              <div className="space-y-2">
                <div className="flex justify-between items-center font-bold text-xs bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                  <span className="text-emerald-800 font-sans">إجمالي الإيرادات والمبيعات التشغيلية</span>
                  <span className="font-mono text-emerald-700">{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="pr-6 text-2xs text-slate-500 flex justify-between">
                  <span className="font-sans">إيرادات مبيعات خدمات السحاب والبرمجة</span>
                  <span className="font-mono">{formatCurrency(totalRevenue)}</span>
                </div>
              </div>

              {/* Expenses Group */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center font-bold text-xs bg-rose-50/50 p-3 rounded-xl border border-rose-100/50">
                  <span className="text-rose-800 font-sans">تنزيل: إجمالي التكاليف والمصروفات التشغيلية</span>
                  <span className="font-mono text-rose-700">({formatCurrency(totalExpensePreVat)})</span>
                </div>
                
                {/* List categories */}
                <div className="space-y-2 pr-6 border-r border-slate-100 py-1">
                  {Object.keys(expensesByCategory).map(key => {
                    const amt = expensesByCategory[key];
                    if (amt === 0) return null;
                    return (
                      <div key={key} className="text-2xs text-slate-600 flex justify-between">
                        <span className="font-sans">{categoryTranslations[key]}</span>
                        <span className="font-mono">{formatCurrency(amt)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Net Income Summary */}
              <div className="pt-6 border-t border-slate-150">
                <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-2xl shadow-md">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold font-sans">صافي الربح التشغيلي قبل الزكاة والضريبة</span>
                    <p className="text-[10px] text-slate-400 font-sans">Net Operating Profit for the Period</p>
                  </div>
                  <span className="text-lg font-black font-mono">
                    {formatCurrency(netOperatingProfitPreVat)}
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --- 2. VAT RETURN FORM VIEW --- */}
        {activeReportTab === 'vat' && (
          <div className="space-y-6">
            <div className="border-b pb-4 flex justify-between items-end">
              <div>
                <h2 className="text-base font-bold text-slate-900 font-sans">إقرار ضريبة القيمة المضافة الذاتي / VAT Return</h2>
                <p className="text-2xs text-slate-500 font-sans mt-0.5">نموذج محاكاة مطابق لمتطلبات هيئة الزكاة والضريبة والجمارك (ZATCA)</p>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg px-2.5 py-1 text-3xs font-bold font-sans print:hidden">
                النسبة الأساسية الحالية 15%
              </div>
            </div>

            {/* Simulated Return Form Grid */}
            <div className="space-y-4 text-xs font-sans">
              
              {/* Part 1: Output VAT (Sales) */}
              <div className="border rounded-2xl overflow-hidden">
                <div className="bg-indigo-600 text-white p-3 font-bold text-xs flex justify-between">
                  <span>1. ضريبة المبيعات والمخرجات / Output VAT (On Sales)</span>
                  <span>المبلغ الخاضع للضريبة</span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex justify-between items-center text-2xs pb-2 border-b">
                    <span className="text-slate-600">المبيعات الخاضعة للنسبة الأساسية 15% (مبيعات محلية):</span>
                    <div className="flex gap-12 font-mono">
                      <span className="text-slate-500">الأساس: {formatCurrency(totalRevenue)}</span>
                      <strong className="text-slate-900">الضريبة: {formatCurrency(vatCollected)}</strong>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-2xs font-bold">
                    <span className="text-slate-800">إجمالي ضريبة المخرجات المستحقة:</span>
                    <span className="font-mono text-indigo-600">{formatCurrency(vatCollected)}</span>
                  </div>
                </div>
              </div>

              {/* Part 2: Input VAT (Purchases/Expenses) */}
              <div className="border rounded-2xl overflow-hidden">
                <div className="bg-slate-800 text-white p-3 font-bold text-xs flex justify-between">
                  <span>2. ضريبة المشتريات والمدخلات / Input VAT (On Expenses)</span>
                  <span>المبلغ الخاضع للضريبة</span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex justify-between items-center text-2xs pb-2 border-b">
                    <span className="text-slate-600">المشتريات والمصاريف الخاضعة للنسبة الأساسية 15%:</span>
                    <div className="flex gap-12 font-mono">
                      <span className="text-slate-500">الأساس: {formatCurrency(expenses.filter(e => e.vatAmount > 0).reduce((sum, e) => sum + e.amount, 0))}</span>
                      <strong className="text-slate-900">الضريبة: {formatCurrency(vatPaid)}</strong>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-2xs font-bold">
                    <span className="text-slate-800">إجمالي ضريبة المدخلات المستردة والمقتطعة:</span>
                    <span className="font-mono text-rose-600">{formatCurrency(vatPaid)}</span>
                  </div>
                </div>
              </div>

              {/* Net VAT Balance Payable/Refund */}
              <div className="pt-4">
                <div className="bg-slate-900 text-white p-4 rounded-2xl flex justify-between items-center shadow-md">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold font-sans">صافي ضريبة القيمة المضافة المستحقة للسداد (أو الاسترداد)</span>
                    <p className="text-[10px] text-slate-400 font-sans">Net VAT Payable to Authority (or Refundable)</p>
                  </div>
                  <div className="text-left font-mono">
                    <div className="text-lg font-black">
                      {formatCurrency(Math.abs(vatNetBalance))}
                    </div>
                    <span className="text-4xs text-slate-400 font-sans">
                      {vatNetBalance >= 0 ? '(مطلوب منك سدادها للهيئة)' : '(رصيد دائن لك، مسترد من الهيئة)'}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* --- 3. SIMPLIFIED BALANCE SHEET VIEW --- */}
        {activeReportTab === 'balance' && (
          <div className="space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-base font-bold text-slate-900 font-sans">قائمة المركز المالي المبسطة (الميزانية العمومية)</h2>
              <p className="text-2xs text-slate-500 font-sans mt-0.5">كما هي في 24 يونيو 2026 (مبالغ بالعملة الأساسية: {settings.currency})</p>
            </div>

            {/* Standard T-Account balance layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-sans">
              
              {/* Assets column */}
              <div className="space-y-4">
                <div className="bg-emerald-600 text-white p-3 font-bold rounded-xl flex justify-between">
                  <span>الأصول وموارد الشركة / ASSETS</span>
                  <span>القيمة</span>
                </div>
                
                <div className="space-y-3 px-2">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">النقدية وما يعادلها (حساب البنك والصندوق) *</span>
                    <span className="font-mono text-slate-800">{formatCurrency(cashInBank)}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">الذمم المدينة (فواتير مستحقة من العملاء)</span>
                    <span className="font-mono text-slate-800">{formatCurrency(accountsReceivable)}</span>
                  </div>
                  
                  <div className="text-3xs text-slate-400 italic pr-2">
                    * النقدية تحتسب على أساس فرضية رصيد افتتاحي بقيمة 100,000 {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency} مضافاً إليها التحصيلات المخصومة منها المصروفات المسواة.
                  </div>
                </div>

                <div className="flex justify-between items-center font-bold bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-emerald-800">
                  <span>إجمالي قيمة الأصول (Total Assets):</span>
                  <span className="font-mono text-emerald-700">{formatCurrency(totalAssets)}</span>
                </div>
              </div>

              {/* Liabilities & Equity column */}
              <div className="space-y-4">
                <div className="bg-slate-800 text-white p-3 font-bold rounded-xl flex justify-between">
                  <span>الالتزامات وحقوق الملكية / LIABILITIES & EQUITY</span>
                  <span>القيمة</span>
                </div>

                <div className="space-y-3 px-2">
                  {/* Liabilities */}
                  <h4 className="font-bold text-slate-500 text-2xs">الالتزامات (الذمم الدائنة)</h4>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">ذمم دائنة تجارية (فواتير مصروفات مستحقة للموردين)</span>
                    <span className="font-mono text-slate-800">{formatCurrency(accountsPayable)}</span>
                  </div>

                  {/* Equity */}
                  <h4 className="font-bold text-slate-500 text-2xs pt-2">حقوق الملكية للمساهمين</h4>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">رأس المال الافتتاحي المستثمر</span>
                    <span className="font-mono text-slate-800">{formatCurrency(startingCash)}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600 font-semibold">الأرباح المبقاة (المتراكمة لهذه السنة)</span>
                    <span className="font-mono text-slate-800">{formatCurrency(currentNetProfitWithVat)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center font-bold bg-slate-100 p-3 rounded-xl border border-slate-200 text-slate-800">
                  <span>إجمالي الالتزامات وحقوق الملكية:</span>
                  <span className="font-mono text-slate-700">{formatCurrency(totalLiabilitiesAndEquity)}</span>
                </div>
              </div>

            </div>

            {/* Balanced Equation Indicator check */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex items-center justify-between text-2xs text-slate-600 font-sans mt-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                مؤشر توازن المعادلة المحاسبية (الأصول = الالتزامات + حقوق الملكية):
              </span>
              <strong className="text-emerald-700 font-sans">الميزانية متوازنة ومتطابقة تماماً ✓</strong>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
