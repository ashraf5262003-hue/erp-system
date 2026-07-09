import React, { useState } from 'react';
import { 
  Building2, 
  Coins, 
  Plus, 
  ArrowLeftRight, 
  ArrowDownLeft, 
  ArrowUpRight, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileCheck2,
  CalendarDays,
  Search,
  Printer,
  Trash2,
  Download,
  Edit
} from 'lucide-react';
import { Safe, BankAccount, Cheque, Settings as SettingsType, Voucher, Customer, Supplier, Invoice, Expense } from '../types';

interface TreasuryProps {
  safes: Safe[];
  banks: BankAccount[];
  cheques: Cheque[];
  settings: SettingsType;
  vouchers: Voucher[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  expenses: Expense[];
  onAddSafe: (safe: Safe) => void;
  onUpdateSafe?: (id: string, updatedFields: Partial<Safe>) => void;
  onDeleteSafe?: (id: string) => void;
  onAddBank: (bank: BankAccount) => void;
  onUpdateBank?: (id: string, updatedFields: Partial<BankAccount>) => void;
  onDeleteBank?: (id: string) => void;
  onAddCheque: (chq: Cheque) => void;
  onUpdateChequeStatus: (chqId: string, status: 'collected' | 'returned' | 'pending') => void;
  onUpdateBalance: (targetType: 'safe' | 'bank', targetId: string, amountChange: number) => void;
  onAddVoucher: (voucher: Voucher) => void;
  onDeleteVoucher: (id: string) => void;
  onUpdateVoucher?: (id: string, voucher: Voucher) => void;
  onProcessTreasuryOp: (
    opType: 'transfer' | 'deposit' | 'withdraw',
    opSourceType: 'safe' | 'bank',
    opSourceId: string,
    opDestType: 'safe' | 'bank',
    opDestId: string,
    opAmount: number
  ) => void;
}

export default function Treasury({
  safes,
  banks,
  cheques,
  settings,
  vouchers,
  customers,
  suppliers,
  invoices,
  expenses,
  onAddSafe,
  onUpdateSafe,
  onDeleteSafe,
  onAddBank,
  onUpdateBank,
  onDeleteBank,
  onAddCheque,
  onUpdateChequeStatus,
  onUpdateBalance,
  onAddVoucher,
  onDeleteVoucher,
  onProcessTreasuryOp,
  onUpdateVoucher,
  initialSubTab = 'safes',
  initialSearchTerm = ''
}: TreasuryProps & { initialSubTab?: 'safes' | 'cheques' | 'ops' | 'vouchers'; initialSearchTerm?: string }) {
  const [activeSubTab, setActiveSubTab] = useState<'safes' | 'cheques' | 'ops' | 'vouchers'>(initialSubTab);
  const currencyLabel = settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency;

  React.useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const [searchTerm, setSearchTerm] = useState('');
  const [vchSearch, setVchSearch] = useState('');
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  // Modals
  const [showSafeModal, setShowSafeModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [showChequeModal, setShowChequeModal] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [activePrintVoucher, setActivePrintVoucher] = useState<Voucher | null>(null);

  // Voucher Form States
  const [vchType, setVchType] = useState<'receipt' | 'payment'>('receipt');
  const [vchContactType, setVchContactType] = useState<'customer' | 'supplier'>('customer');
  const [vchContactId, setVchContactId] = useState('');
  const [vchPaymentMethod, setVchPaymentMethod] = useState<'safe' | 'bank'>('safe');
  const [vchPaymentSourceId, setVchPaymentSourceId] = useState('');
  const [vchAmount, setVchAmount] = useState(0);
  const [vchDescription, setVchDescription] = useState('');
  const [vchDate, setVchDate] = useState(new Date().toISOString().split('T')[0]);
  const [vchAssociatedRefId, setVchAssociatedRefId] = useState('');
  const [vchDepositorName, setVchDepositorName] = useState('');

  // New Safe form state
  const [safeCode, setSafeCode] = useState('');
  const [safeNameAr, setSafeNameAr] = useState('');
  const [safeNameEn, setSafeNameEn] = useState('');
  const [safeInitialBal, setSafeInitialBal] = useState(0);

  // New Bank form state
  const [bankName, setBankName] = useState('');
  const [bankAccNo, setBankAccNo] = useState('');
  const [bankIban, setBankIban] = useState('');
  const [bankInitialBal, setBankInitialBal] = useState(0);

  // Editing state for Safes and Banks
  const [editingSafe, setEditingSafe] = useState<Safe | null>(null);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);

  // Edit Safe Form States
  const [editSafeCode, setEditSafeCode] = useState('');
  const [editSafeNameAr, setEditSafeNameAr] = useState('');
  const [editSafeNameEn, setEditSafeNameEn] = useState('');
  const [editSafeBalance, setEditSafeBalance] = useState(0);

  // Edit Bank Form States
  const [editBankName, setEditBankName] = useState('');
  const [editBankAccNo, setEditBankAccNo] = useState('');
  const [editBankIban, setEditBankIban] = useState('');
  const [editBankBalance, setEditBankBalance] = useState(0);

  React.useEffect(() => {
    if (editingSafe) {
      setEditSafeCode(editingSafe.code);
      setEditSafeNameAr(editingSafe.nameAr);
      setEditSafeNameEn(editingSafe.nameEn || '');
      setEditSafeBalance(editingSafe.balance);
    }
  }, [editingSafe]);

  React.useEffect(() => {
    if (editingBank) {
      setEditBankName(editingBank.bankName);
      setEditBankAccNo(editingBank.accountNumber);
      setEditBankIban(editingBank.iban);
      setEditBankBalance(editingBank.balance);
    }
  }, [editingBank]);

  // New Cheque form state
  const [chqNo, setChqNo] = useState('');
  const [chqBank, setChqBank] = useState('');
  const [chqDueDate, setChqDueDate] = useState('');
  const [chqAmount, setChqAmount] = useState(0);
  const [chqType, setChqType] = useState<'incoming' | 'outgoing'>('incoming');

  // Ops state (Deposit / Withdraw / Transfer)
  const [opType, setOpType] = useState<'deposit' | 'withdraw' | 'transfer'>('transfer');
  const [opSourceType, setOpSourceType] = useState<'safe' | 'bank'>('safe');
  const [opSourceId, setOpSourceId] = useState('');
  const [opDestType, setOpDestType] = useState<'safe' | 'bank'>('bank');
  const [opDestId, setOpDestId] = useState('');
  const [opAmount, setOpAmount] = useState(0);
  const [opSuccessMsg, setOpSuccessMsg] = useState('');
  const [opErrorMsg, setOpErrorMsg] = useState('');

  // Account Statement Modal State
  const [selectedAccountStatement, setSelectedAccountStatement] = useState<{ type: 'safe' | 'bank'; id: string; name: string } | null>(null);
  const [stmtStartDate, setStmtStartDate] = useState('');
  const [stmtEndDate, setStmtEndDate] = useState('');

  // Persistent transaction receipts: maps voucherId/operationId -> { base64: string, name: string }
  const [transactionReceipts, setTransactionReceipts] = useState<Record<string, { base64: string; name: string }>>(() => {
    const saved = localStorage.getItem('ar_acc_transaction_receipts');
    return saved ? JSON.parse(saved) : {};
  });

  // Persistent direct custom treasury operations
  const [customOps, setCustomOps] = useState<{
    id: string;
    date: string;
    type: 'transfer' | 'deposit' | 'withdraw';
    sourceType?: 'safe' | 'bank';
    sourceId?: string;
    destType?: 'safe' | 'bank';
    destId?: string;
    amount: number;
    receiptName?: string;
  }[]>(() => {
    const saved = localStorage.getItem('ar_acc_custom_ops');
    return saved ? JSON.parse(saved) : [];
  });

  // File Upload temporary states
  const [vchReceiptBase64, setVchReceiptBase64] = useState('');
  const [vchReceiptFilename, setVchReceiptFilename] = useState('');

  const [opReceiptBase64, setOpReceiptBase64] = useState('');
  const [opReceiptFilename, setOpReceiptFilename] = useState('');

  const handleCreateSafe = (e: React.FormEvent) => {
    e.preventDefault();
    const newSafe: Safe = {
      id: `safe-custom-${Date.now()}`,
      code: safeCode,
      nameAr: safeNameAr,
      nameEn: safeNameEn,
      balance: safeInitialBal
    };
    onAddSafe(newSafe);
    setShowSafeModal(false);
    // Reset
    setSafeCode('');
    setSafeNameAr('');
    setSafeNameEn('');
    setSafeInitialBal(0);
  };

  const handleCreateBank = (e: React.FormEvent) => {
    e.preventDefault();
    const newBank: BankAccount = {
      id: `bank-custom-${Date.now()}`,
      bankName,
      accountNumber: bankAccNo,
      iban: bankIban,
      balance: bankInitialBal
    };
    onAddBank(newBank);
    setShowBankModal(false);
    // Reset
    setBankName('');
    setBankAccNo('');
    setBankIban('');
    setBankInitialBal(0);
  };

  const handleUpdateSafeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSafe || !onUpdateSafe) return;
    onUpdateSafe(editingSafe.id, {
      code: editSafeCode,
      nameAr: editSafeNameAr,
      nameEn: editSafeNameEn,
      balance: editSafeBalance
    });
    setEditingSafe(null);
  };

  const handleUpdateBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBank || !onUpdateBank) return;
    onUpdateBank(editingBank.id, {
      bankName: editBankName,
      accountNumber: editBankAccNo,
      iban: editBankIban,
      balance: editBankBalance
    });
    setEditingBank(null);
  };

  const handleCreateCheque = (e: React.FormEvent) => {
    e.preventDefault();
    const newChq: Cheque = {
      id: `chq-custom-${Date.now()}`,
      chequeNo: chqNo,
      bankName: chqBank,
      dueDate: chqDueDate,
      amount: chqAmount,
      type: chqType,
      status: 'pending'
    };
    onAddCheque(newChq);
    setShowChequeModal(false);
    // Reset
    setChqNo('');
    setChqBank('');
    setChqDueDate('');
    setChqAmount(0);
  };

  const handleProcessOp = (e: React.FormEvent) => {
    e.preventDefault();
    if (opAmount <= 0) return;

    // Validate Same Account Transfer
    if (opType === 'transfer' && opSourceType === opDestType && opSourceId === opDestId) {
      setOpErrorMsg('خطأ: لا يمكن التحويل إلى نفس الحساب!');
      setTimeout(() => setOpErrorMsg(''), 4000);
      return;
    }

    // Validate Sufficient Balance
    if (opType === 'transfer' || opType === 'withdraw') {
      const sourceBalance = opSourceType === 'safe'
        ? safes.find(s => s.id === opSourceId)?.balance || 0
        : banks.find(b => b.id === opSourceId)?.balance || 0;
      
      if (opAmount > sourceBalance) {
        setOpErrorMsg(`خطأ: رصيد الحساب المصدر غير كافٍ لإجراء هذه العملية! الرصيد المتوفر: ${sourceBalance} ر.س`);
        setTimeout(() => setOpErrorMsg(''), 5000);
        return;
      }
    }

    onProcessTreasuryOp(opType, opSourceType, opSourceId, opDestType, opDestId, opAmount);

    const opId = `op-${Date.now()}`;
    const newOp = {
      id: opId,
      date: new Date().toISOString().split('T')[0],
      type: opType,
      sourceType: opType !== 'deposit' ? opSourceType : undefined,
      sourceId: opType !== 'deposit' ? opSourceId : undefined,
      destType: opType !== 'withdraw' ? opDestType : undefined,
      destId: opType !== 'withdraw' ? opDestId : undefined,
      amount: opAmount,
      receiptName: opReceiptFilename || undefined
    };

    const updatedOps = [newOp, ...customOps];
    setCustomOps(updatedOps);
    localStorage.setItem('ar_acc_custom_ops', JSON.stringify(updatedOps));

    if (opReceiptBase64) {
      const nextReceipts = {
        ...transactionReceipts,
        [opId]: { base64: opReceiptBase64, name: opReceiptFilename }
      };
      setTransactionReceipts(nextReceipts);
      localStorage.setItem('ar_acc_transaction_receipts', JSON.stringify(nextReceipts));
    }

    if (opType === 'transfer') {
      setOpSuccessMsg('تمت عملية التحويل الداخلي بنجاح وتم ترحيل القيود تلقائياً!');
    } else if (opType === 'deposit') {
      setOpSuccessMsg('تم إثبات إيداع النقدية بنجاح!');
    } else if (opType === 'withdraw') {
      setOpSuccessMsg('تم صرف وإثبات السحب النقدي بنجاح!');
    }

    setOpAmount(0);
    setOpReceiptBase64('');
    setOpReceiptFilename('');
    setTimeout(() => setOpSuccessMsg(''), 4000);
  };

  const handleCollectCheque = (chq: Cheque) => {
    // Update cheque status to collected
    onUpdateChequeStatus(chq.id, 'collected');
    // Add cash to default Al Rajhi bank or Headquarters safe
    if (chq.type === 'incoming') {
      onUpdateBalance('bank', 'bank-1', chq.amount); // deposit into bank-1
    } else {
      onUpdateBalance('bank', 'bank-1', -chq.amount); // cash paid from bank-1
    }
  };

  const handlePrintVoucher = (vch: Voucher) => {
    setActivePrintVoucher(vch);
  };

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (vchAmount <= 0) return;

    if (editingVoucherId) {
      const oldVch = vouchers.find(v => v.id === editingVoucherId);
      if (!oldVch) return;

      const updatedVoucher: Voucher = {
        ...oldVch,
        type: vchType,
        date: vchDate,
        amount: vchAmount,
        contactType: vchContactType,
        contactId: vchContactId,
        paymentMethod: vchPaymentMethod,
        paymentSourceId: vchPaymentSourceId || (vchPaymentMethod === 'safe' ? safes[0]?.id : banks[0]?.id),
        description: vchDescription,
        associatedRefId: vchAssociatedRefId || undefined,
        depositorName: vchDepositorName || undefined
      };

      if (onUpdateVoucher) {
        onUpdateVoucher(editingVoucherId, updatedVoucher);
      }

      if (vchReceiptBase64) {
        const nextReceipts = {
          ...transactionReceipts,
          [editingVoucherId]: { base64: vchReceiptBase64, name: vchReceiptFilename }
        };
        setTransactionReceipts(nextReceipts);
        localStorage.setItem('ar_acc_transaction_receipts', JSON.stringify(nextReceipts));
      }

      setEditingVoucherId(null);
    } else {
      const voucherNo = `${vchType === 'receipt' ? 'RCP' : 'PAY'}-2026-${String(vouchers.length + 1).padStart(4, '0')}`;
      const vchId = `vch-${Date.now()}`;

      const newVoucher: Voucher = {
        id: vchId,
        number: voucherNo,
        type: vchType,
        date: vchDate,
        amount: vchAmount,
        contactType: vchContactType,
        contactId: vchContactId,
        paymentMethod: vchPaymentMethod,
        paymentSourceId: vchPaymentSourceId || (vchPaymentMethod === 'safe' ? safes[0]?.id : banks[0]?.id),
        description: vchDescription,
        associatedRefId: vchAssociatedRefId || undefined,
        depositorName: vchDepositorName || undefined
      };

      onAddVoucher(newVoucher);

      if (vchReceiptBase64) {
        const nextReceipts = {
          ...transactionReceipts,
          [vchId]: { base64: vchReceiptBase64, name: vchReceiptFilename }
        };
        setTransactionReceipts(nextReceipts);
        localStorage.setItem('ar_acc_transaction_receipts', JSON.stringify(nextReceipts));
      }
    }

    setShowVoucherModal(false);

    // Reset Form
    setVchContactId('');
    setVchContactType(vchType === 'receipt' ? 'customer' : 'supplier');
    setVchAmount(0);
    setVchDescription('');
    setVchAssociatedRefId('');
    setVchReceiptBase64('');
    setVchReceiptFilename('');
    setVchDepositorName('');
  };

  const totalCashInSafes = safes.reduce((sum, s) => sum + s.balance, 0);
  const totalCashInBanks = banks.reduce((sum, b) => sum + b.balance, 0);

  // Today's cheques alerts
  const todayStr = new Date().toISOString().split('T')[0];
  const dueChequesToday = cheques.filter(c => c.dueDate === todayStr && c.status === 'pending');

  return (
    <div className="space-y-6">
      
      {/* Tab Selection Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">إدارة النقدية، الخزائن والصناديق، والشيكات</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">متابعة الأرصدة البنكية، الخزائن النقدية للفروع، إجراء التسويات والتحويلات البينية، وتحصيل الشيكات</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button 
            onClick={() => setActiveSubTab('safes')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'safes' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            الخزائن والبنوك (Balances)
          </button>
          <button 
            onClick={() => setActiveSubTab('cheques')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'cheques' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            محفظة الشيكات (Cheques Portfolio) {dueChequesToday.length > 0 && <span className="mr-1 bg-rose-500 text-white rounded-full px-1.5 text-4xs">!</span>}
          </button>
          <button 
            onClick={() => setActiveSubTab('ops')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'ops' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            التحويل والإيداع المالي
          </button>
          <button 
            onClick={() => setActiveSubTab('vouchers')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'vouchers' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            سندات القبض والدفع
          </button>
        </div>
      </div>

      {/* QUICK STATUS INFO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Cash in Hand (Safes) */}
        <div className="bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-slate-500 block">إجمالي النقدية بالصناديق والخزائن</span>
            <span className="text-base font-black text-white font-mono">
              {totalCashInSafes.toLocaleString()} <span className="text-4xs font-sans text-slate-400">{settings.currency}</span>
            </span>
          </div>
          <Coins className="w-6 h-6 text-[#c5a880] opacity-80" />
        </div>

        {/* Cash in Banks */}
        <div className="bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-slate-500 block">إجمالي الأرصدة البنكية الجارية</span>
            <span className="text-base font-black text-[#34d399] font-mono">
              {totalCashInBanks.toLocaleString()} <span className="text-4xs font-sans text-slate-400">{settings.currency}</span>
            </span>
          </div>
          <Building2 className="w-6 h-6 text-[#34d399] opacity-80" />
        </div>

        {/* Alerts */}
        <div className={`${dueChequesToday.length > 0 ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-[#111422] border-[rgba(197,168,128,0.12)] text-slate-400'} p-5 rounded-2xl border flex items-center justify-between`}>
          <div className="space-y-1">
            <span className="text-4xs font-bold block">شيكات تستحق التحصيل اليوم</span>
            <span className="text-base font-black font-mono">
              {dueChequesToday.length} <span className="text-4xs font-sans">شيك معلق</span>
            </span>
          </div>
          <CalendarDays className="w-6 h-6 opacity-80" />
        </div>

      </div>

      {/* TODAY'S CHEQUES WARNING */}
      {dueChequesToday.length > 0 && (
        <div className="bg-rose-500/5 border border-rose-500/15 p-4 rounded-2xl text-xs space-y-2 text-right">
          <div className="flex items-center gap-2 text-rose-400 font-bold">
            <AlertCircle className="w-4.5 h-4.5" />
            <span>تنبيه شيكات مستحقة اليوم! يرجى مراجعتها وتأكيد تحصيلها بالبنك.</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dueChequesToday.map(c => (
              <div key={c.id} className="bg-slate-900/50 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center text-3xs">
                <span>رقم الشيك: <strong className="font-mono text-[#c5a880]">{c.chequeNo}</strong> ({c.bankName})</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-white font-bold">{c.amount.toLocaleString()} ر.س</span>
                  <button 
                    onClick={() => handleCollectCheque(c)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-0.5 rounded-md font-bold cursor-pointer"
                  >
                    تحصيل الآن
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTABS VIEWPORT */}
      {activeSubTab === 'safes' && (
        <div className="space-y-6">
          
          {/* Physical Safes list */}
          <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#c5a880] rounded-full"></span>
                <span>خزائن وصناديق الفروع النقدية</span>
              </h2>
              <button 
                onClick={() => setShowSafeModal(true)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة خزينة فرعية</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {safes.map(safe => (
                <div key={safe.id} className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-[#c5a880]/10 text-[#c5a880] rounded-xl border border-[#c5a880]/20">
                        <Coins className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white text-right">{safe.nameAr}</h3>
                        <span className="text-4xs text-slate-500 font-mono">الكود: {safe.code}</span>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-black text-[#c5a880]">
                      {safe.balance.toLocaleString()} <span className="text-4xs text-slate-500 font-sans">{settings.currency}</span>
                    </span>
                  </div>
                  
                  <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-800/40">
                    <button 
                      onClick={() => {
                        setSelectedAccountStatement({ type: 'safe', id: safe.id, name: safe.nameAr });
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 hover:bg-[#c5a880] hover:text-[#08090e] text-slate-400 text-4xs font-bold rounded-lg transition-all cursor-pointer border border-slate-700/60"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>عرض كشف حركة الخزينة</span>
                    </button>
                    {onUpdateSafe && (
                      <button 
                        onClick={() => setEditingSafe(safe)}
                        className="p-1.5 bg-slate-800/60 hover:bg-blue-600 hover:text-white text-slate-400 rounded-lg transition-all cursor-pointer border border-slate-700/60"
                        title="تعديل بيانات الخزينة"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDeleteSafe && (
                      <button 
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف الخزينة "${safe.nameAr}"؟`)) {
                            onDeleteSafe(safe.id);
                          }
                        }}
                        className="p-1.5 bg-slate-800/60 hover:bg-rose-600 hover:text-white text-slate-400 rounded-lg transition-all cursor-pointer border border-slate-700/60"
                        title="حذف الخزينة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Banks list */}
          <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                <span>الحسابات البنكية الجارية المعتمدة</span>
              </h2>
              <button 
                onClick={() => setShowBankModal(true)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة حساب بنكي</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banks.map(bank => (
                <div key={bank.id} className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white text-right">{bank.bankName}</h3>
                        <span className="text-4xs text-slate-500 font-mono block text-right">رقم الحساب: {bank.accountNumber}</span>
                        <span className="text-5xs text-slate-600 font-mono block text-right">IBAN: {bank.iban}</span>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-black text-emerald-400">
                      {bank.balance.toLocaleString()} <span className="text-4xs text-slate-500 font-sans">{settings.currency}</span>
                    </span>
                  </div>

                  <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-800/40">
                    <button 
                      onClick={() => {
                        setSelectedAccountStatement({ type: 'bank', id: bank.id, name: bank.bankName });
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 hover:bg-emerald-500 hover:text-[#08090e] text-slate-400 text-4xs font-bold rounded-lg transition-all cursor-pointer border border-slate-700/60"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>عرض كشف حركة البنك</span>
                    </button>
                    {onUpdateBank && (
                      <button 
                        onClick={() => setEditingBank(bank)}
                        className="p-1.5 bg-slate-800/60 hover:bg-blue-600 hover:text-white text-slate-400 rounded-lg transition-all cursor-pointer border border-slate-700/60"
                        title="تعديل بيانات الحساب البنكي"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDeleteBank && (
                      <button 
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف الحساب البنكي "${bank.bankName}"؟`)) {
                            onDeleteBank(bank.id);
                          }
                        }}
                        className="p-1.5 bg-slate-800/60 hover:bg-rose-600 hover:text-white text-slate-400 rounded-lg transition-all cursor-pointer border border-slate-700/60"
                        title="حذف الحساب البنكي"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {activeSubTab === 'cheques' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#c5a880] rounded-full"></span>
              <span>سجل الشيكات الصادرة والواردة</span>
            </h2>
            <button 
              onClick={() => setShowChequeModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إثبات ورقة شيك جديدة</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-3xs text-slate-400 font-bold">
                  <th className="py-3 px-3">رقم الشيك</th>
                  <th className="py-3 px-3">البنك الساحب</th>
                  <th className="py-3 px-3">نوع الشيك</th>
                  <th className="py-3 px-3">تاريخ الاستحقاق</th>
                  <th className="py-3 px-3 text-center">المبلغ</th>
                  <th className="py-3 px-3 text-center">الحالة</th>
                  <th className="py-3 px-3 text-left">خيارات التحصيل</th>
                </tr>
              </thead>
              <tbody>
                {cheques.map(chq => (
                  <tr key={chq.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 text-xs text-slate-300">
                    <td className="py-3 px-3 font-mono text-white font-bold">{chq.chequeNo}</td>
                    <td className="py-3 px-3 font-semibold">{chq.bankName}</td>
                    <td className="py-3 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-4xs font-bold ${chq.type === 'incoming' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {chq.type === 'incoming' ? 'وارد (مقبوض)' : 'صادر (مدفوع)'}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-3xs text-slate-400">{chq.dueDate}</td>
                    <td className="py-3 px-3 text-center font-mono font-black text-white">{chq.amount.toLocaleString()} ر.س</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-lg text-4xs font-bold ${chq.status === 'collected' ? 'bg-emerald-600/20 text-emerald-400' : chq.status === 'returned' ? 'bg-rose-600/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                        {chq.status === 'collected' ? 'تم تحصيله وعرضه' : chq.status === 'returned' ? 'مرتجع / مرفوض' : 'معلق تحت التحصيل'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-left">
                      {chq.status === 'pending' && (
                        <div className="flex justify-end gap-1.5">
                          <button 
                            onClick={() => handleCollectCheque(chq)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-4xs font-bold px-2 py-1 rounded cursor-pointer transition-all"
                          >
                            تحصيل وإيداع
                          </button>
                          <button 
                            onClick={() => onUpdateChequeStatus(chq.id, 'returned')}
                            className="bg-rose-600/10 text-rose-400 hover:bg-rose-600 text-white text-4xs font-bold px-2 py-1 rounded cursor-pointer transition-all border border-rose-500/20"
                          >
                            رفض الشيك
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'ops' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <span>بوابة العمليات المالية والتحويل الداخلي</span>
            </h2>
          </div>

          {opSuccessMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-[#34d399] p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-bold">
              <CheckCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{opSuccessMsg}</span>
            </div>
          )}

          {opErrorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-[#f87171] p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-bold">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{opErrorMsg}</span>
            </div>
          )}

          <form onSubmit={handleProcessOp} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-right">
            
            <div className="space-y-1">
              <label className="text-4xs font-bold text-slate-400">نوع الحركة المالية *</label>
              <select 
                value={opType}
                onChange={(e) => setOpType(e.target.value as any)}
                className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none"
              >
                <option value="transfer">تحويل داخلي (Internal Transfer)</option>
                <option value="deposit">إيداع نقدية مباشر (Deposit)</option>
                <option value="withdraw">سحب / صرف نقدية مباشر (Withdraw)</option>
              </select>
            </div>

            {/* Source - Hidden for direct deposit */}
            {opType !== 'deposit' && (
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">من حساب (المصدر) *</label>
                <div className="flex gap-2">
                  <select 
                    value={opSourceType} 
                    onChange={(e) => setOpSourceType(e.target.value as any)}
                    className="text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-2 focus:outline-none"
                  >
                    <option value="safe">خزينة</option>
                    <option value="bank">بنك</option>
                  </select>
                  <select 
                    value={opSourceId} 
                    onChange={(e) => setOpSourceId(e.target.value)}
                    required
                    className="flex-1 text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-2 focus:outline-none"
                  >
                    <option value="">-- اختر --</option>
                    {opSourceType === 'safe' 
                      ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr} ({s.balance} ر.س)</option>)
                      : banks.map(b => <option key={b.id} value={b.id}>{b.bankName} ({b.balance} ر.س)</option>)
                    }
                  </select>
                </div>
              </div>
            )}

            {/* Destination - Hidden for direct withdraw */}
            {opType !== 'withdraw' && (
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">إلى حساب (الوجهة) *</label>
                <div className="flex gap-2">
                  <select 
                    value={opDestType} 
                    onChange={(e) => setOpDestType(e.target.value as any)}
                    className="text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-2 focus:outline-none"
                  >
                    <option value="bank">بنك</option>
                    <option value="safe">خزينة</option>
                  </select>
                  <select 
                    value={opDestId} 
                    onChange={(e) => setOpDestId(e.target.value)}
                    required
                    className="flex-1 text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-2 focus:outline-none"
                  >
                    <option value="">-- اختر --</option>
                    {opDestType === 'safe' 
                      ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr} ({s.balance} ر.س)</option>)
                      : banks.map(b => <option key={b.id} value={b.id}>{b.bankName} ({b.balance} ر.س)</option>)
                    }
                  </select>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-4xs font-bold text-slate-400">المبلغ المراد ترحيله (ر.س) *</label>
              <input 
                type="number" 
                min="1"
                step="any"
                required
                value={opAmount || ''}
                onChange={(e) => setOpAmount(parseFloat(e.target.value) || 0)}
                className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 font-mono"
              />
            </div>

            {/* Receipt File Upload */}
            <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800/40 pt-4 items-end text-right">
              <div className="space-y-1 text-right">
                <label className="text-4xs font-bold text-slate-400 font-sans block">استيراد ريسيت / إيصال العملية المالية من الكمبيوتر (اختياري)</label>
                <div className="flex items-center justify-start gap-2 bg-[#0b0d16] border border-slate-800 rounded-xl p-2 direction-ltr">
                  <input 
                    type="file" 
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setOpReceiptFilename(file.name);
                        const reader = new FileReader();
                        reader.onload = () => {
                          setOpReceiptBase64(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden" 
                    id="op-receipt-upload"
                  />
                  <label 
                    htmlFor="op-receipt-upload"
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-3xs font-bold rounded-lg cursor-pointer transition-all shrink-0"
                  >
                    اختر ملف الإيصال
                  </label>
                  <span className="text-4xs text-slate-500 font-mono truncate max-w-[250px]">
                    {opReceiptFilename || "لم يتم اختيار ملف بعد"}
                  </span>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] font-bold text-xs py-2.5 rounded-xl cursor-pointer shadow-md"
              >
                اعتماد وترحيل الحركة
              </button>
            </div>

          </form>

          {/* LATEST COMPLETED OPERATIONS LOG TABLE WITH RECEIPT DOWNLOAD */}
          <div className="border-t border-slate-800/60 pt-6 mt-6 space-y-4">
            <h3 className="text-xs font-bold text-white font-sans flex items-center gap-1.5 justify-end">
              <span>سجل العمليات المالية والتحويلات الأخيرة</span>
            </h3>
            
            {customOps.length === 0 ? (
              <p className="text-4xs text-slate-500 font-sans text-center py-6">لا توجد حركات مالية مسجلة يدوياً حتى الآن</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0a0c16]">
                <table className="w-full text-right border-collapse text-3xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-[#08090f]">
                      <th className="py-2.5 px-3">التاريخ</th>
                      <th className="py-2.5 px-3 text-right">نوع العملية</th>
                      <th className="py-2.5 px-3 text-right">من حساب</th>
                      <th className="py-2.5 px-3 text-right">إلى حساب</th>
                      <th className="py-2.5 px-3 text-center">المبلغ</th>
                      <th className="py-2.5 px-3 text-left">مستندات / إيصالات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customOps.map((op) => {
                      const sourceName = op.sourceType
                        ? op.sourceType === 'safe'
                          ? safes.find(s => s.id === op.sourceId)?.nameAr
                          : banks.find(b => b.id === op.sourceId)?.bankName
                        : '-';
                      const destName = op.destType
                        ? op.destType === 'safe'
                          ? safes.find(s => s.id === op.destId)?.nameAr
                          : banks.find(b => b.id === op.destId)?.bankName
                        : '-';
                      
                      const receipt = transactionReceipts[op.id];

                      return (
                        <tr key={op.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 text-slate-300">
                          <td className="py-2.5 px-3 font-mono text-slate-400">{op.date}</td>
                          <td className="py-2.5 px-3 font-bold text-right">
                            {op.type === 'transfer' ? 'تحويل داخلي' : op.type === 'deposit' ? 'إيداع مباشر' : 'سحب مباشر'}
                          </td>
                          <td className="py-2.5 px-3 text-right">{sourceName || '-'}</td>
                          <td className="py-2.5 px-3 text-right">{destName || '-'}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-black text-white">{op.amount.toLocaleString()} ر.س</td>
                          <td className="py-2.5 px-3 text-left">
                            {receipt ? (
                              <a 
                                href={receipt.base64}
                                download={receipt.name}
                                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold underline transition-all cursor-pointer"
                              >
                                <span>تنزيل الريسيت</span>
                              </a>
                            ) : (
                              <span className="text-slate-600">-</span>
                            )}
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

      {activeSubTab === 'vouchers' && (() => {
        const filteredVouchers = vouchers.filter(vch => {
          const customerName = customers.find(c => c.id === vch.contactId)?.nameAr || '';
          const supplierName = suppliers.find(s => s.id === vch.contactId)?.nameAr || '';
          const contactName = vch.contactType === 'customer' ? customerName : supplierName;
          const matchQuery = vchSearch.trim().toLowerCase();
          
          if (!matchQuery) return true;
          
          return (
            vch.number.toLowerCase().includes(matchQuery) ||
            (vch.description || '').toLowerCase().includes(matchQuery) ||
            contactName.toLowerCase().includes(matchQuery) ||
            String(vch.amount).includes(matchQuery) ||
            vch.date.includes(matchQuery)
          );
        });

        return (
          <div className="space-y-4">
            
            {/* Vouchers Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)]">
              <div>
                <h2 className="text-sm font-bold text-white font-sans">سندات القبض والصرف للعملاء والموردين</h2>
                <p className="text-3xs text-slate-500 font-sans mt-0.5">تسجيل سندات قبض من العملاء وسندات دفع للموردين مع ترحيل محاسبي مباشر للخزائن والبنوك</p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                {/* Search Bar */}
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="بحث برقم السند، الوصف، أو الاسم..."
                    value={vchSearch}
                    onChange={(e) => setVchSearch(e.target.value)}
                    className="w-full sm:w-64 bg-[#0b0d16] border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#c5a880] transition-colors font-sans text-right"
                    dir="rtl"
                  />
                </div>

                <button 
                  onClick={() => {
                    setEditingVoucherId(null);
                    setVchType('receipt');
                    setVchContactId('');
                    setVchPaymentMethod('safe');
                    setVchPaymentSourceId(safes[0]?.id || '');
                    setVchAmount(0);
                    setVchDescription('');
                    setVchDate(new Date().toISOString().split('T')[0]);
                    setVchAssociatedRefId('');
                    setShowVoucherModal(true);
                  }}
                  className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4 text-[#08090e]" />
                  <span>إصدار سند مالي جديد</span>
                </button>
              </div>
            </div>

            {/* Vouchers Table */}
            <div className="bg-[#111422] rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-3xs font-bold text-slate-400 bg-[#0c0e1a]/80">
                      <th className="py-3 px-4 font-sans rounded-r-2xl">رقم السند</th>
                      <th className="py-3 px-4 font-sans">التاريخ</th>
                      <th className="py-3 px-4 font-sans">نوع السند</th>
                      <th className="py-3 px-4 font-sans">المستفيد / العميل / المورد</th>
                      <th className="py-3 px-4 font-sans">طريقة الدفع ومستودع النقدية</th>
                      <th className="py-3 px-4 font-sans">البيان والوصف</th>
                      <th className="py-3 px-4 font-sans">المبلغ</th>
                      <th className="py-3 px-4 font-sans text-center rounded-l-2xl">خيارات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredVouchers.length > 0 ? (
                      filteredVouchers.map((vch) => {
                        const customerName = customers.find(c => c.id === vch.contactId)?.nameAr;
                        const supplierName = suppliers.find(s => s.id === vch.contactId)?.nameAr;
                        const contactName = vch.contactType === 'customer' ? customerName : supplierName;

                        const safeName = safes.find(s => s.id === vch.paymentSourceId)?.nameAr;
                        const bankName = banks.find(b => b.id === vch.paymentSourceId)?.bankName;
                        const sourceName = vch.paymentMethod === 'safe' ? safeName : bankName;
                        const receipt = transactionReceipts[vch.id];

                        return (
                          <tr key={vch.id} className="hover:bg-slate-900/40 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#c5a880]">{vch.number}</td>
                            <td className="py-3.5 px-4 font-mono text-slate-400">{vch.date}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold font-sans ${
                                vch.type === 'receipt' 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}>
                                {vch.type === 'receipt' ? 'سند قبض' : 'سند دفع'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-sans text-slate-200 font-medium text-right">
                              {contactName || 'حساب عام / غير محدد'}
                              <span className="text-[10px] text-slate-500 block mt-0.5 text-right">
                                {vch.contactType === 'customer' ? 'عميل' : 'مورد'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-sans text-slate-300">
                              {vch.paymentMethod === 'safe' ? 'خزينة' : 'بنك'}: {sourceName || 'الصندوق الرئيسي'}
                            </td>
                            <td className="py-3.5 px-4 font-sans text-slate-400 max-w-[200px] truncate animate-none text-right" title={vch.description}>
                              {vch.description}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-black text-white">
                              {new Intl.NumberFormat('ar-SA', { style: 'currency', currency: settings.currency }).format(vch.amount)}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                {receipt && (
                                  <a 
                                    href={receipt.base64}
                                    download={receipt.name}
                                    className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all cursor-pointer border border-emerald-500/30"
                                    title={`تنزيل الإيصال: ${receipt.name}`}
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button 
                                  onClick={() => handlePrintVoucher(vch)}
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all cursor-pointer border border-slate-700"
                                  title="طباعة السند"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => {
                                    setEditingVoucherId(vch.id);
                                    setVchType(vch.type);
                                    setVchContactType(vch.contactType);
                                    setVchContactId(vch.contactId);
                                    setVchPaymentMethod(vch.paymentMethod);
                                    setVchPaymentSourceId(vch.paymentSourceId);
                                    setVchAmount(vch.amount);
                                    setVchDescription(vch.description);
                                    setVchDate(vch.date);
                                    setVchAssociatedRefId(vch.associatedRefId || '');
                                    setVchDepositorName(vch.depositorName || '');
                                    setShowVoucherModal(true);
                                  }}
                                  className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg transition-all cursor-pointer border border-amber-500/30"
                                  title="تعديل السند"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => onDeleteVoucher(vch.id)}
                                  className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-all cursor-pointer border border-rose-500/30"
                                  title="حذف السند"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-500 font-sans">
                          لا توجد سندات مالية صادرة حتى الآن. انقر على إصدار سند مالي جديد للبدء.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* VOUCHER FORM MODAL */}
      {showVoucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative text-right">
            <button 
              onClick={() => {
                setShowVoucherModal(false);
                setEditingVoucherId(null);
              }}
              className="absolute top-4 left-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <FileCheck2 className="w-4 h-4 text-[#c5a880]" />
              <span>
                {editingVoucherId 
                  ? `تعديل السند المالي رقم ${vouchers.find(v => v.id === editingVoucherId)?.number}` 
                  : 'إصدار سند مالي جديد'}
              </span>
            </h3>

            <form onSubmit={handleCreateVoucher} className="space-y-4">
              
              {/* Type Toggle */}
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400 font-sans">نوع السند المالي *</label>
                <div className="flex gap-4 p-2 bg-[#0b0d16] border border-slate-800 rounded-xl">
                  <label className="flex items-center gap-2 text-xs text-slate-300 font-sans cursor-pointer">
                    <input 
                      type="radio" 
                      name="vchType" 
                      value="receipt"
                      checked={vchType === 'receipt'}
                      onChange={() => {
                        setVchType('receipt');
                        setVchContactType('customer');
                        setVchContactId('');
                        setVchAssociatedRefId('');
                      }}
                      className="text-[#c5a880] focus:ring-[#c5a880] cursor-pointer"
                    />
                    سند قبض (Receipt Voucher)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 font-sans cursor-pointer">
                    <input 
                      type="radio" 
                      name="vchType" 
                      value="payment"
                      checked={vchType === 'payment'}
                      onChange={() => {
                        setVchType('payment');
                        setVchContactType('supplier');
                        setVchContactId('');
                        setVchAssociatedRefId('');
                      }}
                      className="text-[#c5a880] focus:ring-[#c5a880] cursor-pointer"
                    />
                    سند دفع (Payment Voucher)
                  </label>
                </div>
              </div>

              {/* Dynamic Contact Category Selector */}
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400 font-sans block">نوع الطرف المستهدف / Target Party Type *</label>
                <div className="flex gap-4 p-2.5 bg-[#0b0d16] rounded-xl border border-slate-800">
                  <label className="flex items-center gap-2 text-xs text-slate-300 font-sans cursor-pointer">
                    <input 
                      type="radio" 
                      name="vchContactType" 
                      value="customer"
                      checked={vchContactType === 'customer'}
                      onChange={() => {
                        setVchContactType('customer');
                        setVchContactId('');
                        setVchAssociatedRefId('');
                      }}
                      className="text-[#c5a880] focus:ring-[#c5a880] cursor-pointer"
                    />
                    عميل (Customer)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 font-sans cursor-pointer">
                    <input 
                      type="radio" 
                      name="vchContactType" 
                      value="supplier"
                      checked={vchContactType === 'supplier'}
                      onChange={() => {
                        setVchContactType('supplier');
                        setVchContactId('');
                        setVchAssociatedRefId('');
                      }}
                      className="text-[#c5a880] focus:ring-[#c5a880] cursor-pointer"
                    />
                    مورد (Supplier)
                  </label>
                </div>
              </div>

              {/* Contact Selector */}
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400 font-sans">
                  {vchContactType === 'customer' ? 'العميل المالي المستهدف *' : 'المورد المالي المستهدف *'}
                </label>
                <select 
                  required
                  value={vchContactId}
                  onChange={(e) => {
                    setVchContactId(e.target.value);
                    setVchAssociatedRefId(''); // Reset linked invoice/expense
                  }}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="">-- اختر --</option>
                  {vchContactType === 'customer' ? (
                    customers.map(c => (
                      <option key={c.id} value={c.id}>{c.nameAr} (الرصيد: {c.balance} ر.س)</option>
                    ))
                  ) : (
                    suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.nameAr} (الرصيد: {s.balance} ر.س)</option>
                    ))
                  )}
                </select>
              </div>

              {/* Optional Linked Invoice or Expense */}
              {vchContactId && (
                ((vchType === 'receipt' && vchContactType === 'customer') || (vchType === 'payment' && vchContactType === 'supplier'))
              ) && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-4xs font-bold text-slate-400 font-sans">
                    {vchType === 'receipt' ? 'ربط بفاتورة مبيعات معلقة (اختياري)' : 'ربط بمصروف معلق (اختياري)'}
                  </label>
                  <select 
                    value={vchAssociatedRefId}
                    onChange={(e) => {
                      setVchAssociatedRefId(e.target.value);
                      if (e.target.value) {
                        // Autofill amount with outstanding balance
                        if (vchType === 'receipt') {
                          const inv = invoices.find(i => i.id === e.target.value);
                          if (inv) setVchAmount(inv.total);
                        } else {
                          const exp = expenses.find(ex => ex.id === e.target.value);
                          if (exp) setVchAmount(exp.total);
                        }
                      }
                    }}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    <option value="">-- دفعة عامة على الحساب (غير مربوطة بفاتورة محددة) --</option>
                    {vchType === 'receipt' ? (
                      invoices
                        .filter(i => i.customerId === vchContactId && i.status !== 'paid')
                        .map(i => (
                          <option key={i.id} value={i.id}>{i.number} (تاريخ: {i.date} - القيمة: {i.total} ر.س)</option>
                        ))
                    ) : (
                      expenses
                        .filter(ex => ex.supplierId === vchContactId && ex.status !== 'paid')
                        .map(ex => (
                          <option key={ex.id} value={ex.id}>{ex.number} (تاريخ: {ex.date} - القيمة: {ex.total} ر.س)</option>
                        ))
                    )}
                  </select>
                </div>
              )}

              {/* Payment Method Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans">مستودع النقدية (طريقة الدفع) *</label>
                  <select 
                    value={vchPaymentMethod}
                    onChange={(e) => {
                      const method = e.target.value as 'safe' | 'bank';
                      setVchPaymentMethod(method);
                      setVchPaymentSourceId(method === 'safe' ? (safes[0]?.id || '') : (banks[0]?.id || ''));
                    }}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    <option value="safe">خزينة نقدية (Safe)</option>
                    <option value="bank">حساب بنكي جاري (Bank)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans">اختر الخزينة / الحساب البنكي *</label>
                  <select 
                    value={vchPaymentSourceId}
                    onChange={(e) => setVchPaymentSourceId(e.target.value)}
                    required
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    {vchPaymentMethod === 'safe' ? (
                      safes.map(s => <option key={s.id} value={s.id}>{s.nameAr} (رصيد: {s.balance} ر.س)</option>)
                    ) : (
                      banks.map(b => <option key={b.id} value={b.id}>{b.bankName} (رصيد: {b.balance} ر.س)</option>)
                    )}
                  </select>
                </div>
              </div>

              {/* Amount and Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans">قيمة السند (ر.س) *</label>
                  <input 
                    type="number" 
                    required
                    min="0.01"
                    step="0.01"
                    value={vchAmount || ''}
                    onChange={(e) => setVchAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 font-mono text-left focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans">التاريخ *</label>
                  <input 
                    type="date" 
                    required
                    value={vchDate}
                    onChange={(e) => setVchDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 font-mono text-right focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              {vchPaymentMethod === 'bank' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-4xs font-bold text-slate-400 font-sans">اسم المودع / Depositor Name *</label>
                  <input 
                    type="text" 
                    required={vchType === 'receipt'}
                    value={vchDepositorName}
                    onChange={(e) => setVchDepositorName(e.target.value)}
                    placeholder="اسم الشخص أو الجهة التي قامت بالإيداع البنكي..."
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none font-sans"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400 font-sans">بيان ووصف السند تفصيلياً *</label>
                <textarea 
                  required
                  rows={2}
                  value={vchDescription}
                  onChange={(e) => setVchDescription(e.target.value)}
                  placeholder="اكتب تفاصيل الدفعة أو التحصيل..."
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>

              {/* Receipt File Upload */}
              <div className="space-y-1 text-right">
                <label className="text-4xs font-bold text-slate-400 font-sans block">استيراد ريسيت / إيصال الدفع من الكمبيوتر (اختياري)</label>
                <div className="flex items-center justify-start gap-2 bg-[#0b0d16] border border-slate-800 rounded-xl p-2 direction-ltr">
                  <input 
                    type="file" 
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setVchReceiptFilename(file.name);
                        const reader = new FileReader();
                        reader.onload = () => {
                          setVchReceiptBase64(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden" 
                    id="vch-receipt-upload"
                  />
                  <label 
                    htmlFor="vch-receipt-upload"
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-3xs font-bold rounded-lg cursor-pointer transition-all shrink-0"
                  >
                    اختر ملف الإيصال
                  </label>
                  <span className="text-4xs text-slate-500 font-mono truncate max-w-[200px]">
                    {vchReceiptFilename || "لم يتم اختيار ملف بعد"}
                  </span>
                </div>
              </div>

              {/* Submit */}
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] font-bold text-xs py-3 rounded-xl cursor-pointer shadow-md transition-all mt-2"
              >
                {editingVoucherId ? 'حفظ التعديلات وإعادة ترحيل السند' : 'حفظ وإصدار السند مالي وترحيله تلقائياً'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE VOUCHER DIALOG */}
      {activePrintVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-8 shadow-2xl relative text-right text-slate-900 border border-slate-200">
            
            {/* Action Buttons (Non-Printable) */}
            <div className="absolute top-4 left-4 flex gap-2 print:hidden">
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة السند</span>
              </button>
              <button 
                onClick={() => setActivePrintVoucher(null)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            {/* Printable Area */}
            <div className="space-y-6 pt-4">
              
              {/* Receipt Header */}
              <div className="flex justify-between items-center border-b-2 border-[#c5a880] pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-800 font-sans">{settings.companyNameAr || 'شركة تكنولوجيا المستقبل'}</h2>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5">قسم الشؤون المالية والحسابات العامة</p>
                </div>
                <div className="text-center">
                  <span className="text-lg font-bold bg-[#c5a880]/10 text-[#a4865d] px-4 py-1.5 rounded-full font-sans border border-[#c5a880]/20">
                    {activePrintVoucher.type === 'receipt' ? 'سند قبض رسمي' : 'سند دفع رسمي'}
                  </span>
                </div>
                <div className="text-left font-mono text-xs text-slate-500">
                  <div>رقم السند: <span className="font-bold text-slate-800">{activePrintVoucher.number}</span></div>
                  <div>التاريخ: <span className="font-bold text-slate-800">{activePrintVoucher.date}</span></div>
                </div>
              </div>

              {/* Receipt Details Box */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 font-sans text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block mb-1">الجهة المعنية / الطرف الآخر:</span>
                    <span className="font-bold text-slate-800 text-sm">
                      {activePrintVoucher.contactType === 'customer' 
                        ? (customers.find(c => c.id === activePrintVoucher.contactId)?.nameAr || 'حساب عام / عميل')
                        : (suppliers.find(s => s.id === activePrintVoucher.contactId)?.nameAr || 'حساب عام / مورد')
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">طريقة الإيداع / الصرف المالي:</span>
                    <span className="font-bold text-slate-800">
                      {activePrintVoucher.paymentMethod === 'safe' ? 'خزينة نقدية' : 'حساب بنكي جاري'}: {
                        activePrintVoucher.paymentMethod === 'safe'
                          ? (safes.find(s => s.id === activePrintVoucher.paymentSourceId)?.nameAr || 'الصندوق الرئيسي')
                          : (banks.find(b => b.id === activePrintVoucher.paymentSourceId)?.bankName || 'البنك الرئيسي')
                      }
                    </span>
                  </div>
                  {activePrintVoucher.depositorName && (
                    <div className="sm:col-span-2 border-t border-slate-100 pt-2">
                      <span className="text-slate-400 block mb-1">اسم المودع:</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {activePrintVoucher.depositorName}
                      </span>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-200/60 pt-3">
                  <span className="text-slate-400 block mb-1">بيان ووصف السند المالي:</span>
                  <span className="text-slate-800 leading-relaxed block font-medium">
                    {activePrintVoucher.description}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200/60 pt-3 items-center">
                  <div>
                    <span className="text-slate-400 block mb-1">القيمة الإجمالية الصافية:</span>
                    <span className="text-base font-black text-[#c5a880] font-mono">
                      {new Intl.NumberFormat('ar-SA', { style: 'currency', currency: settings.currency }).format(activePrintVoucher.amount)}
                    </span>
                  </div>
                  <div className="bg-slate-200/60 px-3 py-1.5 rounded-lg text-center border border-slate-300/40">
                    <span className="text-slate-500 font-sans block text-[10px]">حالة الترحيل المحاسبي</span>
                    <span className="text-[#34d399] font-black text-xs font-sans">✓ تم الاعتماد والترحيل بدفتر الأستاذ العام تلقائياً</span>
                  </div>
                </div>

              </div>

              {/* Signature section */}
              <div className="grid grid-cols-3 gap-4 pt-8 text-center text-xs font-sans">
                <div className="space-y-12">
                  <span className="text-slate-400">توقيع المستلم / الدافع</span>
                  <div className="border-b border-dashed border-slate-300 w-3/4 mx-auto"></div>
                </div>
                <div className="space-y-12">
                  <span className="text-slate-400">توقيع أمين الصندوق</span>
                  <div className="border-b border-dashed border-slate-300 w-3/4 mx-auto"></div>
                </div>
                <div className="space-y-12">
                  <span className="text-slate-400">اعتماد الإدارة المالية</span>
                  <div className="border-b border-dashed border-slate-300 w-3/4 mx-auto"></div>
                </div>
              </div>

              {/* Printable Note footer */}
              <div className="text-center text-[10px] text-slate-400 pt-6 border-t border-slate-100">
                هذا المستند معتمد محاسبياً ونظامياً وصادر من النظام المحاسبي المتكامل لشركة {settings.companyNameAr || 'المستقبل'}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* SAFE MODAL */}
      {showSafeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Coins className="w-4 h-4 text-[#c5a880]" />
              <span>إضافة خزينة فرعية جديدة</span>
            </h3>

            <form onSubmit={handleCreateSafe} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">كود الخزينة *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: SAFE-JED-02"
                  value={safeCode}
                  onChange={(e) => setSafeCode(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اسم الخزينة بالعربية *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: خزينة فرع جدة للمبيعات"
                  value={safeNameAr}
                  onChange={(e) => setSafeNameAr(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية</label>
                <input 
                  type="text" 
                  placeholder="e.g. Jeddah Sales Safe"
                  value={safeNameEn}
                  onChange={(e) => setSafeNameEn(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الرصيد الافتتاحي (ر.س)</label>
                <input 
                  type="number" 
                  step="any"
                  value={safeInitialBal || ''}
                  onChange={(e) => setSafeInitialBal(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ وتفعيل الخزينة
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowSafeModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANK MODAL */}
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Building2 className="w-4 h-4 text-emerald-500" />
              <span>إضافة حساب بنكي جاري جديد</span>
            </h3>

            <form onSubmit={handleCreateBank} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اسم البنك والتصنيف *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: البنك العربي الوطني"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">رقم الحساب الجاري *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="أدخل رقم الحساب الجاري..."
                  value={bankAccNo}
                  onChange={(e) => setBankAccNo(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الآيبان (IBAN) *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="SA..."
                  value={bankIban}
                  onChange={(e) => setBankIban(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الرصيد الجاري الحالي (ر.س)</label>
                <input 
                  type="number" 
                  step="any"
                  value={bankInitialBal || ''}
                  onChange={(e) => setBankInitialBal(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ الحساب البنكي
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowBankModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SAFE MODAL */}
      {editingSafe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Coins className="w-4 h-4 text-[#c5a880]" />
              <span>تعديل بيانات الخزينة الفرعية</span>
            </h3>

            <form onSubmit={handleUpdateSafeSubmit} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">كود الخزينة *</label>
                <input 
                  type="text" 
                  required 
                  value={editSafeCode}
                  onChange={(e) => setEditSafeCode(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اسم الخزينة بالعربية *</label>
                <input 
                  type="text" 
                  required 
                  value={editSafeNameAr}
                  onChange={(e) => setEditSafeNameAr(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية</label>
                <input 
                  type="text" 
                  value={editSafeNameEn}
                  onChange={(e) => setEditSafeNameEn(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الرصيد الحالي (ر.س)</label>
                <input 
                  type="number" 
                  step="any"
                  value={editSafeBalance}
                  onChange={(e) => setEditSafeBalance(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ التعديلات
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingSafe(null)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BANK MODAL */}
      {editingBank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Building2 className="w-4 h-4 text-emerald-500" />
              <span>تعديل بيانات الحساب البنكي الجاري</span>
            </h3>

            <form onSubmit={handleUpdateBankSubmit} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اسم البنك والتصنيف *</label>
                <input 
                  type="text" 
                  required 
                  value={editBankName}
                  onChange={(e) => setEditBankName(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">رقم الحساب الجاري *</label>
                <input 
                  type="text" 
                  required 
                  value={editBankAccNo}
                  onChange={(e) => setEditBankAccNo(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الآيبان (IBAN) *</label>
                <input 
                  type="text" 
                  required 
                  value={editBankIban}
                  onChange={(e) => setEditBankIban(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الرصيد الجاري الحالي (ر.س)</label>
                <input 
                  type="number" 
                  step="any"
                  value={editBankBalance}
                  onChange={(e) => setEditBankBalance(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ التعديلات
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingBank(null)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHEQUE MODAL */}
      {showChequeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <FileCheck2 className="w-4 h-4 text-[#c5a880]" />
              <span>إثبات ورقة شيك تجاري جديدة</span>
            </h3>

            <form onSubmit={handleCreateCheque} className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">رقم ورقة الشيك *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: CHQ-9902"
                    value={chqNo}
                    onChange={(e) => setChqNo(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">نوع الشيك ورتبته *</label>
                  <select 
                    value={chqType}
                    onChange={(e) => setChqType(e.target.value as any)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="incoming">شيك وارد (محصل من عميل)</option>
                    <option value="outgoing">شيك صادر (مدفوع لمورد)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">البنك المسحوب عليه الشيك *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: مصرف الراجحي"
                  value={chqBank}
                  onChange={(e) => setChqBank(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">تاريخ الاستحقاق والصرف *</label>
                  <input 
                    type="date" 
                    required 
                    value={chqDueDate}
                    onChange={(e) => setChqDueDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">مبلغ الشيك الصافي (ر.س) *</label>
                  <input 
                    type="number" 
                    step="any"
                    required 
                    value={chqAmount || ''}
                    onChange={(e) => setChqAmount(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  إثبات الشيك في السجلات
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowChequeModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ACCOUNT STATEMENT MODAL (كشف حركة الحساب) */}
      {selectedAccountStatement && (() => {
        // Gather and compile movements
        const movements: {
          id: string;
          date: string;
          type: string;
          description: string;
          inflow: number;
          outflow: number;
          receipt?: { base64: string; name: string };
        }[] = [];

        // 1. Vouchers
        vouchers.forEach(vch => {
          if (vch.paymentMethod === selectedAccountStatement.type && vch.paymentSourceId === selectedAccountStatement.id) {
            const contactName = vch.contactType === 'customer' 
              ? customers.find(c => c.id === vch.contactId)?.nameAr 
              : suppliers.find(s => s.id === vch.contactId)?.nameAr;
            
            const desc = contactName ? `${vch.description} (${contactName})` : vch.description;
            movements.push({
              id: vch.id,
              date: vch.date,
              type: vch.type === 'receipt' ? 'سند قبض' : 'سند دفع',
              description: desc,
              inflow: vch.type === 'receipt' ? vch.amount : 0,
              outflow: vch.type === 'payment' ? vch.amount : 0,
              receipt: transactionReceipts[vch.id]
            });
          }
        });

        // 2. Custom Ops
        customOps.forEach(op => {
          if (op.sourceType === selectedAccountStatement.type && op.sourceId === selectedAccountStatement.id) {
            const destName = op.destType === 'safe'
              ? safes.find(s => s.id === op.destId)?.nameAr
              : banks.find(b => b.id === op.destId)?.bankName;
            movements.push({
              id: op.id,
              date: op.date,
              type: op.type === 'transfer' ? 'تحويل صادر' : 'سحب نقدي مباشر',
              description: op.type === 'transfer' ? `تحويل داخلي صادر إلى: ${destName}` : 'عملية سحب نقدي مباشر من الحساب',
              inflow: 0,
              outflow: op.amount,
              receipt: transactionReceipts[op.id]
            });
          }
          if (op.destType === selectedAccountStatement.type && op.destId === selectedAccountStatement.id) {
            const sourceName = op.sourceType === 'safe'
              ? safes.find(s => s.id === op.sourceId)?.nameAr
              : banks.find(b => b.id === op.sourceId)?.bankName;
            movements.push({
              id: op.id,
              date: op.date,
              type: op.type === 'transfer' ? 'تحويل وارد' : 'إيداع مباشر',
              description: op.type === 'transfer' ? `تحويل داخلي وارد من: ${sourceName}` : 'عملية إيداع نقدي مباشر بالحساب',
              inflow: op.amount,
              outflow: 0,
              receipt: transactionReceipts[op.id]
            });
          }
        });

        // Sort ascending by date to compute precise running balance
        const sortedAsc = [...movements].sort((a, b) => a.date.localeCompare(b.date));
        let runningBal = 0;
        const movementsWithBalance = sortedAsc.map(m => {
          runningBal = runningBal + m.inflow - m.outflow;
          return { ...m, runningBalance: runningBal };
        });

        // Filter by Date Range
        const filtered = movementsWithBalance.filter(m => {
          if (stmtStartDate && m.date < stmtStartDate) return false;
          if (stmtEndDate && m.date > stmtEndDate) return false;
          return true;
        });

        // Reverse to show newest first for table representation
        const displayMovements = [...filtered].reverse();

        // Calculate summary statistics
        const totalInflows = filtered.reduce((sum, m) => sum + m.inflow, 0);
        const totalOutflows = filtered.reduce((sum, m) => sum + m.outflow, 0);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
            <div className="w-full max-w-4xl bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl text-right flex flex-col max-h-[90vh]">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4 shrink-0">
                <button 
                  onClick={() => {
                    setSelectedAccountStatement(null);
                    setStmtStartDate('');
                    setStmtEndDate('');
                  }}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer"
                >
                  <XCircle className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#c5a880]/10 text-[#c5a880] rounded-lg">
                    <FileCheck2 className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-xs font-black text-white font-sans">
                      كشف حركات الحساب التفصيلي: {selectedAccountStatement.name}
                    </h3>
                    <span className="text-4xs text-slate-500 font-sans block mt-0.5">
                      حركات الصندوق وحسابات البنوك مع رصيد تراكمي تفصيلي
                    </span>
                  </div>
                </div>
              </div>

              {/* Date Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#0a0c16]/50 p-3 rounded-2xl border border-slate-800/60 mb-4 shrink-0 items-end">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans block text-right">تاريخ نهاية الكشف</label>
                  <input 
                    type="date"
                    value={stmtEndDate}
                    onChange={(e) => setStmtEndDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-right focus:outline-none focus:border-[#c5a880]/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400 font-sans block text-right">تاريخ بداية الكشف</label>
                  <input 
                    type="date"
                    value={stmtStartDate}
                    onChange={(e) => setStmtStartDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-right focus:outline-none focus:border-[#c5a880]/50"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setStmtStartDate('');
                      setStmtEndDate('');
                    }}
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-3xs font-bold transition-all cursor-pointer"
                  >
                    تصفير الفلتر
                  </button>
                </div>
              </div>

              {/* Account Quick Stats Summary */}
              <div className="grid grid-cols-3 gap-4 mb-4 shrink-0 text-right">
                <div className="bg-[#0b0d16] p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <span className="text-4xs font-bold text-slate-500 font-sans block">صافي الحركة في الكشف</span>
                  <span className={`text-xs font-bold font-mono ${(totalInflows - totalOutflows) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {(totalInflows - totalOutflows).toLocaleString()} {currencyLabel}
                  </span>
                </div>
                <div className="bg-[#0b0d16] p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <span className="text-4xs font-bold text-slate-500 font-sans block">إجمالي المصاريف / الصادر</span>
                  <span className="text-xs font-bold font-mono text-rose-400">
                    {totalOutflows.toLocaleString()} {currencyLabel}
                  </span>
                </div>
                <div className="bg-[#0b0d16] p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <span className="text-4xs font-bold text-slate-500 font-sans block">إجمالي المقبوضات / الوارد</span>
                  <span className="text-xs font-bold font-mono text-emerald-400">
                    {totalInflows.toLocaleString()} {currencyLabel}
                  </span>
                </div>
              </div>

              {/* Transactions Table Scroll Area */}
              <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-800 bg-[#0a0c16]/30">
                <table className="w-full text-right border-collapse text-3xs">
                  <thead className="sticky top-0 bg-[#0d0f1b] z-10 shadow-sm border-b border-slate-800 text-slate-400 font-bold">
                    <tr>
                      <th className="py-2.5 px-3">التاريخ</th>
                      <th className="py-2.5 px-3 text-right">نوع الحركة</th>
                      <th className="py-2.5 px-3 text-right">البيان والتوضيح</th>
                      <th className="py-2.5 px-3 text-center text-emerald-400">مدين / وارد (+)</th>
                      <th className="py-2.5 px-3 text-center text-rose-400">دائن / صادر (-)</th>
                      <th className="py-2.5 px-3 text-center">الرصيد التراكمي</th>
                      <th className="py-2.5 px-3 text-left">مرفق</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayMovements.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500 font-sans">
                          لا توجد حركات مالية مسجلة في هذه الفترة المحددة
                        </td>
                      </tr>
                    ) : (
                      displayMovements.map((m) => (
                        <tr key={m.id} className="border-b border-slate-800/40 hover:bg-slate-800/15 text-slate-300">
                          <td className="py-2.5 px-3 font-mono text-slate-400">{m.date}</td>
                          <td className="py-2.5 px-3 font-bold text-right text-slate-200">{m.type}</td>
                          <td className="py-2.5 px-3 text-slate-400 text-right font-sans">{m.description}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                            {m.inflow > 0 ? `+${m.inflow.toLocaleString()}` : '-'}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-rose-400">
                            {m.outflow > 0 ? `-${m.outflow.toLocaleString()}` : '-'}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-black text-white">
                            {m.runningBalance.toLocaleString()} {currencyLabel}
                          </td>
                          <td className="py-2.5 px-3 text-left">
                            {m.receipt ? (
                              <a 
                                href={m.receipt.base64}
                                download={m.receipt.name}
                                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold underline transition-all cursor-pointer"
                              >
                                <span>تنزيل الريسيت</span>
                              </a>
                            ) : (
                              <span className="text-slate-600">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-800/80 mt-4 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (!printWindow) {
                      alert("الرجاء السماح بالنوافذ المنبثقة لطباعة كشف الحساب");
                      return;
                    }

                    const tableRows = displayMovements.map(m => `
                      <tr>
                        <td style="border: 1px solid #ddd; padding: 8px; text-align: center; font-family: monospace;">${m.date}</td>
                        <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">${m.type}</td>
                        <td style="border: 1px solid #ddd; padding: 8px;">${m.description}</td>
                        <td style="border: 1px solid #ddd; padding: 8px; text-align: center; color: #10b981; font-weight: bold; font-family: monospace;">${m.inflow > 0 ? `+${m.inflow.toLocaleString()}` : '-'}</td>
                        <td style="border: 1px solid #ddd; padding: 8px; text-align: center; color: #ef4444; font-weight: bold; font-family: monospace;">${m.outflow > 0 ? `-${m.outflow.toLocaleString()}` : '-'}</td>
                        <td style="border: 1px solid #ddd; padding: 8px; text-align: left; font-weight: bold; font-family: monospace;">${m.runningBalance.toLocaleString()} ${currencyLabel}</td>
                      </tr>
                    `).join('');

                    printWindow.document.write(`
                      <html dir="rtl">
                      <head>
                        <title>كشف حساب - ${selectedAccountStatement.name}</title>
                        <style>
                          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #111; }
                          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 15px; }
                          .header h1 { margin: 0; font-size: 22px; }
                          .header p { margin: 5px 0 0 0; font-size: 13px; color: #666; }
                          .summary { display: grid; grid-template-cols: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
                          .summary-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; text-align: center; background: #fafafa; }
                          .summary-card h3 { margin: 0 0 8px 0; font-size: 11px; color: #555; text-transform: uppercase; }
                          .summary-card p { margin: 0; font-size: 16px; font-weight: bold; }
                          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
                          th { background: #f4f5f7; border: 1px solid #bbb; padding: 10px; text-align: center; font-weight: bold; }
                          td { border: 1px solid #ddd; padding: 10px; }
                          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #888; border-top: 1px solid #eee; padding-top: 15px; }
                          @media print {
                            body { padding: 0; }
                          }
                        </style>
                      </head>
                      <body>
                        <div class="header">
                          <h1>كشف حركات الحساب التفصيلي</h1>
                          <p>الحساب: <strong>${selectedAccountStatement.name}</strong> (${selectedAccountStatement.type === 'safe' ? 'خزينة نقداً' : 'حساب بنكي'})</p>
                          <p>الفترة المحددة: من ${stmtStartDate || 'البداية'} إلى ${stmtEndDate || 'اليوم'}</p>
                          <p style="font-size: 10px; color: #999; margin-top: 5px;">تاريخ الطباعة: ${new Date().toLocaleString('ar-SA')}</p>
                        </div>

                        <div class="summary">
                          <div class="summary-card" style="border-right: 4px solid #10b981;">
                            <h3>إجمالي الوارد (مدين)</h3>
                            <p style="color: #10b981;">\${totalInflows.toLocaleString()} ${currencyLabel}</p>
                          </div>
                          <div class="summary-card" style="border-right: 4px solid #ef4444;">
                            <h3>إجمالي الصادر (دائن)</h3>
                            <p style="color: #ef4444;">\${totalOutflows.toLocaleString()} ${currencyLabel}</p>
                          </div>
                          <div class="summary-card" style="border-right: 4px solid #3b82f6;">
                            <h3>صافي حركة الفترة</h3>
                            <p style="color: \${(totalInflows - totalOutflows) >= 0 ? '#10b981' : '#ef4444'}; font-weight: bold;">
                              \${(totalInflows - totalOutflows).toLocaleString()} ${currencyLabel}
                            </p>
                          </div>
                        </div>

                        <table>
                          <thead>
                            <tr>
                              <th>التاريخ</th>
                              <th>نوع الحركة</th>
                              <th>البيان والتوضيح</th>
                              <th>الوارد (+)</th>
                              <th>الصادر (-)</th>
                              <th>الرصيد التراكمي</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${tableRows || '<tr><td colspan="6" style="text-align: center; padding: 20px;">لا توجد حركات مالية مسجلة للفترة المحددة</td></tr>'}
                          </tbody>
                        </table>

                        <div class="footer">
                          <p>نظام الفاتورة المحاسبي المتكامل - شركة ومستودعات التوزيع العامة</p>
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
                  }}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة كشف الحساب</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAccountStatement(null);
                    setStmtStartDate('');
                    setStmtEndDate('');
                  }}
                  className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  إغلاق الكشف
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
