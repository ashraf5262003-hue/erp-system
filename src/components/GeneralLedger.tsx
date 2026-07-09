import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  CheckCircle, 
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  Scale,
  DollarSign,
  Printer,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { JournalEntry, Account, CostCenter, Settings as SettingsType } from '../types';

interface GeneralLedgerProps {
  entries: JournalEntry[];
  accounts: Account[];
  costCenters: CostCenter[];
  settings: SettingsType;
  onAddEntry: (entry: JournalEntry) => void;
  onApproveEntry: (entryId: string) => void;
  onNavigate?: (tab: string, contactId?: string, contactType?: 'customer' | 'supplier') => void;
}

export default function GeneralLedger({
  entries,
  accounts,
  costCenters,
  settings,
  onAddEntry,
  onApproveEntry,
  onNavigate
}: GeneralLedgerProps) {
  const [activeSubTab, setActiveSubTab] = useState<'entries' | 'trial' | 'income' | 'balance_sheet'>('entries');
  const currencyLabel = settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency;

  // New Journal Entry state
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [entryDesc, setEntryDesc] = useState('');
  
  // Journal Entry lines
  const [lines, setLines] = useState<{ accountId: string; debit: number; credit: number; costCenterId?: string }[]>([
    { accountId: '', debit: 0, credit: 0 },
    { accountId: '', debit: 0, credit: 0 }
  ]);

  const handleAddLine = () => {
    setLines([...lines, { accountId: '', debit: 0, credit: 0 }]);
  };

  const handleRemoveLine = (idx: number) => {
    if (lines.length <= 2) return;
    setLines(lines.filter((_, i) => i !== idx));
  };

  const handleLineChange = (idx: number, field: string, value: any) => {
    const updated = lines.map((line, i) => {
      if (i === idx) {
        return { ...line, [field]: value };
      }
      return line;
    });
    setLines(updated);
  };

  const totalDebits = lines.reduce((sum, l) => sum + (l.debit || 0), 0);
  const totalCredits = lines.reduce((sum, l) => sum + (l.credit || 0), 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced || totalDebits <= 0) return;

    // Filter out invalid lines
    const validLines = lines.filter(l => l.accountId && (l.debit > 0 || l.credit > 0));
    if (validLines.length < 2) return;

    const newEntry: JournalEntry = {
      id: `jv-custom-${Date.now()}`,
      entryNo: `JV-2026-${Math.floor(100 + Math.random() * 900)}`,
      date: entryDate,
      description: entryDesc,
      type: 'manual',
      isApproved: true, // Auto approved for simplification
      items: validLines
    };

    onAddEntry(newEntry);
    setShowEntryModal(false);
    // Reset
    setEntryDesc('');
    setLines([
      { accountId: '', debit: 0, credit: 0 },
      { accountId: '', debit: 0, credit: 0 }
    ]);
  };

  // Calculations for Financial Statements
  // Revenues
  const revenueAccounts = accounts.filter(a => a.type === 'revenue');
  const totalRevenues = revenueAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Expenses
  const expenseAccounts = accounts.filter(a => a.type === 'expense');
  const totalExpenses = expenseAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Net Profit
  const netProfit = totalRevenues - totalExpenses;

  // Assets
  const assetAccounts = accounts.filter(a => a.type === 'asset' && !a.parentId);
  const totalAssets = assetAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Liabilities
  const liabilityAccounts = accounts.filter(a => a.type === 'liability' && !a.parentId);
  const totalLiabilities = liabilityAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Equity
  const equityAccounts = accounts.filter(a => a.type === 'equity' && !a.parentId);
  const totalEquity = equityAccounts.reduce((sum, a) => sum + a.balance, 0) + netProfit; // Add current profit to equity

  return (
    <div className="space-y-6">
      
      {/* Sub Tabs Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">بوابة الإدارة المالية العامة (General Ledger)</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">ضبط القيود المزدوجة، ميزان المراجعة، الأرستاذ المساعد، مراجعة قائمة الأرباح والخسائر والميزانية العمومية</p>
          </div>
        </div>

        {/* Sub Tabs Selection Buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button 
            onClick={() => setActiveSubTab('entries')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'entries' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            القيود اليومية (JV)
          </button>
          <button 
            onClick={() => setActiveSubTab('trial')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'trial' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            ميزان المراجعة (Trial Balance)
          </button>
          <button 
            onClick={() => setActiveSubTab('income')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'income' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            قائمة الدخل (P&L)
          </button>
          <button 
            onClick={() => setActiveSubTab('balance_sheet')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'balance_sheet' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            الميزانية العمومية (Balance Sheet)
          </button>
        </div>
      </div>

      {/* CORE VIEWPORT */}
      {activeSubTab === 'entries' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#c5a880] rounded-full"></span>
              <span>سجل القيود اليومية والدفاتر المعتمدة</span>
            </h2>
            <button 
              onClick={() => setShowEntryModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تسجيل قيد يومية يدوي (JV)</span>
            </button>
          </div>

          <div className="space-y-4">
            {entries.map(entry => {
              const debitSum = entry.items.reduce((sum, i) => sum + i.debit, 0);
              const creditSum = entry.items.reduce((sum, i) => sum + i.credit, 0);
              return (
                <div key={entry.id} className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800/80 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800/40 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[#c5a880] font-black">{entry.entryNo}</span>
                      <span className="text-slate-500 font-mono text-3xs">{entry.date}</span>
                      <span className={`px-1.5 py-0.5 rounded text-4xs font-bold ${entry.type === 'auto' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {entry.type === 'auto' ? 'تلقائي من الفوترة' : 'يدوي عام'}
                      </span>
                    </div>
                    <span className="text-white font-bold">{entry.description}</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse text-3xs">
                      <thead>
                        <tr className="border-b border-slate-800/60 text-slate-500 font-bold">
                          <th className="pb-1">الحساب المالي</th>
                          <th className="pb-1 text-center">مدين (Debit)</th>
                          <th className="pb-1 text-center">دائن (Credit)</th>
                          <th className="pb-1 text-left">مركز التكلفة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.items.map((item, index) => {
                          const acc = accounts.find(a => a.id === item.accountId);
                          const cc = costCenters.find(c => c.id === item.costCenterId);
                          return (
                            <tr key={index} className="text-slate-300">
                              <td className="py-1">{acc ? `${acc.code} - ${acc.nameAr}` : 'حساب مجهول'}</td>
                              <td className="py-1 text-center font-mono text-[#34d399] font-bold">
                                {item.debit > 0 ? item.debit.toLocaleString() : '-'}
                              </td>
                              <td className="py-1 text-center font-mono text-rose-400 font-bold">
                                {item.credit > 0 ? item.credit.toLocaleString() : '-'}
                              </td>
                              <td className="py-1 text-left font-sans text-slate-500">{cc ? cc.nameAr : '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeSubTab === 'trial' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <span>ميزان المراجعة بالأرصدة الجارية</span>
            </h2>
            <button className="p-1.5 bg-slate-800 text-slate-400 rounded-lg hover:text-white cursor-pointer print:hidden">
              <Printer className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-3xs text-slate-400 font-bold">
                  <th className="py-3 px-3">رقم الحساب</th>
                  <th className="py-3 px-3">اسم الحساب المالي</th>
                  <th className="py-3 px-3">النوع</th>
                  <th className="py-3 px-3 text-center">أرصدة مدينة (Debit Bal)</th>
                  <th className="py-3 px-3 text-center">أرصدة دائنة (Credit Bal)</th>
                </tr>
              </thead>
              <tbody>
                {accounts.filter(a => a.balance !== 0).map(acc => {
                  const isDebitNature = acc.type === 'asset' || acc.type === 'expense';
                  return (
                    <tr key={acc.id} className="border-b border-slate-800/40 text-xs text-slate-300">
                      <td className="py-2.5 px-3 font-mono text-[#c5a880]">{acc.code}</td>
                      <td className="py-2.5 px-3 font-bold flex items-center justify-between gap-2 flex-wrap">
                        <span>{acc.nameAr}</span>
                        {onNavigate && (
                          acc.linkType === 'customer' ? (
                            <button 
                              onClick={() => onNavigate('contacts', undefined, 'customer')}
                              className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 text-[10px] font-bold font-sans flex items-center gap-1 cursor-pointer transition-all border border-indigo-500/10 shrink-0"
                              title="انتقال إلى كشف حسابات العملاء"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span>كشف العملاء</span>
                            </button>
                          ) : acc.linkType === 'supplier' ? (
                            <button 
                              onClick={() => onNavigate('contacts', undefined, 'supplier')}
                              className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-[10px] font-bold font-sans flex items-center gap-1 cursor-pointer transition-all border border-emerald-500/10 shrink-0"
                              title="انتقال إلى كشف حسابات الموردين"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span>كشف الموردين</span>
                            </button>
                          ) : acc.linkType === 'safe' ? (
                            <button 
                              onClick={() => onNavigate('treasury')}
                              className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-[10px] font-bold font-sans flex items-center gap-1 cursor-pointer transition-all border border-amber-500/10 shrink-0"
                              title="انتقال إلى حركة الخزينة"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span>دفتر الخزينة</span>
                            </button>
                          ) : acc.linkType === 'bank' ? (
                            <button 
                              onClick={() => onNavigate('treasury')}
                              className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-[10px] font-bold font-sans flex items-center gap-1 cursor-pointer transition-all border border-blue-500/10 shrink-0"
                              title="انتقال إلى حركة الحساب البنكي"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span>دفتر البنك</span>
                            </button>
                          ) : null
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-4xs font-sans text-slate-500">{acc.type === 'asset' ? 'أصول' : acc.type === 'liability' ? 'خصوم' : acc.type === 'expense' ? 'مصروف' : acc.type === 'revenue' ? 'إيراد' : 'حقوق ملكية'}</td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        {isDebitNature ? acc.balance.toLocaleString() : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        {!isDebitNature ? acc.balance.toLocaleString() : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'income' && (
        <div className="bg-[#111422] p-8 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-1.5 pb-4 border-b border-slate-800">
            <h2 className="text-sm font-black text-white font-sans">{settings.companyNameAr}</h2>
            <p className="text-xs font-bold text-[#c5a880]">قائمة الدخل والأرباح والخسائر (Income Statement)</p>
            <p className="text-4xs text-slate-500 font-mono">للفترة المالية المنتهية في {new Date().toLocaleDateString('ar-EG')}</p>
          </div>

          <div className="space-y-4 text-xs font-bold">
            {/* Revenues Section */}
            <div className="space-y-2">
              <h3 className="text-[#c5a880] pb-1 border-b border-slate-800 text-3xs">1. الإيرادات والخدمات (Revenues)</h3>
              {revenueAccounts.map(acc => (
                <div key={acc.id} className="flex justify-between text-slate-300">
                  <span>{acc.nameAr}</span>
                  <span className="font-mono">{acc.balance.toLocaleString()} {currencyLabel}</span>
                </div>
              ))}
              <div className="flex justify-between text-white border-t border-slate-800 pt-1.5">
                <span>إجمالي الإيرادات</span>
                <span className="font-mono text-emerald-400">{totalRevenues.toLocaleString()} {currencyLabel}</span>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="space-y-2 pt-4">
              <h3 className="text-[#c5a880] pb-1 border-b border-slate-800 text-3xs">2. المصروفات التشغيلية والعمومية (Operating Expenses)</h3>
              {expenseAccounts.map(acc => (
                <div key={acc.id} className="flex justify-between text-slate-300">
                  <span>{acc.nameAr}</span>
                  <span className="font-mono">{acc.balance.toLocaleString()} {currencyLabel}</span>
                </div>
              ))}
              <div className="flex justify-between text-white border-t border-slate-800 pt-1.5">
                <span>إجمالي المصروفات التشغيلية</span>
                <span className="font-mono text-rose-400">({totalExpenses.toLocaleString()}) {currencyLabel}</span>
              </div>
            </div>

            {/* Net Profit block */}
            <div className="bg-[#0b0d16] p-4 rounded-xl border border-[rgba(197,168,128,0.15)] flex justify-between items-center text-sm font-black pt-4 mt-6">
              <span className="text-white">صافي الأرباح التشغيلية اليوم (Net Profit)</span>
              <span className={`font-mono ${netProfit >= 0 ? 'text-[#34d399]' : 'text-rose-500'}`}>
                {netProfit.toLocaleString()} {currencyLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'balance_sheet' && (
        <div className="bg-[#111422] p-8 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1.5 pb-4 border-b border-slate-800">
            <h2 className="text-sm font-black text-white font-sans">{settings.companyNameAr}</h2>
            <p className="text-xs font-bold text-[#c5a880]">الميزانية العمومية والمركز المالي (Balance Sheet)</p>
            <p className="text-4xs text-slate-500 font-mono">كما في تاريخ {new Date().toLocaleDateString('ar-EG')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-bold">
            
            {/* RIGHT COLUMN: ASSETS */}
            <div className="space-y-4">
              <h3 className="text-emerald-400 border-b border-slate-800 pb-1.5 text-3xs">الأصول وموارد الشركة (Assets)</h3>
              {assetAccounts.map(acc => (
                <div key={acc.id} className="flex justify-between text-slate-300">
                  <span>{acc.nameAr}</span>
                  <span className="font-mono">{acc.balance.toLocaleString()} {currencyLabel}</span>
                </div>
              ))}
              <div className="flex justify-between text-white border-t border-slate-800 pt-2 font-black">
                <span>إجمالي قيمة الأصول</span>
                <span className="font-mono text-emerald-400">{totalAssets.toLocaleString()} {currencyLabel}</span>
              </div>
            </div>

            {/* LEFT COLUMN: LIABILITIES & EQUITY */}
            <div className="space-y-4">
              <div className="space-y-3">
                <h3 className="text-rose-400 border-b border-slate-800 pb-1.5 text-3xs">الالتزامات والخصوم (Liabilities)</h3>
                {liabilityAccounts.map(acc => (
                  <div key={acc.id} className="flex justify-between text-slate-300">
                    <span>{acc.nameAr}</span>
                    <span className="font-mono">{acc.balance.toLocaleString()} {currencyLabel}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-amber-500 border-b border-slate-800 pb-1.5 text-3xs">حقوق الملكية ورأس المال (Equity)</h3>
                {equityAccounts.map(acc => (
                  <div key={acc.id} className="flex justify-between text-slate-300">
                    <span>{acc.nameAr}</span>
                    <span className="font-mono">{acc.balance.toLocaleString()} {currencyLabel}</span>
                  </div>
                ))}
                {/* Net income from income statement */}
                <div className="flex justify-between text-[#34d399] font-semibold text-3xs">
                  <span>أرباح العام الجاري المرحّلة</span>
                  <span className="font-mono">{netProfit.toLocaleString()} {currencyLabel}</span>
                </div>
              </div>

              <div className="flex justify-between text-white border-t border-slate-800 pt-2 font-black">
                <span>إجمالي الخصوم وحقوق الملكية</span>
                <span className="font-mono text-rose-400">{(totalLiabilities + totalEquity).toLocaleString()} {currencyLabel}</span>
              </div>
            </div>

          </div>

          {/* Balance sheet integrity validation guard */}
          {Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.1 ? (
            <div className="bg-emerald-500/5 border border-emerald-500/15 p-3.5 rounded-xl flex items-center justify-between text-3xs font-semibold text-[#34d399] print:hidden">
              <span className="flex items-center gap-2">
                <Scale className="w-4 h-4" />
                <span>معادلة الميزانية متوازنة ومتطابقة تماماً (الأصول = الخصوم + حقوق الملكية).</span>
              </span>
              <span>مؤمنة بالكامل</span>
            </div>
          ) : (
            <div className="bg-rose-500/5 border border-rose-500/15 p-3.5 rounded-xl flex items-center justify-between text-3xs font-semibold text-rose-400 print:hidden">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>عذرًا! الميزانية غير متطابقة، يوجد فارق قدره {(totalAssets - (totalLiabilities + totalEquity)).toFixed(2)} {currencyLabel}. يرجى مراجعة قيود التسوية.</span>
              </span>
            </div>
          )}

        </div>
      )}

      {/* MANUAL JOURNAL ENTRY MODAL */}
      {showEntryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <ClipboardList className="w-4 h-4 text-[#c5a880]" />
              <span>إنشاء قيد يومية مزدوج يدوي متزن</span>
            </h3>

            <form onSubmit={handleCreateEntry} className="space-y-4 text-right">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-4xs font-bold text-slate-400">وصف وبيان القيد *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: إثبات مصاريف تسويقية مدفوعة نقداً..."
                    value={entryDesc}
                    onChange={(e) => setEntryDesc(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">تاريخ القيد *</label>
                  <input 
                    type="date" 
                    required 
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              {/* LINES OF THE ENTRY */}
              <div className="space-y-3 pt-2">
                <h4 className="text-4xs font-bold text-[#c5a880]">بنود القيد التفصيلية:</h4>
                {lines.map((line, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-[#0b0d16] p-2 rounded-xl border border-slate-800/60">
                    <div className="sm:col-span-1.5">
                      <select 
                        value={line.accountId}
                        onChange={(e) => handleLineChange(idx, 'accountId', e.target.value)}
                        required
                        className="w-full text-3xs text-white bg-[#111422] border border-slate-800 rounded-lg px-2 py-1.5 focus:outline-none"
                      >
                        <option value="">-- اختر الحساب المالي --</option>
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>{acc.code} - {acc.nameAr}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <input 
                        type="number" 
                        step="any"
                        placeholder="مدين (Debit)"
                        value={line.debit || ''}
                        onChange={(e) => handleLineChange(idx, 'debit', parseFloat(e.target.value) || 0)}
                        className="w-full text-3xs text-white bg-[#111422] border border-slate-800 rounded-lg px-2 py-1.5 font-mono text-center"
                      />
                    </div>

                    <div>
                      <input 
                        type="number" 
                        step="any"
                        placeholder="دائن (Credit)"
                        value={line.credit || ''}
                        onChange={(e) => handleLineChange(idx, 'credit', parseFloat(e.target.value) || 0)}
                        className="w-full text-3xs text-white bg-[#111422] border border-slate-800 rounded-lg px-2 py-1.5 font-mono text-center"
                      />
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <select 
                        value={line.costCenterId || ''}
                        onChange={(e) => handleLineChange(idx, 'costCenterId', e.target.value || undefined)}
                        className="flex-1 text-4xs text-white bg-[#111422] border border-slate-800 rounded-lg px-1.5 py-1.5 focus:outline-none"
                      >
                        <option value="">-- مركز التكلفة --</option>
                        {costCenters.map(cc => (
                          <option key={cc.id} value={cc.id}>{cc.nameAr}</option>
                        ))}
                      </select>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveLine(idx)}
                        className="text-rose-400 hover:text-rose-300 font-bold px-1.5 cursor-pointer"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                type="button" 
                onClick={handleAddLine}
                className="text-3xs text-sky-400 hover:text-sky-300 font-bold font-sans cursor-pointer block mr-auto"
              >
                + إضافة سطر مالي جديد للثنائية
              </button>

              {/* INTEGRITY AND METRIC FOOTER */}
              <div className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                <div className="flex gap-4 font-mono">
                  <span>إجمالي المدين: <strong className="text-emerald-400">{totalDebits.toLocaleString()}</strong></span>
                  <span>إجمالي الدائن: <strong className="text-rose-400">{totalCredits.toLocaleString()}</strong></span>
                </div>
                {isBalanced ? (
                  <span className="text-[#34d399] font-bold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> القيد متزن ومكتمل
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 animate-pulse" /> غير متزن (الفارق: {Math.abs(totalDebits - totalCredits).toFixed(2)})
                  </span>
                )}
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  disabled={!isBalanced || totalDebits <= 0}
                  className={`flex-1 text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center transition-all ${isBalanced && totalDebits > 0 ? 'bg-gradient-to-r from-[#c5a880] to-[#a4865d] text-[#08090e]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                >
                  ترحيل القيد وتأثيره بالحسابات
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowEntryModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
