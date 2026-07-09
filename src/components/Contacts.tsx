import React, { useState } from 'react';
import { Customer, Supplier, Settings, Invoice, Expense, Voucher, Safe, BankAccount, PurchaseInvoice, InvestmentTransaction } from '../types';
import { Users, Truck, Plus, Search, Trash2, Mail, Phone, Building, Percent, X, FileText, AlertCircle, Coins, FileCheck2, XCircle, Edit } from 'lucide-react';
import AccountStatement from './AccountStatement';

interface ContactsProps {
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  expenses: Expense[];
  vouchers: Voucher[];
  purchaseInvoices?: PurchaseInvoice[];
  settings: Settings;
  safes: Safe[];
  banks: BankAccount[];
  investmentTransactions?: InvestmentTransaction[];
  onAddVoucher: (voucher: Voucher) => void;
  onAddCustomer: (customer: Customer) => void;
  onAddSupplier: (supplier: Supplier) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
  onDeleteCustomer: (id: string) => void;
  onDeleteSupplier: (id: string) => void;
  initialContactId?: string | null;
  initialContactType?: 'customer' | 'supplier' | null;
}

export default function Contacts({
  customers,
  suppliers,
  invoices,
  expenses,
  vouchers,
  purchaseInvoices = [],
  settings,
  safes,
  banks,
  investmentTransactions = [],
  onAddVoucher,
  onAddCustomer,
  onAddSupplier,
  onUpdateCustomer,
  onUpdateSupplier,
  onDeleteCustomer,
  onDeleteSupplier,
  initialContactId = null,
  initialContactType = null
}: ContactsProps) {
  // Tab states
  const [activeTab, setActiveTab] = useState<'customers' | 'suppliers'>('customers');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [selectedContactType, setSelectedContactType] = useState<'customer' | 'supplier' | null>(null);
  const [editingContact, setEditingContact] = useState<Customer | Supplier | null>(null);

  React.useEffect(() => {
    if (initialContactId && initialContactType) {
      setSelectedContactId(initialContactId);
      setSelectedContactType(initialContactType);
      setActiveTab(initialContactType === 'customer' ? 'customers' : 'suppliers');
    }
  }, [initialContactId, initialContactType]);

  // Voucher Modal States
  const [showVchModal, setShowVchModal] = useState(false);
  const [vchType, setVchType] = useState<'receipt' | 'payment'>('receipt');
  const [vchContactId, setVchContactId] = useState('');
  const [vchAmount, setVchAmount] = useState(0);
  const [vchDescription, setVchDescription] = useState('');
  const [vchDate, setVchDate] = useState(new Date().toISOString().split('T')[0]);
  const [vchPaymentMethod, setVchPaymentMethod] = useState<'safe' | 'bank'>('safe');
  const [vchPaymentSourceId, setVchPaymentSourceId] = useState('');
  const [vchAssociatedRefId, setVchAssociatedRefId] = useState('');
  const [vchErrorMsg, setVchErrorMsg] = useState('');

  const handleOpenVoucherModal = (type: 'receipt' | 'payment', contactId: string) => {
    setVchType(type);
    setVchContactId(contactId);
    
    // Do not pre-fill voucher amount automatically per user instructions
    setVchAmount(0);

    setVchPaymentMethod('safe');
    setVchPaymentSourceId(safes[0]?.id || '');
    setVchDescription('');
    setVchDate(new Date().toISOString().split('T')[0]);
    setVchAssociatedRefId('');
    setVchErrorMsg('');
    setShowVchModal(true);
  };

  const handleCreateVoucherFromContacts = (e: React.FormEvent) => {
    e.preventDefault();
    if (vchAmount <= 0) {
      setVchErrorMsg('يجب إدخال مبلغ أكبر من صفر!');
      return;
    }

    // Validate sufficient balance if payment voucher
    if (vchType === 'payment') {
      const sourceBalance = vchPaymentMethod === 'safe'
        ? safes.find(s => s.id === vchPaymentSourceId)?.balance || 0
        : banks.find(b => b.id === vchPaymentSourceId)?.balance || 0;
      
      if (vchAmount > sourceBalance) {
        setVchErrorMsg(`خطأ: رصيد الحساب المصدر غير كافٍ! الرصيد المتوفر: ${sourceBalance} ${settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}`);
        return;
      }
    }

    const voucherNo = `${vchType === 'receipt' ? 'RCP' : 'PAY'}-2026-${String(vouchers.length + 1).padStart(4, '0')}`;

    const newVoucher: Voucher = {
      id: `vch-${Date.now()}`,
      number: voucherNo,
      type: vchType,
      date: vchDate,
      amount: vchAmount,
      contactType: vchType === 'receipt' ? 'customer' : 'supplier',
      contactId: vchContactId,
      paymentMethod: vchPaymentMethod,
      paymentSourceId: vchPaymentSourceId || (vchPaymentMethod === 'safe' ? safes[0]?.id : banks[0]?.id),
      description: vchDescription || (vchType === 'receipt' ? 'تحصيل دفعة على الحساب' : 'سداد دفعة للمورد'),
      associatedRefId: vchAssociatedRefId || undefined
    };

    onAddVoucher(newVoucher);
    setShowVchModal(false);
  };

  // Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [commercialRegistration, setCommercialRegistration] = useState('');
  const [companyAr, setCompanyAr] = useState('');
  const [companyEn, setCompanyEn] = useState('');
  const [openingBalance, setOpeningBalance] = useState<string>('0');

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: settings.currency,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Filtered contacts
  const filteredCustomers = customers.filter(c => 
    c.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSuppliers = suppliers.filter(s => 
    s.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.phone.includes(searchTerm) ||
    s.companyAr.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditClick = (contact: Customer | Supplier) => {
    setEditingContact(contact);
    setNameAr(contact.nameAr);
    setNameEn(contact.nameEn || contact.nameAr);
    setPhone(contact.phone || '');
    setEmail(contact.email || '');
    setVatNumber(contact.vatNumber || '');
    setCommercialRegistration((contact as Customer).commercialRegistration || '');
    setCompanyAr((contact as Supplier).companyAr || '');
    setCompanyEn((contact as Supplier).companyEn || '');
    setOpeningBalance((contact.openingBalance || 0).toString());
    setIsAddModalOpen(true);
  };

  // Save Contact
  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr) return;

    const finalNameEn = nameEn || nameAr;
    const opBal = parseFloat(openingBalance) || 0;

    if (editingContact) {
      if (activeTab === 'customers') {
        const updatedCustomer: Customer = {
          ...editingContact,
          nameAr,
          nameEn: finalNameEn,
          phone,
          email,
          vatNumber: vatNumber || undefined,
          commercialRegistration: commercialRegistration || undefined,
          openingBalance: opBal
        };
        onUpdateCustomer(updatedCustomer);
      } else {
        const updatedSupplier: Supplier = {
          ...(editingContact as Supplier),
          nameAr,
          nameEn: finalNameEn,
          phone,
          email,
          companyAr: companyAr || nameAr,
          companyEn: companyEn || companyAr || finalNameEn,
          vatNumber: vatNumber || undefined,
          openingBalance: opBal
        };
        onUpdateSupplier(updatedSupplier);
      }
      setEditingContact(null);
    } else {
      if (activeTab === 'customers') {
        const newCustomer: Customer = {
          id: 'cust_' + Date.now().toString(),
          nameAr,
          nameEn: finalNameEn,
          phone,
          email,
          vatNumber: vatNumber || undefined,
          commercialRegistration: commercialRegistration || undefined,
          balance: opBal,
          openingBalance: opBal
        };
        onAddCustomer(newCustomer);
      } else {
        const newSupplier: Supplier = {
          id: 'supp_' + Date.now().toString(),
          nameAr,
          nameEn: finalNameEn,
          phone,
          email,
          companyAr: companyAr || nameAr,
          companyEn: companyEn || companyAr || finalNameEn,
          vatNumber: vatNumber || undefined,
          balance: opBal,
          openingBalance: opBal
        };
        onAddSupplier(newSupplier);
      }
    }

    setIsAddModalOpen(false);

    // Reset Form
    setNameAr('');
    setNameEn('');
    setPhone('');
    setEmail('');
    setVatNumber('');
    setCommercialRegistration('');
    setCompanyAr('');
    setCompanyEn('');
    setOpeningBalance('0');
  };

  if (selectedContactId && selectedContactType) {
    return (
      <AccountStatement
        contactId={selectedContactId}
        contactType={selectedContactType}
        customers={customers}
        suppliers={suppliers}
        invoices={invoices}
        expenses={expenses}
        vouchers={vouchers}
        purchaseInvoices={purchaseInvoices}
        settings={settings}
        investmentTransactions={investmentTransactions}
        onBack={() => {
          setSelectedContactId(null);
          setSelectedContactType(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header and Quick Add */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-sans">العملاء والموردون</h1>
          <p className="text-xs text-slate-500 font-sans mt-1">إدارة دفتري الجهات الخارجية والشركات ومتابعة الذمم الدائنة والمدينة والأرقام الضريبية</p>
        </div>
        <button 
          id="add-contact-btn"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>{activeTab === 'customers' ? 'إضافة عميل جديد' : 'إضافة مورد جديد'}</span>
        </button>
      </div>

      {/* Tabs Selection */}
      <div className="flex border-b border-slate-100 gap-2">
        <button 
          onClick={() => { setActiveTab('customers'); setSearchTerm(''); }}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeTab === 'customers' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>العملاء ({customers.length})</span>
        </button>
        <button 
          onClick={() => { setActiveTab('suppliers'); setSearchTerm(''); }}
          className={`flex items-center gap-1.5 px-6 py-3 text-xs font-bold font-sans border-b-2 transition-all cursor-pointer ${
            activeTab === 'suppliers' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/10' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>الموردون ({suppliers.length})</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <Search className="w-4 h-4 text-slate-400 absolute right-7 top-7.5" />
        <input 
          type="text" 
          placeholder={activeTab === 'customers' ? "البحث باسم العميل أو رقم الجوال..." : "البحث باسم المورد أو اسم الشركة..."} 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl pr-9 pl-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
        />
      </div>

      {/* Contacts List Row-Based View */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-sans text-xs">
                <th className="p-4 text-xs font-semibold">
                  {activeTab === 'customers' ? 'اسم العميل / الاسم بالإنجليزية' : 'اسم المورد / الشركة'}
                </th>
                <th className="p-4 text-xs font-semibold">الهاتف / الجوال</th>
                <th className="p-4 text-xs font-semibold">الرقم الضريبي</th>
                <th className="p-4 text-xs font-semibold">الرصيد المالي الحالي</th>
                <th className="p-4 text-xs font-semibold text-center">العمليات المالية السريعة</th>
                <th className="p-4 text-xs font-semibold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeTab === 'customers' ? (
                filteredCustomers.length > 0 ? (
                  filteredCustomers.map(cust => (
                    <tr key={cust.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-sans">
                        <div className="font-bold text-slate-800 text-xs">{cust.nameAr}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{cust.nameEn}</div>
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-600">
                        {cust.phone || <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-600">
                        {cust.vatNumber || <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-black font-mono px-2.5 py-1 rounded-full ${
                          cust.balance > 0 
                            ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                            : cust.balance < 0 
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              : 'bg-slate-50 text-slate-500 border border-slate-100'
                        }`}>
                          {formatCurrency(cust.balance)}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2 justify-center items-center">
                          <button
                            onClick={() => {
                              setSelectedContactId(cust.id);
                              setSelectedContactType('customer');
                            }}
                            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer border border-slate-200/50"
                          >
                            <FileText className="w-3 h-3 text-slate-400" />
                            <span>كشف حساب</span>
                          </button>
                          <button
                            onClick={() => handleOpenVoucherModal('receipt', cust.id)}
                            className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>سند قبض</span>
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex gap-2 justify-center items-center">
                          <button 
                            onClick={() => handleEditClick(cust)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                            title="تعديل العميل"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => onDeleteCustomer(cust.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                            title="حذف العميل"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 font-sans text-xs">
                      لا يوجد عملاء مطابقون للبحث.
                    </td>
                  </tr>
                )
              ) : (
                filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map(supp => (
                    <tr key={supp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-sans">
                        <div className="font-bold text-slate-800 text-xs">{supp.nameAr}</div>
                        <div className="text-[10px] text-slate-400 font-sans mt-0.5">{supp.companyAr || supp.nameEn}</div>
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-600">
                        {supp.phone || <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-600">
                        {supp.vatNumber || <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-black font-mono px-2.5 py-1 rounded-full ${
                          supp.balance > 0 
                            ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                            : supp.balance < 0 
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              : 'bg-slate-50 text-slate-500 border border-slate-100'
                        }`}>
                          {formatCurrency(supp.balance)}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2 justify-center items-center">
                          <button
                            onClick={() => {
                              setSelectedContactId(supp.id);
                              setSelectedContactType('supplier');
                            }}
                            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer border border-slate-200/50"
                          >
                            <FileText className="w-3 h-3 text-slate-400" />
                            <span>كشف حساب</span>
                          </button>
                          <button
                            onClick={() => handleOpenVoucherModal('payment', supp.id)}
                            className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>سند دفع</span>
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex gap-2 justify-center items-center">
                          <button 
                            onClick={() => handleEditClick(supp)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                            title="تعديل المورد"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => onDeleteSupplier(supp.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                            title="حذف المورد"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 font-sans text-xs">
                      لا يوجد موردون مطابقون للبحث.
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Contact Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-sm">
                {editingContact 
                  ? (activeTab === 'customers' ? 'تعديل بيانات العميل' : 'تعديل بيانات المورد')
                  : (activeTab === 'customers' ? 'تسجيل عميل جديد' : 'تسجيل مورد جديد')
                }
              </span>
              <button 
                onClick={() => { setIsAddModalOpen(false); setEditingContact(null); }}
                className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveContact} className="p-6 space-y-4">
              
              {/* Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الاسم الكامل (عربي) *</label>
                  <input 
                    type="text" 
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="أدخل الاسم بالعربية..."
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">Full Name (English)</label>
                  <input 
                    type="text" 
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="Enter name in English..."
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">رقم الهاتف / الجوال</label>
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05xxxxxxx"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              {/* Supplier details (Company Ar & En) */}
              {activeTab === 'suppliers' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">اسم الشركة (عربي) *</label>
                    <input 
                      type="text" 
                      required
                      value={companyAr}
                      onChange={(e) => setCompanyAr(e.target.value)}
                      placeholder="أدخل اسم الشركة الموردة..."
                      className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">Company Name (English)</label>
                    <input 
                      type="text" 
                      value={companyEn}
                      onChange={(e) => setCompanyEn(e.target.value)}
                      placeholder="Enter company name..."
                      className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                    />
                  </div>
                </div>
              )}

              {/* VAT & CR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الرقم الضريبي للمنشأة (15 خانة)</label>
                  <input 
                    type="text" 
                    value={vatNumber}
                    onChange={(e) => setVatNumber(e.target.value)}
                    maxLength={15}
                    placeholder="300000000000003"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                {activeTab === 'customers' ? (
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">رقم السجل التجاري (10 خانات)</label>
                    <input 
                      type="text" 
                      value={commercialRegistration}
                      onChange={(e) => setCommercialRegistration(e.target.value)}
                      maxLength={10}
                      placeholder="1010xxxxxx"
                      className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                    />
                  </div>
                ) : null}
              </div>

              {/* Opening Balance / رصيد أول مدة */}
              <div className="space-y-1.5 text-right">
                <label className="text-3xs font-bold text-slate-500 font-sans">رصيد أول مدة / Opening Balance ({settings.currency})</label>
                <input 
                  type="number" 
                  step="any"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono text-center"
                />
                <span className="text-[10px] text-slate-400 font-sans block">
                  رصيد مرحل أو مدين/دائن مستحق مسبقاً قبل المعاملات الحالية.
                </span>
              </div>

              {/* Form Actions */}
              <div className="flex gap-2 pt-2">
                <button 
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  {editingContact ? 'حفظ التعديلات' : 'حفظ الجهة وتأكيد التسجيل'}
                </button>
                <button 
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setEditingContact(null); }}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Quick Voucher Modal */}
      {showVchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl relative text-right">
            <button 
              onClick={() => setShowVchModal(false)}
              className="absolute top-4 left-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-xl transition-all cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-black text-slate-950 font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              <span>إصدار سند مالي جديد للجهة</span>
            </h3>

            {vchErrorMsg && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-center gap-2 text-xs mb-4 font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{vchErrorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateVoucherFromContacts} className="space-y-4 text-right">
              
              {/* Client/Supplier info banner */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 font-sans">الجهة المستهدفة</div>
                  <div className="font-bold text-slate-800 font-sans mt-0.5">
                    {vchType === 'receipt' 
                      ? customers.find(c => c.id === vchContactId)?.nameAr 
                      : suppliers.find(s => s.id === vchContactId)?.nameAr
                    }
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-[10px] text-slate-400 font-sans">نوع السند</div>
                  <span className={`px-2 py-0.5 rounded-full text-3xs font-bold font-sans ${
                    vchType === 'receipt' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}>
                    {vchType === 'receipt' ? 'سند قبض (Receipt)' : 'سند دفع (Payment)'}
                  </span>
                </div>
              </div>

              {/* Amount field */}
              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">المبلغ المالي ({settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}) *</label>
                <input 
                  type="number" 
                  required
                  min="0.01"
                  step="0.01"
                  value={vchAmount === 0 ? '' : vchAmount}
                  onChange={(e) => setVchAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono text-left"
                />
              </div>

              {/* Date & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">التاريخ *</label>
                  <input 
                    type="date" 
                    required
                    value={vchDate}
                    onChange={(e) => setVchDate(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">طريقة الدفع ومستودع النقدية *</label>
                  <select 
                    value={vchPaymentMethod}
                    onChange={(e) => {
                      const method = e.target.value as 'safe' | 'bank';
                      setVchPaymentMethod(method);
                      setVchPaymentSourceId(method === 'safe' ? safes[0]?.id || '' : banks[0]?.id || '');
                    }}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="safe">خزينة نقدية (Cash Safe)</option>
                    <option value="bank">حساب بنكي (Bank Account)</option>
                  </select>
                </div>

              </div>

              {/* Payment Source Selection */}
              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">حدد الصندوق المالي الفرعي *</label>
                <select 
                  required
                  value={vchPaymentSourceId}
                  onChange={(e) => setVchPaymentSourceId(e.target.value)}
                  className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                >
                  <option value="">-- اختر --</option>
                  {vchPaymentMethod === 'safe' 
                    ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr} (الرصيد المتوفر: {s.balance} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency})</option>)
                    : banks.map(b => <option key={b.id} value={b.id}>{b.bankName} (الرصيد المتوفر: {b.balance} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency})</option>)
                  }
                </select>
              </div>

              {/* Linked invoice/expense if available */}
              {vchContactId && (
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">
                    {vchType === 'receipt' ? 'ربط بفاتورة مبيعات معلقة (اختياري)' : 'ربط بفاتورة مشتريات معلقة (اختياري)'}
                  </label>
                  <select 
                    value={vchAssociatedRefId}
                    onChange={(e) => {
                      setVchAssociatedRefId(e.target.value);
                      if (e.target.value) {
                        if (vchType === 'receipt') {
                          const inv = invoices.find(i => i.id === e.target.value);
                          if (inv) setVchAmount(inv.total);
                        } else {
                          const exp = expenses.find(ex => ex.id === e.target.value);
                          if (exp) setVchAmount(exp.total);
                        }
                      }
                    }}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="">-- غير مرتبط بمستند محدد --</option>
                    {vchType === 'receipt' ? (
                      invoices.filter(i => i.customerId === vchContactId && i.status !== 'paid').map(i => (
                        <option key={i.id} value={i.id}>فاتورة مبيعات رقم {i.number} (مستحق: {i.total} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency})</option>
                      ))
                    ) : (
                      expenses.filter(e => e.supplierId === vchContactId && e.status === 'pending').map(e => (
                        <option key={e.id} value={e.id}>مصروف/مشتريات رقم {e.number} (مستحق: {e.total} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency})</option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">البيان والوصف / Description</label>
                <input 
                  type="text" 
                  value={vchDescription}
                  onChange={(e) => setVchDescription(e.target.value)}
                  placeholder={vchType === 'receipt' ? "مثال: تحصيل الدفعة الأولى من العقد..." : "مثال: سداد قيمة المشتريات المستحقة..."}
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                />
              </div>

              {/* Submit and Cancel Buttons */}
              <div className="flex gap-2 pt-2">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer shadow-md"
                >
                  اعتماد وحفظ السند
                </button>
                <button 
                  type="button"
                  onClick={() => setShowVchModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
