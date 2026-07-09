import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  Plus,
  Coins,
  ArrowLeftRight,
  TrendingDown,
  ArrowDownRight,
  ArrowUpRight,
  ShieldCheck,
  CalendarDays,
  FileCheck2,
  AlertCircle,
  HelpCircle,
  Activity,
  CheckCircle,
  UserCheck,
  Printer
} from 'lucide-react';
import { Customer, Supplier, Safe, BankAccount, InvestmentTransaction, Settings as SettingsType } from '../types';

interface InvestmentsProps {
  customers: Customer[];
  suppliers: Supplier[];
  safes: Safe[];
  banks: BankAccount[];
  investmentTransactions: InvestmentTransaction[];
  settings: SettingsType;
  onAddInvestmentTransaction: (tx: Omit<InvestmentTransaction, 'id'>) => void;
  onUpdateContactInvestorStatus: (contactId: string, contactType: 'customer' | 'supplier', isInvestor: boolean, status?: 'active' | 'suspended' | 'inactive', investmentOpeningBalance?: number) => void;
  onAddQuickContact: (name: string, phone: string, email: string, type: 'customer' | 'supplier') => string; // Returns new contact ID
}

export default function Investments({
  customers,
  suppliers,
  safes,
  banks,
  investmentTransactions,
  settings,
  onAddInvestmentTransaction,
  onUpdateContactInvestorStatus,
  onAddQuickContact
}: InvestmentsProps) {
  const [activeTab, setActiveTab] = useState<'investors' | 'ops' | 'transfer'>('investors');
  const currencyLabel = settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency;

  // Modals
  const [showAddInvestorModal, setShowAddInvestorModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showProfitModal, setShowProfitModal] = useState(false);
  const [showLossModal, setShowLossModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // Selected Investor for details card
  const [selectedInvestorId, setSelectedInvestorId] = useState<string | null>(null);
  const [selectedInvestorType, setSelectedInvestorType] = useState<'customer' | 'supplier'>('customer');

  // Forms
  // 1. Add Investor form
  const [isNewContact, setIsNewContact] = useState(false);
  const [existingContactId, setExistingContactId] = useState('');
  const [existingContactType, setExistingContactType] = useState<'customer' | 'supplier'>('customer');
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactType, setNewContactType] = useState<'customer' | 'supplier'>('customer');
  const [investmentOpeningBalanceState, setInvestmentOpeningBalanceState] = useState<number>(0);

  // 2. Deposit form
  const [depContactId, setDepContactId] = useState('');
  const [depContactType, setDepContactType] = useState<'customer' | 'supplier'>('customer');
  const [depAmount, setDepAmount] = useState<number>(0);
  const [depDate, setDepDate] = useState(new Date().toISOString().split('T')[0]);
  const [depMethod, setDepMethod] = useState<'safe' | 'bank'>('safe');
  const [depSourceId, setDepSourceId] = useState('');
  const [depDesc, setDepDesc] = useState('');

  // 3. Profit form
  const [profContactId, setProfContactId] = useState('');
  const [profContactType, setProfContactType] = useState<'customer' | 'supplier'>('customer');
  const [profAmount, setProfAmount] = useState<number>(0);
  const [profDate, setProfDate] = useState(new Date().toISOString().split('T')[0]);
  const [profDesc, setProfDesc] = useState('');

  // 4. Loss form
  const [lossContactId, setLossContactId] = useState('');
  const [lossContactType, setLossContactType] = useState<'customer' | 'supplier'>('customer');
  const [lossAmount, setLossAmount] = useState<number>(0);
  const [lossDate, setLossDate] = useState(new Date().toISOString().split('T')[0]);
  const [lossDesc, setLossDesc] = useState('');

  // 5. Withdraw form
  const [withContactId, setWithContactId] = useState('');
  const [withContactType, setWithContactType] = useState<'customer' | 'supplier'>('customer');
  const [withAmount, setWithAmount] = useState<number>(0);
  const [withDate, setWithDate] = useState(new Date().toISOString().split('T')[0]);
  const [withMethod, setWithMethod] = useState<'safe' | 'bank'>('safe');
  const [withSourceId, setWithSourceId] = useState('');
  const [withReason, setWithReason] = useState('');
  const [withDesc, setWithDesc] = useState('');

  // 6. Transfer form
  const [trDirection, setTrDirection] = useState<'inv_to_curr' | 'curr_to_inv'>('inv_to_curr');
  const [trContactId, setTrContactId] = useState('');
  const [trContactType, setTrContactType] = useState<'customer' | 'supplier'>('customer');
  const [trAmount, setTrAmount] = useState<number>(0);
  const [trDate, setTrDate] = useState(new Date().toISOString().split('T')[0]);
  const [trDesc, setTrDesc] = useState('');

  // Status and Alerts
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const triggerAlert = (type: 'success' | 'error', text: string) => {
    if (type === 'success') {
      setSuccessMsg(text);
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(text);
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  // Get list of unified investors
  const investorsList = [
    ...customers.filter(c => c.isInvestor).map(c => ({ ...c, type: 'customer' as const })),
    ...suppliers.filter(s => s.isInvestor).map(s => ({ ...s, type: 'supplier' as const }))
  ];

  // All contacts for dropdowns (non-investor first or all)
  const allContacts = [
    ...customers.map(c => ({ id: c.id, name: c.nameAr, balance: c.balance, isInvestor: !!c.isInvestor, type: 'customer' as const })),
    ...suppliers.map(s => ({ id: s.id, name: s.nameAr, balance: s.balance, isInvestor: !!s.isInvestor, type: 'supplier' as const }))
  ];

  const handleCreateInvestor = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNewContact) {
      if (!newContactName) {
        triggerAlert('error', 'الرجاء إدخال اسم المستثمر');
        return;
      }
      const newId = onAddQuickContact(newContactName, newContactPhone, newContactEmail, newContactType);
      onUpdateContactInvestorStatus(newId, newContactType, true, 'active', investmentOpeningBalanceState);
      triggerAlert('success', `تم تسجيل وتفعيل المستثمر الجديد: ${newContactName}`);
    } else {
      if (!existingContactId) {
        triggerAlert('error', 'الرجاء اختيار جهة اتصال');
        return;
      }
      onUpdateContactInvestorStatus(existingContactId, existingContactType, true, 'active', investmentOpeningBalanceState);
      const contactName = allContacts.find(c => c.id === existingContactId && c.type === existingContactType)?.name || '';
      triggerAlert('success', `تم تفعيل صفة مستثمر لـ: ${contactName}`);
    }
    // Reset Form
    setIsNewContact(false);
    setExistingContactId('');
    setNewContactName('');
    setNewContactPhone('');
    setNewContactEmail('');
    setInvestmentOpeningBalanceState(0);
    setShowAddInvestorModal(false);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depContactId || depAmount <= 0 || !depSourceId) {
      triggerAlert('error', 'الرجاء ملء جميع الحقول المطلوبة بمبالغ صحيحة');
      return;
    }
    onAddInvestmentTransaction({
      type: 'deposit',
      date: depDate,
      contactId: depContactId,
      contactType: depContactType,
      amount: depAmount,
      paymentMethod: depMethod,
      paymentSourceId: depSourceId,
      description: depDesc || `إيداع رأس مال بقيمة ${depAmount} ${currencyLabel}`
    });
    triggerAlert('success', 'تم تسجيل عملية إيداع رأس المال وتحديث الحسابات تلقائياً');
    setShowDepositModal(false);
    // Reset
    setDepContactId('');
    setDepAmount(0);
    setDepDesc('');
  };

  const handleProfitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profContactId || profAmount <= 0) {
      triggerAlert('error', 'الرجاء اختيار مستثمر وإدخال مبلغ الربح');
      return;
    }
    onAddInvestmentTransaction({
      type: 'profit',
      date: profDate,
      contactId: profContactId,
      contactType: profContactType,
      amount: profAmount,
      description: profDesc || `توزيع أرباح بقيمة ${profAmount} ${currencyLabel}`
    });
    triggerAlert('success', 'تم توزيع الأرباح وزيادة رصيد الاستثمار وتوليد القيد تلقائياً');
    setShowProfitModal(false);
    // Reset
    setProfContactId('');
    setProfAmount(0);
    setProfDesc('');
  };

  const handleLossSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lossContactId || lossAmount <= 0) {
      triggerAlert('error', 'الرجاء اختيار مستثمر وإدخال قيمة الخسارة');
      return;
    }
    onAddInvestmentTransaction({
      type: 'loss',
      date: lossDate,
      contactId: lossContactId,
      contactType: lossContactType,
      amount: lossAmount,
      description: lossDesc || `تحميل خسائر بقيمة ${lossAmount} ${currencyLabel}`
    });
    triggerAlert('success', 'تم تحميل الخسائر وتخفيض رصيد الاستثمار وتوليد القيد تلقائياً');
    setShowLossModal(false);
    // Reset
    setLossContactId('');
    setLossAmount(0);
    setLossDesc('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withContactId || withAmount <= 0 || !withSourceId) {
      triggerAlert('error', 'الرجاء اختيار مستثمر، الصندوق/البنك، وتحديد المبلغ');
      return;
    }
    onAddInvestmentTransaction({
      type: 'withdraw',
      date: withDate,
      contactId: withContactId,
      contactType: withContactType,
      amount: withAmount,
      paymentMethod: withMethod,
      paymentSourceId: withSourceId,
      description: withDesc || `سحب من الاستثمار بقيمة ${withAmount} ${currencyLabel}`,
      reason: withReason
    });
    triggerAlert('success', 'تم تسجيل عملية السحب من الاستثمار وتحديث رصيد الصندوق/البنك بنجاح');
    setShowWithdrawModal(false);
    // Reset
    setWithContactId('');
    setWithAmount(0);
    setWithReason('');
    setWithDesc('');
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trContactId || trAmount <= 0) {
      triggerAlert('error', 'الرجاء تحديد المستثمر والمبلغ المراد تحويله');
      return;
    }

    const txType = trDirection === 'inv_to_curr' ? 'transfer_to_current' : 'transfer_from_current';
    onAddInvestmentTransaction({
      type: txType,
      date: trDate,
      contactId: trContactId,
      contactType: trContactType,
      amount: trAmount,
      description: trDesc || (trDirection === 'inv_to_curr' 
        ? `تحويل من حساب الاستثمار للحساب الجاري بقيمة ${trAmount} ${currencyLabel}` 
        : `تحويل من الحساب الجاري لحساب الاستثمار بقيمة ${trAmount} ${currencyLabel}`)
    });

    triggerAlert('success', 'تم تنفيذ التحويل وتحديث الأرصدة وتوليد قيد اليومية التلقائي بنجاح');
    // Reset
    setTrContactId('');
    setTrAmount(0);
    setTrDesc('');
  };

  // Find selected investor details for details panel
  const selectedInvestor = selectedInvestorId 
    ? investorsList.find(i => i.id === selectedInvestorId && i.type === selectedInvestorType) 
    : null;

  // Compute stats for selected investor
  const investorTxs = selectedInvestor 
    ? investmentTransactions.filter(t => t.contactId === selectedInvestor.id && t.contactType === selectedInvestor.type)
    : [];

  const capitalSum = investorTxs
    .filter(t => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0) - 
    investorTxs
    .filter(t => t.type === 'withdraw')
    .reduce((sum, t) => sum + t.amount, 0);

  const profitsSum = investorTxs
    .filter(t => t.type === 'profit')
    .reduce((sum, t) => sum + t.amount, 0);

  const lossesSum = investorTxs
    .filter(t => t.type === 'loss')
    .reduce((sum, t) => sum + t.amount, 0);

  const transfersToCurrentSum = investorTxs
    .filter(t => t.type === 'transfer_to_current')
    .reduce((sum, t) => sum + t.amount, 0);

  const transfersFromCurrentSum = investorTxs
    .filter(t => t.type === 'transfer_from_current')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = (capitalSum + profitsSum + transfersFromCurrentSum) - (lossesSum + transfersToCurrentSum);

  const handlePrintInvestorStatement = () => {
    if (!selectedInvestor) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("الرجاء السماح بالنوافذ المنبثقة لطباعة كشف الحساب");
      return;
    }

    const rowsHtml = [...investorTxs].reverse().map(tx => {
      let typeText = '';
      let typeColor = '';
      if (tx.type === 'deposit') {
        typeText = 'إيداع رأس مال';
        typeColor = '#10b981';
      } else if (tx.type === 'withdraw') {
        typeText = 'سحب من الاستثمار';
        typeColor = '#ef4444';
      } else if (tx.type === 'profit') {
        typeText = 'توزيع أرباح';
        typeColor = '#10b981';
      } else if (tx.type === 'loss') {
        typeText = 'تحميل خسائر';
        typeColor = '#ef4444';
      } else if (tx.type === 'transfer_to_current') {
        typeText = 'تحويل للجاري';
        typeColor = '#f59e0b';
      } else if (tx.type === 'transfer_from_current') {
        typeText = 'تحويل للاستثمار';
        typeColor = '#3b82f6';
      }

      return `
        <tr>
          <td style="font-family: monospace;">${tx.date}</td>
          <td style="font-weight: bold; color: ${typeColor};">${typeText}</td>
          <td>${tx.description}</td>
          <td style="font-family: monospace; font-weight: bold; text-align: left;">${tx.amount.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</td>
          <td>${tx.paymentMethod === 'safe' ? 'الخزينة نقداً' : tx.paymentMethod === 'bank' ? 'الحساب البنكي' : 'الحساب الجاري'}</td>
        </tr>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>كشف حركة الاستثمار - ${selectedInvestor.nameAr}</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1e293b; background-color: #fff; }
          .header { display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #cbd5e1; padding-bottom: 20px; margin-bottom: 30px; }
          .company-title { font-size: 20px; font-weight: 900; color: #1e293b; }
          .document-title { text-align: center; font-size: 22px; font-weight: 900; margin: 20px 0; color: #1e293b; border-bottom: 1px dashed #cbd5e1; padding-bottom: 10px; }
          .info-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin-bottom: 30px; font-size: 13px; }
          .info-card { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
          .metrics-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
          .metric-card { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; text-align: center; }
          .metric-title { font-size: 10px; color: #64748b; font-weight: bold; margin-bottom: 5px; }
          .metric-value { font-size: 14px; font-weight: 900; font-family: monospace; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 12px; }
          th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: right; }
          th { background-color: #f1f5f9; font-weight: bold; color: #334155; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
          .signatures { display: grid; grid-template-cols: 1fr 1fr; gap: 50px; margin-top: 60px; text-align: center; font-size: 12px; }
          .sig-box { border-top: 1px solid #94a3b8; padding-top: 10px; width: 200px; margin: 0 auto; }
          @media print {
            body { padding: 20px; }
            .metric-card, .info-card { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="company-title">${settings.companyNameAr || 'مؤسستنا'}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">برنامج السند المحاسبي المتكامل</div>
            <div style="font-size: 11px; color: #64748b;">الرقم الضريبي: ${settings.vatNumber || '-'}</div>
          </div>
          <div style="text-align: left; font-size: 11px; color: #64748b;">
            <div>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</div>
          </div>
        </div>

        <div class="document-title">كشف حساب حركة الاستثمار ورأس المال للشريك</div>

        <div class="info-grid">
          <div class="info-card">
            <strong style="color: #059669; font-size: 14px;">معلومات المستثمر:</strong><br/>
            <div style="margin-top: 8px; line-height: 1.8;">
              الاسم الكامل: <strong>${selectedInvestor.nameAr}</strong><br/>
              الهاتف / الجوال: <span style="font-family: monospace;">${selectedInvestor.phone || '-'}</span><br/>
              نوع الجهة: <span>${selectedInvestor.type === 'customer' ? 'عميل كشريك' : 'مورد كشريك'}</span><br/>
              رصيد الاستثمار الافتتاحي: <strong>${(selectedInvestor.investmentOpeningBalance || 0).toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</strong>
            </div>
          </div>
          <div class="info-card" style="display: flex; flex-direction: column; justify-content: center; text-align: left;">
            <div style="font-size: 11px; color: #64748b; font-weight: bold;">الرصيد الكلي الحالي للشريك</div>
            <div style="font-size: 22px; font-weight: 900; color: #059669; font-family: monospace; margin-top: 5px;">
              ${currentBalance.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}
            </div>
          </div>
        </div>

        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-title">رأس المال المودع الصافي</div>
            <div class="metric-value" style="color: #1e293b;">${capitalSum.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</div>
          </div>
          <div class="metric-card">
            <div class="metric-title">إجمالي الأرباح (+)</div>
            <div class="metric-value" style="color: #10b981;">+${profitsSum.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</div>
          </div>
          <div class="metric-card">
            <div class="metric-title">إجمالي الخسائر (-)</div>
            <div class="metric-value" style="color: #ef4444;">-${lossesSum.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</div>
          </div>
          <div class="metric-card">
            <div class="metric-title">صدا الحركات الجارية</div>
            <div class="metric-value" style="color: #3b82f6;">${(transfersFromCurrentSum - transfersToCurrentSum).toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ${settings.currency}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 100px;">التاريخ</th>
              <th style="width: 130px;">نوع المعاملة</th>
              <th>البيان والملاحظات</th>
              <th style="width: 130px; text-align: left;">المبلغ</th>
              <th style="width: 130px;">الحساب الوسيط</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="text-align: center; color: #94a3b8; padding: 20px;">لا توجد حركات مسجلة للاستثمار حتى الآن.</td></tr>'}
          </tbody>
        </table>

        <div class="signatures">
          <div>
            <p style="font-weight: bold; margin-bottom: 50px;">توقيع الشريك / المستثمر</p>
            <div class="sig-box">أقر بصحة حركات الحساب والرصيد</div>
          </div>
          <div>
            <p style="font-weight: bold; margin-bottom: 50px;">الاعتماد المالي والختم</p>
            <div class="sig-box">إدارة الشؤون المالية والحسابات</div>
          </div>
        </div>

        <div class="footer">
          تم إنشاؤه وتدقيقه تلقائياً عبر برنامج السند المحاسبي الموحد &copy; ${new Date().getFullYear()}
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const lastOperation = investorTxs[0] || null;

  return (
    <div className="space-y-6" id="investments-root">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-black font-sans text-white tracking-tight flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-emerald-500" />
            <span>إدارة الاستثمارات والشركاء</span>
          </h1>
          <p className="text-slate-400 mt-1.5 text-xs font-medium">
            تتبع رؤوس أموال الشركاء، توزيع الأرباح والخسائر، والتحويل التلقائي والذكي بين الحسابات الجارية وحسابات الاستثمار.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowAddInvestorModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
          >
            <UserCheck className="w-4 h-4" />
            <span>تفعيل مستثمر جديد</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="flex items-center gap-3 bg-emerald-950/40 border border-emerald-800/80 text-emerald-400 p-4 rounded-xl text-xs font-bold animate-fade-in">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-3 bg-rose-950/40 border border-rose-800/80 text-rose-400 p-4 rounded-xl text-xs font-bold animate-fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Subtabs */}
      <div className="flex border-b border-slate-800 gap-1 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('investors')}
          className={`px-5 py-3.5 text-xs font-bold tracking-wide transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'investors'
              ? 'border-emerald-500 text-emerald-400 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>قائمة المستثمرين</span>
        </button>
        <button
          onClick={() => setActiveTab('ops')}
          className={`px-5 py-3.5 text-xs font-bold tracking-wide transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'ops'
              ? 'border-emerald-500 text-emerald-400 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>عمليات الاستثمار</span>
        </button>
        <button
          onClick={() => setActiveTab('transfer')}
          className={`px-5 py-3.5 text-xs font-bold tracking-wide transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'transfer'
              ? 'border-emerald-500 text-emerald-400 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>تحويل بين الحسابات</span>
        </button>
      </div>

      {/* SUBTAB CONTENT */}
      {activeTab === 'investors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Investors */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                <h2 className="text-sm font-black text-white">قائمة الشركاء والمستثمرين المسجلين</h2>
                <span className="text-[10px] font-mono bg-slate-800 text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                  {investorsList.length} مستثمر
                </span>
              </div>

              {investorsList.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-white text-xs font-bold">لا يوجد مستثمرون نشطون حالياً</h3>
                  <p className="text-slate-500 text-[10px] max-w-sm mx-auto leading-relaxed">
                    لم يتم تعيين أي من جهات الاتصال كمستثمر حتى الآن. اضغط على زر "تفعيل مستثمر جديد" لربط حساب عميل أو مورد قائم أو تسجيل حساب شريك جديد كلياً.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                        <th className="p-4">رقم المستثمر</th>
                        <th className="p-4">اسم المستثمر / الشريك</th>
                        <th className="p-4">الحساب الجاري</th>
                        <th className="p-4">رصيد أول المدة</th>
                        <th className="p-4">رصيد الاستثمار الحالي</th>
                        <th className="p-4">الحالة</th>
                        <th className="p-4 text-left">خيارات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {investorsList.map((inv) => {
                        const isDebit = inv.balance > 0;
                        const isCredit = inv.balance < 0;
                        const currentBalanceLabel = inv.balance === 0 
                          ? '0.00' 
                          : `${Math.abs(inv.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })} ${isDebit ? 'مدين' : 'دائن'}`;

                        const isSelected = selectedInvestorId === inv.id && selectedInvestorType === inv.type;

                        return (
                          <tr 
                            key={`${inv.type}-${inv.id}`} 
                            onClick={() => {
                              setSelectedInvestorId(inv.id);
                              setSelectedInvestorType(inv.type);
                            }}
                            className={`hover:bg-slate-800/40 transition-all cursor-pointer ${
                              isSelected ? 'bg-emerald-950/15 border-r-4 border-r-emerald-500' : ''
                            }`}
                          >
                            <td className="p-4 font-mono font-bold text-slate-400">
                              #{inv.id.substring(0, 6).toUpperCase()}
                            </td>
                            <td className="p-4">
                              <div className="font-bold text-white font-sans">{inv.nameAr}</div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {inv.type === 'customer' ? 'عميل' : 'مورد'} • {inv.phone || 'بدون هاتف'}
                              </span>
                            </td>
                            <td className={`p-4 font-semibold font-mono ${
                              isDebit ? 'text-amber-500' : isCredit ? 'text-emerald-400' : 'text-slate-400'
                            }`}>
                              {currentBalanceLabel}
                            </td>
                            <td className="p-4 font-bold font-mono text-slate-300">
                              {(inv.investmentOpeningBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}
                            </td>
                            <td className="p-4 font-black font-mono text-emerald-400">
                              {(inv.investmentBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}
                            </td>
                            <td className="p-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black ${
                                inv.investmentStatus === 'active' || !inv.investmentStatus
                                  ? 'bg-emerald-950 text-emerald-400'
                                  : inv.investmentStatus === 'suspended'
                                  ? 'bg-amber-950 text-amber-400'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                {inv.investmentStatus === 'active' || !inv.investmentStatus ? 'نشط' : inv.investmentStatus === 'suspended' ? 'موقوف' : 'غير نشط'}
                              </span>
                            </td>
                            <td className="p-4 text-left">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedInvestorId(inv.id);
                                  setSelectedInvestorType(inv.type);
                                }}
                                className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-all underline bg-transparent border-none cursor-pointer"
                              >
                                عرض البطاقة
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Investor detail Card */}
          <div className="lg:col-span-1">
            {selectedInvestor ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl animate-fade-in">
                {/* Profile header */}
                <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-950/80 border border-emerald-800 rounded-xl flex items-center justify-center text-emerald-400 font-bold">
                      {selectedInvestor.nameAr.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-black text-white text-sm font-sans">{selectedInvestor.nameAr}</h3>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        نوع الملف: {selectedInvestor.type === 'customer' ? 'عميل كشريك' : 'مورد كشريك'} • #{selectedInvestor.id.substring(0, 8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handlePrintInvestorStatement}
                    className="py-1.5 px-3 bg-emerald-950/50 hover:bg-emerald-900 border border-emerald-800/60 text-emerald-400 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                    title="طباعة كشف حساب المستثمر"
                  >
                    <Printer className="w-4 h-4" />
                    <span>طباعة الكشف</span>
                  </button>
                </div>

                {/* Account Details Box */}
                <div className="space-y-3.5">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">تفاصيل الحسابات الحالية</h4>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40">
                      <span className="text-[9px] text-slate-500 font-bold block mb-1">الحساب الجاري</span>
                      <span className={`text-[11px] font-black font-mono block truncate ${
                        selectedInvestor.balance > 0 ? 'text-amber-500' : selectedInvestor.balance < 0 ? 'text-emerald-400' : 'text-slate-400'
                      }`}>
                        {selectedInvestor.balance === 0 
                          ? '0.00' 
                          : `${Math.abs(selectedInvestor.balance).toLocaleString('en-US', { minimumFractionDigits: 1 })} ${selectedInvestor.balance > 0 ? 'مدين' : 'دائن'}`}
                      </span>
                    </div>

                    <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40">
                      <span className="text-[9px] text-slate-500 font-bold block mb-1">رصيد أول المدة</span>
                      <span className="text-[11px] font-black font-mono text-slate-300 block truncate">
                        {(selectedInvestor.investmentOpeningBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 1 })} {currencyLabel}
                      </span>
                    </div>

                    <div className="bg-emerald-950/15 p-2.5 rounded-xl border border-emerald-900/20">
                      <span className="text-[9px] text-emerald-500 font-bold block mb-1">رصيد الاستثمار</span>
                      <span className="text-[11px] font-black font-mono text-emerald-400 block truncate">
                        {(selectedInvestor.investmentBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 1 })} {currencyLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Investment Stats Breakdown */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/50 space-y-3">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">تحليل رأس المال والأرباح</h4>
                  
                  <div className="space-y-2.5 text-[11px] font-bold">
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي رأس المال المودع:</span>
                      <span className="font-mono text-white">{(capitalSum).toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الأرباح الموزعة (+):</span>
                      <span className="font-mono text-emerald-400">+{profitsSum.toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الخسائر المحملة (-):</span>
                      <span className="font-mono text-rose-400">-{lossesSum.toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 border-t border-slate-800/80 pt-2 text-xs">
                      <span className="text-white">الرصيد الكلي الحالي للشريك:</span>
                      <span className="font-mono text-emerald-400 font-black">{currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Last Operation details */}
                {lastOperation ? (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">آخر عملية استثمارية</h4>
                    <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/40 text-[10px]">
                      <div className="flex justify-between font-bold text-slate-400">
                        <span>النوع:</span>
                        <span className="text-white">
                          {lastOperation.type === 'deposit' ? 'إيداع رأس مال' :
                           lastOperation.type === 'withdraw' ? 'سحب من الاستثمار' :
                           lastOperation.type === 'profit' ? 'توزيع أرباح' :
                           lastOperation.type === 'loss' ? 'تحميل خسائر' :
                           lastOperation.type === 'transfer_to_current' ? 'تحويل للجاري' : 'تحويل من الجاري'}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-400 mt-1.5">
                        <span>التاريخ:</span>
                        <span className="font-mono text-slate-300">{lastOperation.date}</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-400 mt-1.5">
                        <span>المبلغ:</span>
                        <span className="font-mono text-emerald-400 font-black">{lastOperation.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}</span>
                      </div>
                      <p className="text-slate-500 mt-2 border-t border-slate-800/60 pt-1.5 leading-relaxed font-semibold">
                        {lastOperation.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 font-semibold italic text-center">لا توجد عمليات مسجلة لهذا المستثمر بعد.</p>
                )}

                {/* Direct Action triggers */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => {
                      setTrContactId(selectedInvestor.id);
                      setTrContactType(selectedInvestor.type);
                      setTrDirection('inv_to_curr');
                      setActiveTab('transfer');
                    }}
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
                    <span>تحويل للجاري</span>
                  </button>
                  <button
                    onClick={() => {
                      setTrContactId(selectedInvestor.id);
                      setTrContactType(selectedInvestor.type);
                      setTrDirection('curr_to_inv');
                      setActiveTab('transfer');
                    }}
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
                    <span>تحويل للاستثمار</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      if (confirm(`هل تريد إلغاء صفة مستثمر لـ ${selectedInvestor.nameAr}؟ لن يتم حذف العمليات التاريخية الخاصة به.`)) {
                        onUpdateContactInvestorStatus(selectedInvestor.id, selectedInvestor.type, false);
                        triggerAlert('success', `تم إلغاء صفة المستثمر لـ ${selectedInvestor.nameAr}`);
                        setSelectedInvestorId(null);
                      }
                    }}
                    className="w-full py-1.5 text-rose-400 hover:text-rose-300 text-[10px] font-bold transition-all bg-transparent border-none cursor-pointer underline text-center"
                  >
                    إلغاء صفة مستثمر عن هذا الحساب
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-3 shadow-sm h-full flex flex-col justify-center">
                <HelpCircle className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400 font-bold">حدد شريكاً أو مستثمراً لعرض بطاقته الاستثمارية وتفاصيل رصيده وتحليله المالي والتحويل السريع هنا.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* INVESTMENT OPERATIONS SUBTAB */}
      {activeTab === 'ops' && (
        <div className="space-y-6">
          {/* Dashboard Control Panel of Operations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setShowDepositModal(true)}
              className="bg-gradient-to-br from-emerald-950/20 to-slate-900 border border-emerald-900/30 hover:border-emerald-700/50 p-5 rounded-2xl transition-all text-right group shadow-lg cursor-pointer"
            >
              <div className="w-10 h-10 bg-emerald-950 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-800/40 mb-3 group-hover:scale-110 transition-all">
                <Plus className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-black text-white">إيداع رأس مال (شريك)</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">تسجيل تدفق نقدي كزيادة في رأس مال أحد الشركاء.</p>
            </button>

            <button
              onClick={() => setShowProfitModal(true)}
              className="bg-gradient-to-br from-indigo-950/20 to-slate-900 border border-indigo-900/30 hover:border-indigo-700/50 p-5 rounded-2xl transition-all text-right group shadow-lg cursor-pointer"
            >
              <div className="w-10 h-10 bg-indigo-950 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-800/40 mb-3 group-hover:scale-110 transition-all">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-black text-white">توزيع أرباح</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">توزيع وتخصيص قيمة أرباح تزيد من رصيد حساب الاستثمار.</p>
            </button>

            <button
              onClick={() => setShowLossModal(true)}
              className="bg-gradient-to-br from-rose-950/20 to-slate-900 border border-rose-900/30 hover:border-rose-700/50 p-5 rounded-2xl transition-all text-right group shadow-lg cursor-pointer"
            >
              <div className="w-10 h-10 bg-rose-950 text-rose-400 rounded-xl flex items-center justify-center border border-rose-800/40 mb-3 group-hover:scale-110 transition-all">
                <TrendingDown className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-black text-white">تحميل خسائر</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">تحميل خسائر على مستثمر تنقص مباشرة من رصيد استثماره.</p>
            </button>

            <button
              onClick={() => setShowWithdrawModal(true)}
              className="bg-gradient-to-br from-amber-950/20 to-slate-900 border border-amber-900/30 hover:border-amber-700/50 p-5 rounded-2xl transition-all text-right group shadow-lg cursor-pointer"
            >
              <div className="w-10 h-10 bg-amber-950 text-amber-400 rounded-xl flex items-center justify-center border border-amber-800/40 mb-3 group-hover:scale-110 transition-all">
                <ArrowDownRight className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-black text-white">سحب من الاستثمار</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">سحب نقدي من رأس المال المصرح لأحد الشركاء بالخزينة.</p>
            </button>
          </div>

          {/* Historical operations log table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-sm font-black text-white">سجل العمليات والقيود الاستثمارية التاريخية</h2>
              <span className="text-[10px] font-mono bg-slate-800 text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                {investmentTransactions.length} عملية
              </span>
            </div>

            {investmentTransactions.length === 0 ? (
              <div className="p-16 text-center space-y-3">
                <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-white text-xs font-bold">لا يوجد قيود أو عمليات مسجلة</h3>
                <p className="text-slate-500 text-[10px] max-w-sm mx-auto leading-relaxed">
                  لم يتم إجراء أي إيداعات لرأس المال، توزيعات أرباح، تحميل خسائر، سحوبات أو تحويلات بين الحسابات حتى الآن.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                      <th className="p-4">التاريخ</th>
                      <th className="p-4">المستثمر</th>
                      <th className="p-4">نوع العملية</th>
                      <th className="p-4">المبلغ</th>
                      <th className="p-4">طريقة الدفع/السبب</th>
                      <th className="p-4">البيان</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {investmentTransactions.map((tx) => {
                      // Find contact name
                      const contactName = allContacts.find(c => c.id === tx.contactId && c.type === tx.contactType)?.name || 'مستثمر غير معروف';
                      
                      let typeLabel = '';
                      let typeClass = '';
                      if (tx.type === 'deposit') {
                        typeLabel = 'إيداع رأس مال';
                        typeClass = 'text-emerald-400 bg-emerald-950/60 border border-emerald-900/40';
                      } else if (tx.type === 'profit') {
                        typeLabel = 'توزيع أرباح';
                        typeClass = 'text-indigo-400 bg-indigo-950/60 border border-indigo-900/40';
                      } else if (tx.type === 'loss') {
                        typeLabel = 'تحميل خسائر';
                        typeClass = 'text-rose-400 bg-rose-950/60 border border-rose-900/40';
                      } else if (tx.type === 'withdraw') {
                        typeLabel = 'سحب من الاستثمار';
                        typeClass = 'text-amber-400 bg-amber-950/60 border border-amber-900/40';
                      } else if (tx.type === 'transfer_to_current') {
                        typeLabel = 'تحويل للحساب الجاري';
                        typeClass = 'text-slate-300 bg-slate-800/80 border border-slate-700/40';
                      } else if (tx.type === 'transfer_from_current') {
                        typeLabel = 'تحويل لحساب الاستثمار';
                        typeClass = 'text-emerald-300 bg-slate-800/80 border border-slate-700/40';
                      }

                      return (
                        <tr key={tx.id} className="hover:bg-slate-800/30 transition-all">
                          <td className="p-4 font-mono font-bold text-slate-400">{tx.date}</td>
                          <td className="p-4 font-bold text-white font-sans">{contactName}</td>
                          <td className="p-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-black ${typeClass}`}>
                              {typeLabel}
                            </span>
                          </td>
                          <td className={`p-4 font-black font-mono text-xs ${
                            tx.type === 'deposit' || tx.type === 'profit' || tx.type === 'transfer_from_current'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}>
                            {tx.type === 'deposit' || tx.type === 'profit' || tx.type === 'transfer_from_current' ? '+' : '-'}
                            {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {currencyLabel}
                          </td>
                          <td className="p-4 font-semibold text-slate-400">
                            {tx.type === 'deposit' || tx.type === 'withdraw' ? (
                              <span className="text-[11px] bg-slate-950 px-2.5 py-1 rounded-md text-slate-300">
                                {tx.paymentMethod === 'safe' ? 'خزينة' : 'حساب بنكي'}: {
                                  tx.paymentMethod === 'safe' 
                                    ? (safes.find(s => s.id === tx.paymentSourceId)?.nameAr || 'الصندوق الرئيس')
                                    : (banks.find(b => b.id === tx.paymentSourceId)?.bankName || 'البنك')
                                }
                              </span>
                            ) : tx.reason ? (
                              <span className="text-[11px] text-amber-500">{tx.reason}</span>
                            ) : (
                              <span className="text-slate-600">-</span>
                            )}
                          </td>
                          <td className="p-4 text-slate-300 font-medium max-w-xs truncate" title={tx.description}>
                            {tx.description}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACCOUNT TRANSFER VIEW */}
      {activeTab === 'transfer' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2 pb-4 border-b border-slate-800">
            <h2 className="text-xl font-black text-white font-sans flex items-center justify-center gap-2">
              <ArrowLeftRight className="w-6 h-6 text-emerald-500" />
              <span>تحويل بين الحسابات (شاشات الشركاء)</span>
            </h2>
            <p className="text-[11px] text-slate-400 font-medium leading-relaxed max-w-md mx-auto">
              إجراء تسويات مالية ذكية وتحويل الأرصدة تلقائياً بين حساب الاستثمار الجاري لجهة الاتصال وحسابها الجاري كعميل أو مورد في ثوانٍ مع توليد قيود اليومية.
            </p>
          </div>

          <form onSubmit={handleTransferSubmit} className="space-y-5">
            {/* Direction Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">مسار التحويل المالي</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTrDirection('inv_to_curr')}
                  className={`py-3 px-4 rounded-xl text-xs font-black transition-all border flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    trDirection === 'inv_to_curr'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                      : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                  }`}
                >
                  <span className="text-[10px] text-slate-500 font-bold">من حساب</span>
                  <span className="text-white">▼ حساب الاستثمار</span>
                  <span className="text-[10px] text-slate-500 font-bold">إلى حساب</span>
                  <span>▼ الحساب الجاري</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTrDirection('curr_to_inv')}
                  className={`py-3 px-4 rounded-xl text-xs font-black transition-all border flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    trDirection === 'curr_to_inv'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                      : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                  }`}
                >
                  <span className="text-[10px] text-slate-500 font-bold">من حساب</span>
                  <span className="text-white">▼ الحساب الجاري</span>
                  <span className="text-[10px] text-slate-500 font-bold">إلى حساب</span>
                  <span>▼ حساب الاستثمار</span>
                </button>
              </div>
            </div>

            {/* Investor Selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">الشريك أو المستثمر المعني</label>
              <select
                required
                value={`${trContactType}-${trContactId}`}
                onChange={(e) => {
                  const [type, id] = e.target.value.split('-');
                  setTrContactType(type as 'customer' | 'supplier');
                  setTrContactId(id);
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold focus:outline-none focus:border-emerald-500 transition-all font-sans"
              >
                <option value="">-- اختر مستثمراً من القائمة --</option>
                {investorsList.map(inv => (
                  <option key={`${inv.type}-${inv.id}`} value={`${inv.type}-${inv.id}`} className="font-sans">
                    {inv.nameAr} ({inv.type === 'customer' ? 'عميل كشريك' : 'مورد كشريك'}) • رصيد الاستثمار: {(inv.investmentBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 1 })} • الجاري: {inv.balance.toLocaleString('en-US', { minimumFractionDigits: 1 })}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount & Date Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">المبلغ المراد تحويله</label>
                <div className="relative">
                  <input
                    required
                    type="number"
                    step="any"
                    min="0.01"
                    value={trAmount || ''}
                    onChange={(e) => setTrAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-black font-mono focus:outline-none focus:border-emerald-500 transition-all text-left"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500 text-[10px] font-bold">
                    {currencyLabel}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">تاريخ العملية</label>
                <input
                  required
                  type="date"
                  value={trDate}
                  onChange={(e) => setTrDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold font-mono focus:outline-none focus:border-emerald-500 transition-all text-right"
                />
              </div>
            </div>

            {/* Statement/Description */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">البيان (وصف التحويل)</label>
              <textarea
                value={trDesc}
                onChange={(e) => setTrDesc(e.target.value)}
                placeholder="مثال: تسوية تحويل من رصيد الأرباح بالاستثمار لسداد رصيد مشتريات الحساب الجاري"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-bold font-sans focus:outline-none focus:border-emerald-500 transition-all h-20 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg shadow-emerald-950/25 flex items-center justify-center gap-2.5"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>تنفيذ التحويل المالي وتوليد القيد</span>
            </button>
          </form>
        </div>
      )}

      {/* MODAL 1: ADD / DESIGNATE INVESTOR */}
      {showAddInvestorModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-500" />
                <span>تفعيل مستثمر أو شريك جديد</span>
              </h3>
              <button
                onClick={() => setShowAddInvestorModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer bg-transparent border-none"
              >
                ×
              </button>
            </div>

            {/* Toggle Existing or New Contact */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-xl">
              <button
                type="button"
                onClick={() => setIsNewContact(false)}
                className={`py-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                  !isNewContact ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                من جهات الاتصال القائمة
              </button>
              <button
                type="button"
                onClick={() => setIsNewContact(true)}
                className={`py-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                  isNewContact ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                تسجيل مستثمر جديد
              </button>
            </div>

            <form onSubmit={handleCreateInvestor} className="space-y-4">
              {!isNewContact ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400">اختر العميل أو المورد لتفعيله كشريك</label>
                  <select
                    required
                    value={existingContactId ? `${existingContactType}-${existingContactId}` : ''}
                    onChange={(e) => {
                      const [type, id] = e.target.value.split('-');
                      setExistingContactType(type as 'customer' | 'supplier');
                      setExistingContactId(id);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    <option value="">-- اختر جهة اتصال من النظام --</option>
                    {allContacts.filter(c => !c.isInvestor).map(c => (
                      <option key={`${c.type}-${c.id}`} value={`${c.type}-${c.id}`}>
                        {c.name} ({c.type === 'customer' ? 'عميل' : 'مورد'})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-500 italic font-semibold leading-relaxed">
                    ملاحظة: هذا الخيار يربط الملف المالي الحالي للشخص (العميل أو المورد) بنفس بطاقته بحيث يحافظ على ملف واحد ويمنع تكرار الحسابات.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block">نوع جهة الاتصال الأساسية</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewContactType('customer')}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          newContactType === 'customer'
                            ? 'bg-emerald-950/20 text-emerald-400 border-emerald-800'
                            : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        عميل ومستثمر
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewContactType('supplier')}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          newContactType === 'supplier'
                            ? 'bg-emerald-950/20 text-emerald-400 border-emerald-800'
                            : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        مورد ومستثمر
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">الاسم التجاري أو الشخصي</label>
                    <input
                      required
                      type="text"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      placeholder="اسم المستثمر الشريك ثلاثي"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">رقم الهاتف</label>
                      <input
                        type="tel"
                        value={newContactPhone}
                        onChange={(e) => setNewContactPhone(e.target.value)}
                        placeholder="05xxxxxx"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 text-left"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">البريد الإلكتروني</label>
                      <input
                        type="email"
                        value={newContactEmail}
                        onChange={(e) => setNewContactEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 text-left"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* رصيد أول المدة للاستثمار */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 block">رصيد أول المدة للاستثمار ({currencyLabel})</label>
                <input
                  type="number"
                  step="any"
                  value={investmentOpeningBalanceState || ''}
                  onChange={(e) => setInvestmentOpeningBalanceState(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
                <p className="text-[10px] text-slate-500 italic">أدخل رصيد الاستثمار الافتتاحي المستحق للشريك (إن وجد)</p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg mt-2"
              >
                تأكيد وتفعيل المستثمر
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DEPOSIT CAPITAL */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-500" />
                <span>عملية إيداع رأس مال شريك</span>
              </h3>
              <button onClick={() => setShowDepositModal(false)} className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer bg-transparent border-none">×</button>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">المستثمر المودع</label>
                <select
                  required
                  value={depContactId ? `${depContactType}-${depContactId}` : ''}
                  onChange={(e) => {
                    const [type, id] = e.target.value.split('-');
                    setDepContactType(type as 'customer' | 'supplier');
                    setDepContactId(id);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                >
                  <option value="">-- اختر مستثمراً --</option>
                  {investorsList.map(inv => (
                    <option key={`${inv.type}-${inv.id}`} value={`${inv.type}-${inv.id}`}>
                      {inv.nameAr} ({inv.type === 'customer' ? 'عميل كشريك' : 'مورد كشريك'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">قيمة الإيداع (رأس المال)</label>
                  <input
                    required
                    type="number"
                    step="any"
                    min="0.01"
                    value={depAmount || ''}
                    onChange={(e) => setDepAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-left"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">التاريخ</label>
                  <input
                    required
                    type="date"
                    value={depDate}
                    onChange={(e) => setDepDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">طريقة الدفع</label>
                  <select
                    required
                    value={depMethod}
                    onChange={(e) => {
                      setDepMethod(e.target.value as 'safe' | 'bank');
                      setDepSourceId('');
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                  >
                    <option value="safe">خزينة نقداً</option>
                    <option value="bank">حساب بنكي / تحويل</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">الحساب المالي المستلم</label>
                  <select
                    required
                    value={depSourceId}
                    onChange={(e) => setDepSourceId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                  >
                    <option value="">-- اختر حساب استقبال --</option>
                    {depMethod === 'safe'
                      ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr}</option>)
                      : banks.map(b => <option key={b.id} value={b.id}>{b.bankName}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">البيان</label>
                <input
                  type="text"
                  value={depDesc}
                  onChange={(e) => setDepDesc(e.target.value)}
                  placeholder="مثال: سداد نقدي لزيادة حصة الشريك في رأس المال"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg mt-2">
                تأكيد وإيداع رأس المال
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DISTRIBUTE PROFITS */}
      {showProfitModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                <span>عملية توزيع أرباح الاستثمار</span>
              </h3>
              <button onClick={() => setShowProfitModal(false)} className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer bg-transparent border-none">×</button>
            </div>

            <form onSubmit={handleProfitSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">المستثمر المستفيد</label>
                <select
                  required
                  value={profContactId ? `${profContactType}-${profContactId}` : ''}
                  onChange={(e) => {
                    const [type, id] = e.target.value.split('-');
                    setProfContactType(type as 'customer' | 'supplier');
                    setProfContactId(id);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                >
                  <option value="">-- اختر مستثمراً --</option>
                  {investorsList.map(inv => (
                    <option key={`${inv.type}-${inv.id}`} value={`${inv.type}-${inv.id}`}>
                      {inv.nameAr} (رصيد الاستثمار الحالي: {(inv.investmentBalance || 0).toLocaleString()} {currencyLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">قيمة الربح المستحق</label>
                  <input
                    required
                    type="number"
                    step="any"
                    min="0.01"
                    value={profAmount || ''}
                    onChange={(e) => setProfAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-left"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">التاريخ</label>
                  <input
                    required
                    type="date"
                    value={profDate}
                    onChange={(e) => setProfDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-right"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">البيان</label>
                <input
                  type="text"
                  value={profDesc}
                  onChange={(e) => setProfDesc(e.target.value)}
                  placeholder="مثال: أرباح الربع الثاني لعام 2026 - تضاف لرصيد الاستثمار"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg mt-2">
                توزيع الأرباح وزيادة رصيد الاستثمار
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: LOAD LOSSES */}
      {showLossModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-400" />
                <span>تحميل خسائر استثمارية على شريك</span>
              </h3>
              <button onClick={() => setShowLossModal(false)} className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer bg-transparent border-none">×</button>
            </div>

            <form onSubmit={handleLossSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">المستثمر المحمل بالخسارة</label>
                <select
                  required
                  value={lossContactId ? `${lossContactType}-${lossContactId}` : ''}
                  onChange={(e) => {
                    const [type, id] = e.target.value.split('-');
                    setLossContactType(type as 'customer' | 'supplier');
                    setLossContactId(id);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                >
                  <option value="">-- اختر مستثمراً --</option>
                  {investorsList.map(inv => (
                    <option key={`${inv.type}-${inv.id}`} value={`${inv.type}-${inv.id}`}>
                      {inv.nameAr} (رصيد الاستثمار الحالي: {(inv.investmentBalance || 0).toLocaleString()} {currencyLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">قيمة الخسارة المحملة</label>
                  <input
                    required
                    type="number"
                    step="any"
                    min="0.01"
                    value={lossAmount || ''}
                    onChange={(e) => setLossAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-left"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">التاريخ</label>
                  <input
                    required
                    type="date"
                    value={lossDate}
                    onChange={(e) => setLossDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-right"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">البيان</label>
                <input
                  type="text"
                  value={lossDesc}
                  onChange={(e) => setLossDesc(e.target.value)}
                  placeholder="مثال: تسوية خسائر العمليات التشغيلية لعام 2025"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-rose-700 hover:bg-rose-600 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg mt-2">
                تحميل الخسائر وتخفيض الرصيد
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: WITHDRAW CAPITAL */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <ArrowDownRight className="w-5 h-5 text-amber-500" />
                <span>عملية سحب من الاستثمار</span>
              </h3>
              <button onClick={() => setShowWithdrawModal(false)} className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer bg-transparent border-none">×</button>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">المستثمر الساحب</label>
                <select
                  required
                  value={withContactId ? `${withContactType}-${withContactId}` : ''}
                  onChange={(e) => {
                    const [type, id] = e.target.value.split('-');
                    setWithContactType(type as 'customer' | 'supplier');
                    setWithContactId(id);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                >
                  <option value="">-- اختر مستثمراً --</option>
                  {investorsList.map(inv => (
                    <option key={`${inv.type}-${inv.id}`} value={`${inv.type}-${inv.id}`}>
                      {inv.nameAr} (رصيد الاستثمار الحالي: {(inv.investmentBalance || 0).toLocaleString()} {currencyLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">قيمة السحب المطلوب</label>
                  <input
                    required
                    type="number"
                    step="any"
                    min="0.01"
                    value={withAmount || ''}
                    onChange={(e) => setWithAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-left"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">التاريخ</label>
                  <input
                    required
                    type="date"
                    value={withDate}
                    onChange={(e) => setWithDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">طريقة سداد السحب</label>
                  <select
                    required
                    value={withMethod}
                    onChange={(e) => {
                      setWithMethod(e.target.value as 'safe' | 'bank');
                      setWithSourceId('');
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                  >
                    <option value="safe">خزينة نقداً</option>
                    <option value="bank">حساب بنكي / تحويل</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">مصدر الصرف المالي</label>
                  <select
                    required
                    value={withSourceId}
                    onChange={(e) => setWithSourceId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-sans"
                  >
                    <option value="">-- اختر مصدر صرف --</option>
                    {withMethod === 'safe'
                      ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr}</option>)
                      : banks.map(b => <option key={b.id} value={b.id}>{b.bankName}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">السبب (مبرر السحب)</label>
                <input
                  required
                  type="text"
                  value={withReason}
                  onChange={(e) => setWithReason(e.target.value)}
                  placeholder="مثال: تخفيض جزئي طوعي من رأس مال الاستثمار للشركة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">البيان الإضافي</label>
                <input
                  type="text"
                  value={withDesc}
                  onChange={(e) => setWithDesc(e.target.value)}
                  placeholder="وصف تفصيلي للعملية"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-sans"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg mt-2">
                تأكيد وصرف سحوبات الشريك
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
