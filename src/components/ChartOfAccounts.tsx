import React, { useState } from 'react';
import { 
  FolderTree, 
  Plus, 
  Search, 
  Tag, 
  DollarSign, 
  AlertCircle, 
  Folder, 
  FileText, 
  ChevronDown, 
  ChevronRight,
  TrendingUp,
  Percent,
  CheckCircle2
} from 'lucide-react';
import { Account, CostCenter, Settings as SettingsType } from '../types';

interface ChartOfAccountsProps {
  accounts: Account[];
  costCenters: CostCenter[];
  settings: SettingsType;
  onAddAccount: (newAcc: Account) => void;
  onAddCostCenter: (newCc: CostCenter) => void;
  initialSearchTerm?: string;
  initialSubTab?: 'tree' | 'centers';
}

export default function ChartOfAccounts({
  accounts,
  costCenters,
  settings,
  onAddAccount,
  onAddCostCenter,
  initialSearchTerm = '',
  initialSubTab = 'tree'
}: ChartOfAccountsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'tree' | 'centers'>('tree');

  React.useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSearchTerm, initialSubTab]);
  
  // Account Form State
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [accCode, setAccCode] = useState('');
  const [accNameAr, setAccNameAr] = useState('');
  const [accNameEn, setAccNameEn] = useState('');
  const [accType, setAccType] = useState<'asset' | 'liability' | 'equity' | 'revenue' | 'expense'>('asset');
  const [accParentId, setAccParentId] = useState('');
  const [accBalance, setAccBalance] = useState(0);
  const [accLinkType, setAccLinkType] = useState<'none' | 'customer' | 'supplier' | 'safe' | 'bank'>('none');

  // Cost Center Form State
  const [showAddCcModal, setShowAddCcModal] = useState(false);
  const [ccCode, setCcCode] = useState('');
  const [ccNameAr, setCcNameAr] = useState('');
  const [ccNameEn, setCcNameEn] = useState('');
  const [ccBalance, setCcBalance] = useState(0);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'acc-1000': true,
    'acc-2000': true,
    'acc-3000': true,
    'acc-4000': true,
    'acc-5000': true
  });

  const toggleNode = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const newAcc: Account = {
      id: `acc-custom-${Date.now()}`,
      code: accCode,
      nameAr: accNameAr,
      nameEn: accNameEn,
      type: accType,
      parentId: accParentId || undefined,
      balance: accBalance,
      linkType: accLinkType
    };
    onAddAccount(newAcc);
    setShowAddAccountModal(false);
    // Reset
    setAccCode('');
    setAccNameAr('');
    setAccNameEn('');
    setAccParentId('');
    setAccBalance(0);
    setAccLinkType('none');
  };

  const handleCreateCostCenter = (e: React.FormEvent) => {
    e.preventDefault();
    const newCc: CostCenter = {
      id: `cc-custom-${Date.now()}`,
      code: ccCode,
      nameAr: ccNameAr,
      nameEn: ccNameEn,
      balance: ccBalance
    };
    onAddCostCenter(newCc);
    setShowAddCcModal(false);
    // Reset
    setCcCode('');
    setCcNameAr('');
    setCcNameEn('');
    setCcBalance(0);
  };

  // Build recursive representation
  const renderAccountNode = (account: Account, depth = 0) => {
    const children = accounts.filter(a => a.parentId === account.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedNodes[account.id];
    
    // Filter matching search
    const matchesSearch = 
      account.nameAr.includes(searchTerm) || 
      account.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) || 
      account.code.includes(searchTerm);

    // If search is active and this node or none of its children match, we hide it. (Simple filter)
    if (searchTerm && !matchesSearch && !children.some(c => c.nameAr.includes(searchTerm) || c.code.includes(searchTerm))) {
      return null;
    }

    const typeColors: Record<string, string> = {
      asset: 'border-r-emerald-500 text-emerald-500 bg-emerald-500/5',
      liability: 'border-r-rose-500 text-rose-500 bg-rose-500/5',
      equity: 'border-r-amber-500 text-amber-500 bg-amber-500/5',
      revenue: 'border-r-sky-500 text-sky-500 bg-sky-500/5',
      expense: 'border-r-teal-500 text-teal-500 bg-teal-500/5',
    };

    const typeLabels: Record<string, string> = {
      asset: 'أصل',
      liability: 'خصم',
      equity: 'حقوق ملكية',
      revenue: 'إيراد',
      expense: 'مصروف',
    };

    return (
      <div key={account.id} className="w-full">
        <div 
          style={{ paddingRight: `${Math.max(12, depth * 20)}px` }}
          className={`flex items-center justify-between py-2.5 px-3 border-r-2 border-slate-700/30 hover:bg-slate-800/40 rounded-lg transition-all mb-1 ${typeColors[account.type]} group`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {hasChildren ? (
              <button 
                onClick={() => toggleNode(account.id)}
                className="p-0.5 hover:bg-slate-700 text-slate-400 rounded cursor-pointer"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <span className="w-5" />
            )}
            
            {hasChildren ? (
              <Folder className="w-4 h-4 text-[#c5a880] shrink-0" />
            ) : (
              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
            )}

            <span className="font-mono text-2xs font-bold bg-[#0b0d16] text-[#c5a880] px-1.5 py-0.5 rounded border border-[rgba(197,168,128,0.1)]">
              {account.code}
            </span>
            <span className="text-xs font-bold text-white truncate max-w-[200px] sm:max-w-xs">{account.nameAr}</span>
            <span className="text-4xs text-slate-500 font-mono hidden md:inline truncate">{account.nameEn}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-4xs font-bold px-1.5 py-0.5 rounded-md bg-[#0b0d16] border border-slate-800">
              {typeLabels[account.type]}
            </span>
            {account.linkType !== 'none' && (
              <span className="text-4xs font-bold bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20">
                مرتبط بـ {account.linkType === 'bank' ? 'بنك' : account.linkType === 'safe' ? 'خزينة' : account.linkType === 'customer' ? 'عميل' : 'مورد'}
              </span>
            )}
            <span className="font-mono text-xs font-black text-white">
              {account.balance.toLocaleString()} <span className="text-4xs text-slate-400 font-sans">{settings.currency}</span>
            </span>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {children.map(child => renderAccountNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootAccounts = accounts.filter(a => !a.parentId);

  return (
    <div className="space-y-6">
      
      {/* Sub Tabs Selection Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">دليل الحسابات ومراكز التكلفة (Chart of Accounts)</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">تنظيم وإدارة شجرة الحسابات المالية اللانهائية ومراكز التكلفة لتقييم أداء الفروع والمشاريع</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveSubTab('tree')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'tree' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            شجرة الحسابات (Tree)
          </button>
          <button 
            onClick={() => setActiveSubTab('centers')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'centers' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            مراكز التكلفة (Cost Centers)
          </button>
        </div>
      </div>

      {/* SEARCH AND QUICK METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Search */}
        <div className="lg:col-span-2 bg-[#111422] p-4 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input 
            type="text" 
            placeholder="ابحث بكود الحساب، الاسم بالعربي، أو بالإنجليزية..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-none text-xs text-slate-300 focus:outline-none placeholder-slate-600 font-sans"
          />
        </div>

        {/* Total Assets Metric */}
        <div className="bg-[#111422] p-4 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-slate-500 block">إجمالي أصول النظام</span>
            <span className="text-sm font-black text-emerald-500 font-mono">
              {accounts.filter(a => a.type === 'asset' && !a.parentId).reduce((sum, a) => sum + a.balance, 0).toLocaleString()} <span className="text-4xs font-sans text-slate-400">{settings.currency}</span>
            </span>
          </div>
          <TrendingUp className="w-5 h-5 text-emerald-500 opacity-60" />
        </div>

        {/* Total Liabilities Metric */}
        <div className="bg-[#111422] p-4 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-slate-500 block">إجمالي الالتزامات والخصوم</span>
            <span className="text-sm font-black text-rose-500 font-mono">
              {accounts.filter(a => a.type === 'liability' && !a.parentId).reduce((sum, a) => sum + a.balance, 0).toLocaleString()} <span className="text-4xs font-sans text-slate-400">{settings.currency}</span>
            </span>
          </div>
          <Percent className="w-5 h-5 text-rose-500 opacity-60" />
        </div>

      </div>

      {/* CORE VIEWPORT */}
      {activeSubTab === 'tree' ? (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4 shadow-xl">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#c5a880] rounded-full"></span>
              <h2 className="text-xs font-bold text-white font-sans">هيكل الحسابات التفاعلي والترابط اللانهائي</h2>
            </div>
            <button 
              onClick={() => setShowAddAccountModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة حساب مالي جديد</span>
            </button>
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {rootAccounts.length > 0 ? (
              rootAccounts.map(rootAcc => renderAccountNode(rootAcc))
            ) : (
              <div className="text-center py-10 space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 font-sans">لم يتم العثور على أي حسابات في الشجرة تطابق البحث!</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Cost Centers View */
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4 shadow-xl">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <h2 className="text-xs font-bold text-white font-sans">مراكز التكلفة المعتمدة للفروع والأقسام</h2>
            </div>
            <button 
              onClick={() => setShowAddCcModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إنشاء مركز تكلفة جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {costCenters.map(cc => (
              <div key={cc.id} className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800/80 flex flex-col justify-between h-32 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
                <div className="space-y-1 pr-2">
                  <span className="text-4xs font-mono font-bold text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{cc.code}</span>
                  <h3 className="text-xs font-bold text-white pt-1">{cc.nameAr}</h3>
                  <p className="text-4xs text-slate-500 font-mono">{cc.nameEn}</p>
                </div>
                <div className="flex justify-between items-end pr-2 pt-2 border-t border-slate-800/40">
                  <span className="text-4xs font-semibold text-slate-500">رصيد العمليات المرتبطة:</span>
                  <span className="font-mono text-xs font-black text-emerald-400">
                    {cc.balance.toLocaleString()} <span className="text-4xs text-slate-500 font-sans">{settings.currency}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACCOUNT MODAL */}
      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <FolderTree className="w-4 h-4 text-[#c5a880]" />
              <span>إضافة حساب مالي جديد إلى الدليل</span>
            </h3>

            <form onSubmit={handleCreateAccount} className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">رقم/كود الحساب (Code) *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: 1131"
                    value={accCode}
                    onChange={(e) => setAccCode(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">طبيعة الحساب (Type) *</label>
                  <select 
                    value={accType}
                    onChange={(e) => setAccType(e.target.value as any)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="asset">أصول (Assets)</option>
                    <option value="liability">خصوم (Liabilities)</option>
                    <option value="equity">حقوق ملكية (Equity)</option>
                    <option value="revenue">إيرادات (Revenues)</option>
                    <option value="expense">مصروفات (Expenses)</option>
                  </select>
                </div>
              </div>

              {accType === 'asset' && (
                <div className="bg-[#0b0d16] p-3 rounded-xl border border-slate-800/80 space-y-2 text-right">
                  <span className="text-[10px] font-black text-[#c5a880] block mb-1">
                    ✨ قوالب سريعة لتسجيل الأصول المبدئية للشركة (سيارات، مباني، إلخ):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccCode('1220');
                        setAccNameAr('سيارات نقل وحركة الشركة');
                        setAccNameEn('Company Vehicles');
                        setAccParentId('acc-1200'); // الأصول غير المتداولة
                        setAccLinkType('none');
                      }}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>🚗 سيارات الشركة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccCode('1230');
                        setAccNameAr('المباني والمقارات والمستودعات');
                        setAccNameEn('Buildings & Warehouses');
                        setAccParentId('acc-1200');
                        setAccLinkType('none');
                      }}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>🏢 المباني والمقارات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccCode('1240');
                        setAccNameAr('أراضي ومواقع فضاء');
                        setAccNameEn('Lands & Plots');
                        setAccParentId('acc-1200');
                        setAccLinkType('none');
                      }}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>🗺️ أراضي ومساحات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccCode('1250');
                        setAccNameAr('أجهزة كمبيوتر وآلات ومعدات مكتبية');
                        setAccNameEn('Computers & Equipment');
                        setAccParentId('acc-1200');
                        setAccLinkType('none');
                      }}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>💻 أجهزة وآلات مكتبية</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالعربية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: ذمم العملاء الفرعية"
                    value={accNameAr}
                    onChange={(e) => setAccNameAr(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Sub-Accounts Receivable"
                    value={accNameEn}
                    onChange={(e) => setAccNameEn(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الحساب الأب (Parent Account)</label>
                  <select 
                    value={accParentId}
                    onChange={(e) => setAccParentId(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="">-- حساب رئيسي مستقل --</option>
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.code} - {acc.nameAr}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الرصيد الافتتاحي (Opening Balance)</label>
                  <input 
                    type="number" 
                    step="any"
                    placeholder="0.00"
                    value={accBalance || ''}
                    onChange={(e) => setAccBalance(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الربط التلقائي في النظام (System Link)</label>
                <select 
                  value={accLinkType}
                  onChange={(e) => setAccLinkType(e.target.value as any)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                >
                  <option value="none">لا يوجد ربط (حساب مالي اعتيادي)</option>
                  <option value="safe">مرتبط بـ الخزائن والنقود (Safe)</option>
                  <option value="bank">مرتبط بـ الحسابات البنكية (Bank)</option>
                  <option value="customer">مرتبط بـ العملاء والذمم المدنية (Customer Link)</option>
                  <option value="supplier">مرتبط بـ الموردين والذمم الدائنة (Supplier Link)</option>
                </select>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ الحساب وتأكيده
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddAccountModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COST CENTER MODAL */}
      {showAddCcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Tag className="w-4 h-4 text-emerald-500" />
              <span>إنشاء مركز تكلفة جديد</span>
            </h3>

            <form onSubmit={handleCreateCostCenter} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">كود مركز التكلفة *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: CC-RYD-MKT"
                  value={ccCode}
                  onChange={(e) => setCcCode(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم بالعربية *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: قسم التسويق والمبيعات - الرياض"
                  value={ccNameAr}
                  onChange={(e) => setCcNameAr(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Marketing Dept - Riyadh"
                  value={ccNameEn}
                  onChange={(e) => setCcNameEn(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الميزانية التشغيلية الأولية</label>
                <input 
                  type="number" 
                  step="any"
                  placeholder="0.00"
                  value={ccBalance || ''}
                  onChange={(e) => setCcBalance(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ مركز التكلفة
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddCcModal(false)}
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
