import React, { useState } from 'react';
import { Expense, Supplier, Customer, Settings, Safe, BankAccount, Product } from '../types';
import { formatLocalizedNumber, formatDigits } from '../utils/numberFormatter';
import { Plus, Search, Trash2, ArrowDownRight, Tag, Calendar, CheckCircle, AlertCircle, X, ExternalLink } from 'lucide-react';

interface ExpensesProps {
  expenses: Expense[];
  suppliers: Supplier[];
  customers: Customer[];
  settings: Settings;
  safes: Safe[];
  banks: BankAccount[];
  products: Product[];
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateExpenseStatus: (id: string, status: 'paid' | 'pending') => void;
  initialSearchTerm?: string;
  onNavigate?: (tab: string, contactId?: string, contactType?: 'customer' | 'supplier') => void;
}

export default function Expenses({
  expenses,
  suppliers,
  customers,
  settings,
  safes,
  banks,
  products,
  onAddExpense,
  onDeleteExpense,
  onUpdateExpenseStatus,
  initialSearchTerm = '',
  onNavigate
}: ExpensesProps) {
  // States
  const [searchTerm, setSearchTerm] = useState('');

  React.useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Expense Form State
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [amount, setAmount] = useState(0);
  const [vatApplied, setVatApplied] = useState(true);
  const [status, setStatus] = useState<'paid' | 'pending'>('paid');
  const [paymentSourceType, setPaymentSourceType] = useState<'safe' | 'bank'>('safe');
  const [paymentSourceId, setPaymentSourceId] = useState('');

  // Dynamic Categories from LocalStorage
  const [categoryTranslations, setCategoryTranslations] = useState<{ [key: string]: string }>(() => {
    const saved = localStorage.getItem('ar_acc_custom_categories');
    if (saved) return JSON.parse(saved);
    return {
      'Rent': 'الإيجارات والمقرات',
      'Salaries': 'الرواتب والأجور',
      'Marketing': 'التسويق والإعلانات',
      'Utilities': 'الخدمات والمرافق',
      'Taxes': 'الرسوم والضرائب الحكومية',
      'EarnedDiscount': 'خصم مكتسب (من مورد)',
      'AllowedDiscount': 'خصم مسموح به (لعميل)',
      'InvestmentProfits': 'أرباح استثمار (إضافة للحساب)',
      'InvestmentLosses': 'خسائر استثمار (خصم من الحساب)',
      'Other': 'مصاريف تشغيلية أخرى'
    };
  });

  const categories = Object.keys(categoryTranslations);

  // Custom Category Addition States
  const [showAddCategoryInline, setShowAddCategoryInline] = useState(false);
  const [newCatKey, setNewCatKey] = useState('');
  const [newCatName, setNewCatName] = useState('');

  // Unified contact picker states
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [selectedContactType, setSelectedContactType] = useState<'customer' | 'supplier' | 'none'>('none');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [isDropdownFocused, setIsDropdownFocused] = useState(false);

  // Format currency
  const formatCurrency = (amount: number) => {
    const formatted = formatLocalizedNumber(amount, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    const currencyLabel = settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency;
    return `${formatted} ${currencyLabel}`;
  };

  // KPI calculations - exclude any legacy purchases in database if any
  const onlyExpenses = expenses.filter(exp => exp.type !== 'purchase');

  const totalExpenseVal = onlyExpenses.reduce((sum, exp) => sum + exp.total, 0);
  const totalVatPaid = onlyExpenses.reduce((sum, exp) => sum + exp.vatAmount, 0);
  const paidExpensesVal = onlyExpenses
    .filter(exp => exp.status === 'paid')
    .reduce((sum, exp) => sum + exp.total, 0);
  const pendingExpensesVal = onlyExpenses
    .filter(exp => exp.status === 'pending')
    .reduce((sum, exp) => sum + exp.total, 0);

  // Filtered Expenses
  const filteredExpenses = onlyExpenses.filter(exp => {
    const supplierName = suppliers.find(s => s.id === exp.supplierId)?.nameAr || '';
    const customerName = customers?.find(c => c.id === exp.customerId)?.nameAr || '';
    const matchesSearch = 
      exp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.date.includes(searchTerm) ||
      supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || exp.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || exp.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Save Expense
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;

    const vatRate = vatApplied ? (settings.taxRate ?? 15) / 100 : 0.00;
    const calculatedVat = amount * vatRate;
    const calculatedTotal = amount + calculatedVat;

    const dateToday = new Date();
    const formattedToday = `${dateToday.getFullYear()}-${String(dateToday.getMonth() + 1).padStart(2, '0')}-${String(dateToday.getDate()).padStart(2, '0')}`;
    const expenseNumber = `EXP-2026-${String(expenses.length + 1).padStart(3, '0')}`;

    const isLoss = category === 'InvestmentLosses';
    const finalStatus = isLoss ? 'pending' : status;

    const newExpense: Expense = {
      id: 'exp_' + Date.now().toString(),
      number: expenseNumber,
      description,
      category,
      amount,
      vatRate,
      vatAmount: calculatedVat,
      total: calculatedTotal,
      date: formattedToday,
      supplierId: selectedContactType === 'supplier' ? selectedContactId : undefined,
      customerId: selectedContactType === 'customer' ? selectedContactId : undefined,
      status: finalStatus,
      paymentSourceType: finalStatus === 'paid' ? paymentSourceType : undefined,
      paymentSourceId: finalStatus === 'paid' ? (paymentSourceId || (paymentSourceType === 'safe' ? safes[0]?.id : banks[0]?.id)) : undefined,
      type: 'expense'
    };

    onAddExpense(newExpense);
    setIsAddModalOpen(false);

    // Reset Form
    setDescription('');
    setCategory('Utilities');
    setAmount(0);
    setVatApplied(true);
    setSelectedContactType('none');
    setSelectedContactId('');
    setContactSearchQuery('');
    setStatus('paid');
    setPaymentSourceType('safe');
    setPaymentSourceId('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Quick Add */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-950 font-sans">تسجيل المصروفات (Expenses)</h1>
          <p className="text-xs text-slate-500 font-sans mt-1">تتبع التدفقات النقدية الخارجة، الرواتب، الإيجارات، الفواتير التشغيلية وضريبة المدخلات المستردة</p>
        </div>
        <button 
          id="add-new-expense-btn"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>سند مصروف تشغيلي جديد</span>
        </button>
      </div>

      {/* Expense KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Expense */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">إجمالي التكاليف والمصروفات</div>
          <div className="text-lg font-black text-amber-600 font-mono mt-1">{formatCurrency(totalExpenseVal)}</div>
          <div className="text-[10px] text-slate-400 font-sans mt-1">كامل العمليات المسجلة بالسنة</div>
        </div>

        {/* Total Paid */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">المصروفات المدفوعة فعلياً</div>
          <div className="text-lg font-black text-emerald-600 font-mono mt-1">{formatCurrency(paidExpensesVal)}</div>
          <div className="text-[10px] text-slate-400 font-sans mt-1">تمت تسويتها بالكامل</div>
        </div>

        {/* Total Pending */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">المستحقات المعلقة (الذمم الدائنة)</div>
          <div className="text-lg font-black text-rose-600 font-mono mt-1">{formatCurrency(pendingExpensesVal)}</div>
          <div className="text-[10px] text-slate-400 font-sans mt-1">مصروفات قيد الانتظار</div>
        </div>

        {/* Input VAT */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">ضريبة المدخلات (مستردة)</div>
          <div className="text-lg font-black text-indigo-600 font-mono mt-1">{formatCurrency(totalVatPaid)}</div>
          <div className="text-[10px] text-slate-400 font-sans mt-1">تخصم من التزام الضريبة النهائي</div>
        </div>

      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
          <input 
            type="text" 
            placeholder="البحث بالوصف، المورد، أو رقم المصروف..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl pr-9 pl-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
          />
        </div>

        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
        >
          <option value="all">كل التصنيفات (All Categories)</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{categoryTranslations[cat]}</option>
          ))}
        </select>
        
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
        >
          <option value="all">كل الحالات (All)</option>
          <option value="paid">مدفوعة (Paid)</option>
          <option value="pending">مستحقة (Pending)</option>
        </select>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-2xs font-bold text-slate-500 bg-slate-50/50">
                <th className="py-3 px-4 font-sans rounded-r-2xl">المصروف والوصف</th>
                <th className="py-3 px-4 font-sans">التصنيف</th>
                <th className="py-3 px-4 font-sans">التاريخ</th>
                <th className="py-3 px-4 font-sans">المورد</th>
                <th className="py-3 px-4 font-sans">المبلغ الأساسي</th>
                <th className="py-3 px-4 font-sans">الضريبة {settings.taxRate ?? 15}%</th>
                <th className="py-3 px-4 font-sans">المبلغ الإجمالي</th>
                <th className="py-3 px-4 font-sans">الحالة</th>
                <th className="py-3 px-4 font-sans rounded-l-2xl text-center">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((exp) => {
                  const supplier = suppliers.find(s => s.id === exp.supplierId);
                  return (
                    <tr key={exp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-slate-800 font-sans">{exp.description}</span>
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold font-sans bg-slate-100 text-slate-600">
                                مصروف تشغيلي
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{exp.number}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-sans text-slate-600">
                        <span className="flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-slate-400" />
                          {categoryTranslations[exp.category] || exp.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {exp.date}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-sans">
                        <div className="flex flex-col gap-1 items-start">
                          {exp.customerId ? (
                            (() => {
                              const cust = customers.find(c => c.id === exp.customerId);
                              return cust ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-indigo-700 font-semibold text-3xs bg-indigo-50 px-1.5 py-0.5 rounded">العميل: {cust.nameAr}</span>
                                  {onNavigate && (
                                    <button 
                                      onClick={() => onNavigate('contacts', cust.id, 'customer')}
                                      className="p-1 hover:bg-slate-100 text-indigo-600 rounded cursor-pointer transition-all flex items-center gap-0.5 text-4xs"
                                      title="عرض كشف الحساب"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>كشف</span>
                                    </button>
                                  )}
                                </div>
                              ) : null;
                            })()
                          ) : exp.category === 'AllowedDiscount' ? (
                            <span className="text-indigo-700 font-semibold">العميل: عام</span>
                          ) : null}
                          
                          {exp.supplierId ? (
                            (() => {
                              const supp = suppliers.find(s => s.id === exp.supplierId);
                              return supp ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-emerald-700 font-semibold text-3xs bg-emerald-50 px-1.5 py-0.5 rounded">المورد: {supp.nameAr}</span>
                                  {onNavigate && (
                                    <button 
                                      onClick={() => onNavigate('contacts', supp.id, 'supplier')}
                                      className="p-1 hover:bg-slate-100 text-emerald-600 rounded cursor-pointer transition-all flex items-center gap-0.5 text-4xs"
                                      title="عرض كشف الحساب"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>كشف</span>
                                    </button>
                                  )}
                                </div>
                              ) : null;
                            })()
                          ) : supplier ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-emerald-700 font-semibold text-3xs bg-emerald-50 px-1.5 py-0.5 rounded">المورد: {supplier.nameAr}</span>
                              {onNavigate && (
                                <button 
                                  onClick={() => onNavigate('contacts', supplier.id, 'supplier')}
                                  className="p-1 hover:bg-slate-100 text-emerald-600 rounded cursor-pointer transition-all flex items-center gap-0.5 text-4xs"
                                  title="عرض كشف الحساب"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>كشف</span>
                                </button>
                              )}
                            </div>
                          ) : null}

                          {!exp.customerId && !exp.supplierId && !supplier && (
                            <span className="text-slate-400 text-3xs">مصروف عام</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{formatCurrency(exp.amount)}</td>
                      <td className="py-3.5 px-4 font-mono text-indigo-600">{formatCurrency(exp.vatAmount)}</td>
                      <td className="py-3.5 px-4 font-bold text-amber-600 font-mono">{formatCurrency(exp.total)}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold font-sans ${
                            exp.status === 'paid' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-rose-50 text-rose-700 border border-rose-100'
                          }`}>
                            {exp.status === 'paid' ? 'مدفوع' : 'مستحق'}
                          </span>
                          {exp.status === 'paid' && exp.paymentSourceType && (
                            <span className="text-[10px] text-slate-500 font-sans font-medium">
                              من: {
                                exp.paymentSourceType === 'safe' 
                                  ? (safes.find(s => s.id === exp.paymentSourceId)?.nameAr || 'الخزينة') 
                                  : (banks.find(b => b.id === exp.paymentSourceId)?.bankName || 'البنك')
                              }
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {exp.status === 'pending' && (
                            <button 
                              onClick={() => onUpdateExpenseStatus(exp.id, 'paid')}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-all cursor-pointer"
                              title="تحديد كمدفوع"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-sans">
                    لا توجد مصروفات مسجلة مطابقة لبحثك.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-lg w-full shadow-2xl flex flex-col">
            
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-sm">تسجيل مصروف تشغيلي جديد</span>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              
              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans font-black">بيان المصروف / Description *</label>
                <input 
                  type="text" 
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="مثال: فاتورة استهلاك الكهرباء والماء لشهر مايو..."
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                />
              </div>

              {/* Category & Contact Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Category */}
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex justify-between items-center">
                    <label className="text-3xs font-bold text-slate-500 font-sans">التصنيف المحاسبي / Category</label>
                    <button
                      type="button"
                      onClick={() => setShowAddCategoryInline(!showAddCategoryInline)}
                      className="text-3xs font-black font-sans text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      + إضافة تصنيف محاسبي جديد
                    </button>
                  </div>
                  
                  {showAddCategoryInline ? (
                    <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newCatKey}
                          onChange={(e) => setNewCatKey(e.target.value)}
                          placeholder="الكود (Software)"
                          className="w-full text-3xs text-slate-800 bg-white rounded-lg px-2 py-1.5 border border-slate-200 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          placeholder="الاسم (رخصة البرمجيات)"
                          className="w-full text-3xs text-slate-800 bg-white rounded-lg px-2 py-1.5 border border-slate-200 focus:outline-none"
                        />
                      </div>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowAddCategoryInline(false)}
                          className="text-[10px] text-slate-500 bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded-lg"
                        >
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!newCatName) return;
                            const key = newCatKey.trim() || `custom_${Date.now()}`;
                            const updated = {
                              ...categoryTranslations,
                              [key]: newCatName
                            };
                            setCategoryTranslations(updated);
                            localStorage.setItem('ar_acc_custom_categories', JSON.stringify(updated));
                            setCategory(key);
                            setNewCatKey('');
                            setNewCatName('');
                            setShowAddCategoryInline(false);
                          }}
                          className="text-[10px] text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded-lg font-bold"
                        >
                          حفظ التصنيف
                        </button>
                      </div>
                    </div>
                  ) : (
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{categoryTranslations[cat]}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Unified Customer & Supplier Search Picker */}
                <div className="space-y-1.5 sm:col-span-2 relative">
                  <label className="text-3xs font-bold text-slate-500 font-sans">
                    العميل أو المورد المستفيد / Customer or Supplier (اختياري)
                  </label>
                  
                  {selectedContactId ? (
                    <div className="flex items-center justify-between p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                      <div className="flex items-center gap-2">
                        {selectedContactType === 'customer' ? (
                          <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">👤 عميل</span>
                        ) : (
                          <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full">🏢 مورد</span>
                        )}
                        <span className="text-xs font-bold text-slate-800">
                          {selectedContactType === 'customer' 
                            ? customers.find(c => c.id === selectedContactId)?.nameAr 
                            : suppliers.find(s => s.id === selectedContactId)?.nameAr}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContactId('');
                          setSelectedContactType('none');
                          setContactSearchQuery('');
                        }}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded-full hover:bg-rose-50 transition-all cursor-pointer"
                        title="إزالة الاختيار"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="ابحث باسم العميل أو المورد لتحديده..."
                        value={contactSearchQuery}
                        onChange={(e) => {
                          setContactSearchQuery(e.target.value);
                          setIsDropdownFocused(true);
                        }}
                        onFocus={() => setIsDropdownFocused(true)}
                        className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                      />
                      
                      {isDropdownFocused && (contactSearchQuery.trim().length > 0 || isDropdownFocused) && (
                        <div className="absolute right-0 left-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-lg max-h-48 overflow-y-auto z-50 divide-y divide-slate-50">
                          {customers
                            .filter(c => c.nameAr.toLowerCase().includes(contactSearchQuery.toLowerCase()))
                            .map(cust => (
                              <button
                                key={cust.id}
                                type="button"
                                onClick={() => {
                                  setSelectedContactId(cust.id);
                                  setSelectedContactType('customer');
                                  setIsDropdownFocused(false);
                                }}
                                className="w-full text-right px-4 py-2 text-xs hover:bg-slate-50 transition-all flex items-center justify-between cursor-pointer"
                              >
                                <span className="font-sans font-bold text-slate-800">{cust.nameAr}</span>
                                <span className="text-3xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">👤 عميل</span>
                              </button>
                            ))}
                          
                          {suppliers
                            .filter(s => s.nameAr.toLowerCase().includes(contactSearchQuery.toLowerCase()))
                            .map(supp => (
                              <button
                                key={supp.id}
                                type="button"
                                onClick={() => {
                                  setSelectedContactId(supp.id);
                                  setSelectedContactType('supplier');
                                  setIsDropdownFocused(false);
                                }}
                                className="w-full text-right px-4 py-2 text-xs hover:bg-slate-50 transition-all flex items-center justify-between cursor-pointer"
                              >
                                <span className="font-sans font-bold text-slate-800">{supp.nameAr}</span>
                                <span className="text-3xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full font-bold">🏢 مورد</span>
                              </button>
                            ))}

                          {customers.filter(c => c.nameAr.toLowerCase().includes(contactSearchQuery.toLowerCase())).length === 0 &&
                           suppliers.filter(s => s.nameAr.toLowerCase().includes(contactSearchQuery.toLowerCase())).length === 0 && (
                            <div className="p-3 text-center text-3xs text-slate-400 font-sans">
                              لا يوجد عميل أو مورد مطابق للبحث
                            </div>
                          )}
                        </div>
                      )}
                      {isDropdownFocused && (
                        <div 
                          className="fixed inset-0 z-40 bg-transparent" 
                          onClick={() => setTimeout(() => setIsDropdownFocused(false), 200)}
                        />
                      )}
                    </div>
                  )}
                </div>

              </div>

              {/* Amount and VAT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                
                {/* Amount */}
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">المبلغ قبل الضريبة / Amount (Excl. VAT) *</label>
                  <input 
                    type="number" 
                    required
                    min="0.01"
                    step="0.01"
                    value={amount || ''}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono text-center"
                  />
                </div>

                {/* VAT Toggle */}
                <div className="flex items-center gap-2 mt-5">
                  <input 
                    type="checkbox" 
                    id="vat-applied-checkbox"
                    checked={vatApplied}
                    onChange={(e) => setVatApplied(e.target.checked)}
                    className="w-4.5 h-4.5 text-emerald-600 border-slate-200 rounded-lg cursor-pointer"
                  />
                  <label htmlFor="vat-applied-checkbox" className="text-xs font-bold text-slate-700 font-sans cursor-pointer select-none">
                    خاضع لضريبة القيمة المضافة ({settings.taxRate ?? 15}%)
                  </label>
                </div>

              </div>

              {/* Status & Source */}
              {category !== 'InvestmentLosses' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  
                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">حالة السداد / Payment Status</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => setStatus('paid')}
                        className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          status === 'paid' 
                            ? 'bg-slate-800 text-white shadow-xs' 
                            : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        تم الدفع
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus('pending')}
                        className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          status === 'pending' 
                            ? 'bg-slate-800 text-white shadow-xs' 
                            : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        مستحق معلق
                      </button>
                    </div>
                  </div>

                  {/* Paid Source (Safe vs Bank) */}
                  {status === 'paid' && (
                    <div className="space-y-1.5">
                      <label className="text-3xs font-bold text-slate-500 font-sans">طريقة الدفع / Source</label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentSourceType('safe');
                            setPaymentSourceId('');
                          }}
                          className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            paymentSourceType === 'safe' 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-white border border-slate-100 text-slate-600'
                          }`}
                        >
                          الخزينة
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentSourceType('bank');
                            setPaymentSourceId('');
                          }}
                          className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            paymentSourceType === 'bank' 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-white border border-slate-100 text-slate-600'
                          }`}
                        >
                          البنك
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="p-4 bg-rose-50 border border-rose-100/50 rounded-2xl text-xs text-rose-800 font-sans leading-relaxed">
                  <strong>خسائر استثمار:</strong> سيتم تسجيل هذه المعاملة كخسارة محاسبية وخصمها من حساب العميل أو المورد المختار تلقائياً، دون أي عملية سداد نقدي أو بنكي (تم إيقاف خيارات الخزينة والبنك).
                </div>
              )}

              {/* Specific Safe/Bank Selection */}
              {status === 'paid' && (
                <div className="space-y-1.5 animate-fade-in bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                  <label className="text-3xs font-bold text-slate-500 font-sans">اختر الحساب المصدر للتسوية</label>
                  <select
                    value={paymentSourceId}
                    onChange={(e) => setPaymentSourceId(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-100 focus:outline-none"
                  >
                    {paymentSourceType === 'safe' ? (
                      safes.map(s => (
                        <option key={s.id} value={s.id}>{s.nameAr} - رصيد: {formatCurrency(s.balance)}</option>
                      ))
                    ) : (
                      banks.map(b => (
                        <option key={b.id} value={b.id}>{b.bankName} - رصيد: {formatCurrency(b.balance)}</option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Calculation Summary Box */}
              <div className="bg-amber-50/50 border border-amber-100/50 p-4 rounded-2xl flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500">المبلغ الإجمالي المستقطع:</span>
                <span className="text-amber-600 font-black font-mono text-sm">
                  {formatCurrency(amount + (vatApplied ? amount * ((settings.taxRate ?? 15) / 100) : 0))}
                </span>
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  إلغاء الإجراء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  حفظ وتسجيل السند
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
