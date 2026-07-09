import React, { useState } from "react";
import { PurchaseInvoice, InvoiceStatus, InvoiceType, Supplier, Customer, Settings, InvoiceItem, Safe, BankAccount, Product } from "../types";
import { formatLocalizedNumber, formatDigits } from "../utils/numberFormatter";
import { FileText, Plus, Search, Trash2, Printer, X, Eye, CheckCircle2, AlertTriangle, HelpCircle, PackageSearch, Edit } from "lucide-react";

interface PurchaseInvoicesProps {
  purchaseInvoices: PurchaseInvoice[];
  suppliers: Supplier[];
  customers?: Customer[];
  settings: Settings;
  safes: Safe[];
  banks: BankAccount[];
  products: Product[];
  onAddPurchaseInvoice: (invoice: PurchaseInvoice) => void;
  onUpdatePurchaseInvoice?: (invoice: PurchaseInvoice) => void;
  onUpdatePurchaseInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  onDeletePurchaseInvoice: (id: string) => void;
  onAddSupplier: (supplier: Supplier) => void;
  initialSelectedId?: string;
}

export default function PurchaseInvoices({
  purchaseInvoices,
  suppliers,
  customers = [],
  settings,
  safes,
  banks,
  products,
  onAddPurchaseInvoice,
  onUpdatePurchaseInvoice,
  onUpdatePurchaseInvoiceStatus,
  onDeletePurchaseInvoice,
  onAddSupplier,
  initialSelectedId
}: PurchaseInvoicesProps) {
  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInvoice, setSelectedInvoice] = useState<PurchaseInvoice | null>(null);

  React.useEffect(() => {
    if (initialSelectedId) {
      const found = purchaseInvoices.find(inv => inv.id === initialSelectedId);
      if (found) {
        setSelectedInvoice(found);
      }
    }
  }, [initialSelectedId, purchaseInvoices]);
  
  // Create Invoice Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<PurchaseInvoice | null>(null);
  const [invoiceType, setInvoiceType] = useState<InvoiceType>("simplified");
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || "");
  const [dueDateDays, setDueDateDays] = useState(30);
  const [paymentTerm, setPaymentTerm] = useState<'immediate' | 'credit'>('credit');
  const [paymentMethod, setPaymentMethod] = useState<'safe' | 'bank'>('safe');
  const [paymentSourceId, setPaymentSourceId] = useState('');
  const [notes, setNotes] = useState("");
  const [isTaxable, setIsTaxable] = useState<boolean>(false);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [invoiceItems, setInvoiceItems] = useState<Partial<InvoiceItem>[]>([
    { id: "1", name: "", quantity: 1, price: 0, vatRate: 0, vatAmount: 0, total: 0 }
  ]);
  const [loadingType, setLoadingType] = useState<'site' | 'delivered'>('site');
  const [freight, setFreight] = useState<number>(0);
  const [contractorId, setContractorId] = useState<string>("");
  const [freightCustomerId, setFreightCustomerId] = useState<string>("");
  const [destination, setDestination] = useState<string>("");
  const [isDeliveredDirect, setIsDeliveredDirect] = useState<boolean>(false);
  const [deliveredDirectNote, setDeliveredDirectNote] = useState<string>("");

  const handleTaxableToggle = (taxable: boolean) => {
    setIsTaxable(taxable);
    const rate = taxable ? ((settings.taxRate ?? 15) / 100) : 0;
    const updated = invoiceItems.map(item => {
      const subtotal = (item.quantity || 1) * (item.price || 0);
      const vatAmount = subtotal * rate;
      return {
        ...item,
        vatRate: rate,
        vatAmount: vatAmount,
        total: subtotal + vatAmount
      };
    });
    setInvoiceItems(updated);
  };

  const handleEditClick = (inv: PurchaseInvoice) => {
    setEditingInvoice(inv);
    setSelectedSupplierId(inv.supplierId);
    setInvoiceType(inv.type);
    setPaymentTerm(inv.paymentTerm);
    setPaymentMethod(inv.paymentMethod || 'safe');
    setPaymentSourceId(inv.paymentSourceId || '');
    setNotes(inv.notes || "");
    setInvoiceItems(inv.items);
    setDiscountPercent(inv.discountPercent || 0);
    setLoadingType(inv.loadingType || 'site');
    setFreight(inv.freight || 0);
    setContractorId(inv.contractorId || '');
    setFreightCustomerId(inv.freightCustomerId || '');
    setDestination(inv.destination || '');
    setIsDeliveredDirect(inv.isDeliveredDirect || false);
    setDeliveredDirectNote(inv.deliveredDirectNote || '');
    
    // Set isTaxable based on whether invoice has any VAT rate/amount > 0
    const hasTax = inv.vatTotal > 0 || inv.items.some(it => (it.vatRate || 0) > 0);
    setIsTaxable(hasTax);
    
    setIsCreateModalOpen(true);
  };

  // Supplier Inline Add State
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [newSuppNameAr, setNewSuppNameAr] = useState("");
  const [newSuppNameEn, setNewSuppNameEn] = useState("");
  const [newSuppPhone, setNewSuppPhone] = useState("");
  const [newSuppEmail, setNewSuppEmail] = useState("");
  const [newSuppVat, setNewSuppVat] = useState("");
  const [newSuppCompany, setNewSuppCompany] = useState("");

  // Product Search State
  const [isProductSearchOpen, setIsProductSearchOpen] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [activeItemIndexForProductSearch, setActiveItemIndexForProductSearch] = useState<number | null>(null);

  const handleSelectProductForInvoice = (product: Product, priceToUse: number) => {
    if (activeItemIndexForProductSearch === null) return;
    const items = [...invoiceItems];
    const item = { ...items[activeItemIndexForProductSearch] };
    
    item.name = product.nameAr;
    item.price = priceToUse;
    item.id = product.id;
    if (product.baseUnit) {
      item.unit = product.baseUnit;
    }

    const { vatAmount, total } = calculateRowTotal(
      item.quantity || 1,
      item.price || 0,
      item.vatRate || 0.15
    );
    item.vatAmount = vatAmount;
    item.total = total;

    items[activeItemIndexForProductSearch] = item;
    setInvoiceItems(items);
    
    setIsProductSearchOpen(false);
    setActiveItemIndexForProductSearch(null);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    const formatted = formatLocalizedNumber(amount, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${formatted} ${settings.currency === 'SAR' ? 'ر.س' : settings.currency}`;
  };

  // Filtered Invoices
  const filteredInvoices = purchaseInvoices.filter(inv => {
    const supplier = suppliers.find(s => s.id === inv.supplierId);
    const matchesSearch = 
      inv.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier?.nameAr || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier?.nameEn || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate row total
  const calculateRowTotal = (qty: number, price: number, vatRate: number) => {
    const subtotal = qty * price;
    const vatAmount = subtotal * vatRate;
    const total = subtotal + vatAmount;
    return { subtotal, vatAmount, total };
  };

  // Update item row
  const updateItemRow = (index: number, field: keyof InvoiceItem, value: any) => {
    const items = [...invoiceItems];
    const item = { ...items[index] };
    
    if (field === "name") {
      item.name = value;
    } else if (field === "quantity") {
      item.quantity = Math.max(0.001, parseFloat(value) || 0.001);
    } else if (field === "price") {
      item.price = Math.max(0, parseFloat(value) || 0);
    } else if (field === "unit") {
      item.unit = value;
    } else if (field === "id") {
      item.id = value;
    }
    
    const rate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
    const { vatAmount, total } = calculateRowTotal(
      item.quantity || 1, 
      item.price || 0, 
      rate
    );
    
    item.vatRate = rate;
    item.vatAmount = vatAmount;
    item.total = total;
    
    items[index] = item;
    setInvoiceItems(items);
  };

  // Add Item Row
  const addItemRow = () => {
    const rate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
    setInvoiceItems([
      ...invoiceItems,
      { id: "new_" + Date.now().toString(), name: "", quantity: 1, price: 0, vatRate: rate, vatAmount: 0, total: 0, unit: "طن" }
    ]);
  };

  // Remove Item Row
  const removeItemRow = (index: number) => {
    if (invoiceItems.length > 1) {
      setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
    }
  };

  // Save new Supplier inline
  const handleSaveSupplierInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSuppNameAr || !newSuppNameEn) return;

    const newSupplier: Supplier = {
      id: "supp_" + Date.now().toString(),
      nameAr: newSuppNameAr,
      nameEn: newSuppNameEn,
      phone: newSuppPhone,
      email: newSuppEmail,
      companyAr: newSuppCompany || newSuppNameAr,
      companyEn: newSuppCompany || newSuppNameEn,
      vatNumber: newSuppVat,
      balance: 0
    };

    onAddSupplier(newSupplier);
    setSelectedSupplierId(newSupplier.id);
    setIsAddSupplierOpen(false);
    
    // Reset fields
    setNewSuppNameAr("");
    setNewSuppNameEn("");
    setNewSuppPhone("");
    setNewSuppEmail("");
    setNewSuppVat("");
    setNewSuppCompany("");
  };

  // Save Purchase Invoice
  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId) return;
    
    // Calculate total sums
    let subtotalSum = 0;
    invoiceItems.forEach(item => {
      subtotalSum += (item.quantity || 1) * (item.price || 0);
    });

    const discountAmount = subtotalSum * (discountPercent / 100);
    const taxableSubtotal = Math.max(0, subtotalSum - discountAmount);
    const vatRate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
    
    let vatSum = 0;
    const finalItems: InvoiceItem[] = invoiceItems.map((item, idx) => {
      const qty = item.quantity || 1;
      const price = item.price || 0;
      const rowSubtotal = qty * price;
      
      // Proportional discount distribution
      const rowDiscount = subtotalSum > 0 ? (rowSubtotal / subtotalSum) * discountAmount : 0;
      const rowTaxable = Math.max(0, rowSubtotal - rowDiscount);
      const rowVat = rowTaxable * vatRate;
      vatSum += rowVat;

      return {
        id: item.id || idx.toString(), // May hold bound product ID or row ID
        name: item.name || "مشتريات عامة",
        quantity: qty,
        price: price,
        vatRate: vatRate,
        vatAmount: rowVat,
        total: rowSubtotal + rowVat,
        unit: item.unit || "طن"
      };
    });

    const totalQuantity = invoiceItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const calculatedFreight = (loadingType === 'delivered' && !isDeliveredDirect) ? (freight || 0) * totalQuantity : 0;
    const totalSum = taxableSubtotal + vatSum;

    const dateToday = new Date();
    const formattedToday = `${dateToday.getFullYear()}-${String(dateToday.getMonth() + 1).padStart(2, '0')}-${String(dateToday.getDate()).padStart(2, '0')}`;
    
    const dueDate = new Date();
    dueDate.setDate(dateToday.getDate() + dueDateDays);
    const formattedDueDate = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')}`;

    const fallbackSourceId = paymentMethod === 'safe' ? (safes[0]?.id || "") : (banks[0]?.id || "");
    const finalPaymentSourceId = paymentSourceId || fallbackSourceId;

    if (editingInvoice) {
      const updatedInvoice: PurchaseInvoice = {
        ...editingInvoice,
        supplierId: selectedSupplierId,
        type: invoiceType,
        items: finalItems,
        subtotal: subtotalSum,
        vatTotal: vatSum,
        discount: discountAmount,
        discountPercent: discountPercent,
        total: totalSum,
        notes: notes,
        paymentTerm: paymentTerm,
        paymentMethod: paymentTerm === 'immediate' ? paymentMethod : undefined,
        paymentSourceId: paymentTerm === 'immediate' ? finalPaymentSourceId : undefined,
        loadingType: loadingType,
        freight: (loadingType === 'delivered' && !isDeliveredDirect) ? freight : 0,
        freightTotal: (loadingType === 'delivered' && !isDeliveredDirect) ? calculatedFreight : 0,
        contractorId: (loadingType === 'delivered' && !isDeliveredDirect) ? contractorId : undefined,
        freightCustomerId: (loadingType === 'delivered' && !isDeliveredDirect) ? freightCustomerId : undefined,
        destination: loadingType === 'delivered' ? destination : '',
        isDeliveredDirect: loadingType === 'delivered' ? isDeliveredDirect : false,
        deliveredDirectNote: (loadingType === 'delivered' && isDeliveredDirect) ? deliveredDirectNote : ''
      };
      onUpdatePurchaseInvoice?.(updatedInvoice);
      setEditingInvoice(null);
    } else {
      const invoiceNumber = `PUR-2026-${String(purchaseInvoices.length + 1).padStart(3, "0")}`;
      const newInvoice: PurchaseInvoice = {
        id: "pur_" + Date.now().toString(),
        number: invoiceNumber,
        date: formattedToday,
        dueDate: formattedDueDate,
        supplierId: selectedSupplierId,
        type: invoiceType,
        items: finalItems,
        subtotal: subtotalSum,
        vatTotal: vatSum,
        discount: discountAmount,
        discountPercent: discountPercent,
        total: totalSum,
        status: paymentTerm === 'immediate' ? "paid" : "unpaid",
        notes: notes,
        paymentTerm: paymentTerm,
        paymentMethod: paymentTerm === 'immediate' ? paymentMethod : undefined,
        paymentSourceId: paymentTerm === 'immediate' ? finalPaymentSourceId : undefined,
        loadingType: loadingType,
        freight: (loadingType === 'delivered' && !isDeliveredDirect) ? freight : 0,
        freightTotal: (loadingType === 'delivered' && !isDeliveredDirect) ? calculatedFreight : 0,
        contractorId: (loadingType === 'delivered' && !isDeliveredDirect) ? contractorId : undefined,
        freightCustomerId: (loadingType === 'delivered' && !isDeliveredDirect) ? freightCustomerId : undefined,
        destination: loadingType === 'delivered' ? destination : '',
        isDeliveredDirect: loadingType === 'delivered' ? isDeliveredDirect : false,
        deliveredDirectNote: (loadingType === 'delivered' && isDeliveredDirect) ? deliveredDirectNote : ''
      };
      onAddPurchaseInvoice(newInvoice);
    }

    setIsCreateModalOpen(false);
    
    // Reset form states
    setIsTaxable(false);
    setDiscountPercent(0);
    setInvoiceItems([{ id: "1", name: "", quantity: 1, price: 0, vatRate: 0, vatAmount: 0, total: 0 }]);
    setNotes("");
    setPaymentTerm('credit');
    setPaymentMethod('safe');
    setPaymentSourceId('');
    setLoadingType('site');
    setFreight(0);
    setContractorId('');
    setFreightCustomerId('');
    setDestination('');
    setIsDeliveredDirect(false);
    setDeliveredDirectNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Quick Add */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-950 font-sans">الفواتير والمشتريات (Purchases)</h1>
          <p className="text-xs text-slate-500 font-sans mt-1">إنشاء وإدارة فواتير الشراء من الموردين، وإدخال السلع والمواد وتحديث المخزون والأسعار آلياً</p>
        </div>
        <button 
          onClick={() => {
            setEditingInvoice(null);
            setIsTaxable(false);
            setInvoiceItems([{ id: "1", name: "", quantity: 1, price: 0, vatRate: 0, vatAmount: 0, total: 0 }]);
            setNotes("");
            setPaymentTerm('credit');
            setPaymentMethod('safe');
            setPaymentSourceId('');
            setLoadingType('site');
            setFreight(0);
            setContractorId('');
            setDestination('');
            setIsDeliveredDirect(false);
            setDeliveredDirectNote('');
            setIsCreateModalOpen(true);
            setSelectedSupplierId(suppliers[0]?.id || "");
          }}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>فاتورة شراء جديدة</span>
        </button>
      </div>

      {/* Quick metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">إجمالي المشتريات</div>
          <div className="text-lg font-bold text-amber-600 font-sans mt-1">
            {formatCurrency(purchaseInvoices.reduce((acc, curr) => acc + curr.total, 0))}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">المدفوع نقداً/بنكياً</div>
          <div className="text-lg font-bold text-emerald-600 font-sans mt-1">
            {formatCurrency(purchaseInvoices.filter(i => i.status === 'paid').reduce((acc, curr) => acc + curr.total, 0))}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="text-2xs font-semibold text-slate-500 font-sans">مستحق لم يسدد (آجل)</div>
          <div className="text-lg font-bold text-rose-600 font-sans mt-1">
            {formatCurrency(purchaseInvoices.filter(i => i.status !== 'paid').reduce((acc, curr) => acc + curr.total, 0))}
          </div>
        </div>
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
          <input 
            type="text" 
            placeholder="البحث برقم فاتورة الشراء أو اسم المورد..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl pr-9 pl-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
          />
        </div>
        
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
        >
          <option value="all">كل الحالات (All)</option>
          <option value="paid">مسددة بالكامل (Paid)</option>
          <option value="unpaid">آجل / غير مسددة (Unpaid)</option>
        </select>
      </div>

      {/* Invoices List Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-2xs font-bold text-slate-500 bg-slate-50/50">
                <th className="py-3 px-4 font-sans rounded-r-2xl">رقم الفاتورة</th>
                <th className="py-3 px-4 font-sans">التاريخ</th>
                <th className="py-3 px-4 font-sans">المورد</th>
                <th className="py-3 px-4 font-sans">المبلغ قبل الضريبة</th>
                <th className="py-3 px-4 font-sans">ضريبة 15%</th>
                <th className="py-3 px-4 font-sans">المبلغ الإجمالي</th>
                <th className="py-3 px-4 font-sans">طريقة الدفع</th>
                <th className="py-3 px-4 font-sans">الحالة</th>
                <th className="py-3 px-4 font-sans rounded-l-2xl text-center">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => {
                  const supplier = suppliers.find(s => s.id === inv.supplierId);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-800 font-mono">{inv.number}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{inv.date}</td>
                      <td className="py-3.5 px-4 font-sans text-slate-700 font-semibold">{supplier?.nameAr || "مورد غير معروف"}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{formatCurrency(inv.subtotal)}</td>
                      <td className="py-3.5 px-4 font-mono text-indigo-600">{formatCurrency(inv.vatTotal)}</td>
                      <td className="py-3.5 px-4 font-bold text-amber-600 font-mono">{formatCurrency(inv.total)}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-sans">
                        {inv.paymentTerm === 'immediate' ? (
                          <span className="bg-emerald-50 text-emerald-800 text-3xs font-bold px-2 py-0.5 rounded-full">نقدي فوري</span>
                        ) : (
                          <span className="bg-blue-50 text-blue-800 text-3xs font-bold px-2 py-0.5 rounded-full">آجل (ذمم دائنة)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold font-sans ${
                          inv.status === 'paid' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : (inv.paidAmount || 0) > 0
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}>
                          {inv.status === 'paid' 
                            ? 'مسددة' 
                            : (inv.paidAmount || 0) > 0
                            ? `مسددة جزئياً (${formatCurrency(inv.paidAmount || 0)})`
                            : 'غير مسددة'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg cursor-pointer transition-all"
                            title="عرض وتفاصيل الفاتورة"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleEditClick(inv)}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-lg cursor-pointer transition-all"
                            title="تعديل الفاتورة"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {inv.status === 'unpaid' && (
                            <button 
                              onClick={() => onUpdatePurchaseInvoiceStatus(inv.id, 'paid')}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg cursor-pointer transition-all"
                              title="تسوية / تحديد كمسددة"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => onDeletePurchaseInvoice(inv.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg cursor-pointer transition-all"
                            title="حذف الفاتورة"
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
                    لا توجد فواتير مشتريات مسجلة مطابقة لبحثك.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Save Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-sm">
                {editingInvoice ? `تعديل فاتورة شراء رقم: ${editingInvoice.number}` : "تسجيل فاتورة شراء جديدة (شراء بضاعة أو أصول)"}
              </span>
              <button onClick={() => { setIsCreateModalOpen(false); setEditingInvoice(null); }} className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveInvoice} className="p-6 space-y-6 flex-1">
              {/* Supplier Info */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex justify-between items-center">
                    <label className="text-3xs font-bold text-slate-500 font-sans">المورد / Supplier *</label>
                    <button 
                      type="button" 
                      onClick={() => setIsAddSupplierOpen(true)}
                      className="text-3xs text-emerald-600 hover:underline font-bold"
                    >
                      + مورد جديد سريع
                    </button>
                  </div>
                  <select 
                    required
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    <option value="">-- اختر المورد من القائمة --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.nameAr} - {s.companyAr}</option>
                    ))}
                  </select>
                </div>

                {/* خيار الضريبة */}
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">خضوع الفاتورة للضريبة / VAT Option</label>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleTaxableToggle(false)}
                      className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${!isTaxable ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      غير ضريبية
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTaxableToggle(true)}
                      className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${isTaxable ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      ضريبية (%{settings.taxRate ?? 15})
                    </button>
                  </div>
                </div>

                {/* نسبة الخصم */}
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">نسبة الخصم / Discount (%)</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      step="0.1"
                      value={discountPercent || ""}
                      onChange={(e) => setDiscountPercent(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                      className="w-full text-xs font-bold text-rose-600 bg-slate-50 rounded-xl pl-8 pr-3 py-2.5 border border-slate-100 focus:outline-none focus:border-rose-500 focus:bg-white transition-all font-mono text-center"
                      placeholder="0"
                    />
                    <span className="absolute left-3 top-2 text-xs font-bold text-slate-400 font-sans">%</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">نوع الفاتورة / Invoice Type *</label>
                  <select 
                    value={invoiceType}
                    onChange={(e) => setInvoiceType(e.target.value as InvoiceType)}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 font-sans"
                  >
                    <option value="simplified">فاتورة شراء مبسطة</option>
                    <option value="tax">فاتورة شراء ضريبية</option>
                  </select>
                </div>
              </div>

              {/* Shipping and Loading Section */}
              <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-800 font-sans">معلومات التحميل والتوصيل / Delivery Details</h4>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-3xs font-bold text-slate-500 font-sans">نوع التحميل *</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLoadingType('site');
                          setDestination('');
                          setIsDeliveredDirect(false);
                          setDeliveredDirectNote('');
                        }}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          loadingType === 'site' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        أرضه (موقع الشحن)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoadingType('delivered')}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          loadingType === 'delivered' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        وصال (واصل للموقع)
                      </button>
                    </div>
                  </div>

                  {loadingType === 'delivered' && (
                    <>
                      <div className="space-y-1 sm:col-span-1">
                        <label className="text-3xs font-bold text-slate-500 font-sans">جهة الوصول (مكان الوصول)</label>
                        <input
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder="اكتب جهة الوصول..."
                          className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1 flex items-center pt-5">
                        <input
                          type="checkbox"
                          id="is-delivered-direct-checkbox"
                          checked={isDeliveredDirect}
                          onChange={(e) => {
                            setIsDeliveredDirect(e.target.checked);
                            if (e.target.checked) {
                              setContractorId('');
                              setFreight(0);
                            }
                          }}
                          className="w-4 h-4 text-emerald-600 border-slate-200 rounded-md cursor-pointer"
                        />
                        <label htmlFor="is-delivered-direct-checkbox" className="text-xs font-bold text-slate-700 font-sans mr-2 cursor-pointer select-none">
                          وصال من المورد (دون مقاول نقل)
                        </label>
                      </div>

                      {!isDeliveredDirect ? (
                        <>
                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">قيمة النولون (ثمن النقله)</label>
                            <input
                              type="number"
                              value={freight || ""}
                              onChange={(e) => setFreight(parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                              className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">المقاول (صاحب النقله)</label>
                            <select
                              value={contractorId}
                              onChange={(e) => setContractorId(e.target.value)}
                              className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none"
                            >
                              <option value="">اختر المقاول...</option>
                              {suppliers.map(s => (
                                <option key={s.id} value={s.id}>{s.nameAr}</option>
                              ))}
                            </select>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-3xs font-bold text-slate-500 font-sans">ملاحظة التوصيل للعميل / Note for customer</label>
                          <input
                            type="text"
                            value={deliveredDirectNote}
                            onChange={(e) => setDeliveredDirectNote(e.target.value)}
                            placeholder="اكتب اسم العميل المستفيد أو ملاحظة التوصيل..."
                            className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none font-sans"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-3">
                <span className="text-3xs font-bold text-slate-500 font-sans">أصناف الفاتورة / Invoice Line Items *</span>
                
                <div className="space-y-3">
                  {invoiceItems.map((item, idx) => {
                    const totalVal = (item.quantity || 1) * (item.price || 0) * (1 + (isTaxable ? ((settings.taxRate ?? 15) / 100) : 0));
                    return (
                      <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                        {/* Item Name */}
                        <div className="md:col-span-4 space-y-1">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] text-slate-400 font-sans">اسم الصنف أو الخدمة / Item Description</label>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveItemIndexForProductSearch(idx);
                                setIsProductSearchOpen(true);
                                setProductSearchQuery("");
                              }}
                              className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 hover:text-emerald-700 font-sans cursor-pointer transition-all px-1.5 py-0.5 bg-emerald-50 rounded-md"
                            >
                              <PackageSearch className="w-3 h-3" />
                              <span>البحث بالدليل 🔍</span>
                            </button>
                          </div>
                          <input 
                            type="text" 
                            required
                            value={item.name || ""}
                            onChange={(e) => updateItemRow(idx, "name", e.target.value)}
                            placeholder="اكتب اسم البضاعة أو الخدمة المشتراة..."
                            className="w-full bg-white rounded-lg px-2.5 py-1.5 text-xs border focus:outline-none text-slate-800 font-sans border-slate-300"
                          />
                        </div>

                        {/* Unit Toggle Buttons */}
                        <div className="md:col-span-2 space-y-1">
                          <label className="text-[10px] text-slate-400 font-sans block">الوحدة / Unit</label>
                          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 gap-0.5">
                            {[
                              { val: "كيلو", label: "كيلو" },
                              { val: "طن", label: "طن" },
                              { val: "حبة", label: "حبة" }
                            ].map(opt => {
                              const active = (item.unit || "طن") === opt.val;
                              return (
                                <button
                                  key={opt.val}
                                  type="button"
                                  onClick={() => updateItemRow(idx, "unit", opt.val)}
                                  className={`flex-1 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer text-center ${
                                    active 
                                      ? 'bg-emerald-600 text-white shadow-xs' 
                                      : 'text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Qty */}
                        <div className="md:col-span-2 space-y-1">
                          <label className="text-[10px] text-slate-400 font-sans">الكمية / Qty</label>
                          <input 
                            type="number" 
                            required
                            min="0.001"
                            step="any"
                            value={item.quantity || ""}
                            onChange={(e) => updateItemRow(idx, "quantity", e.target.value)}
                            className="w-full bg-white rounded-lg px-2.5 py-1.5 text-sm font-bold border border-slate-300 focus:outline-none font-mono text-center text-slate-800"
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="md:col-span-2 space-y-1">
                          <label className="text-[10px] text-slate-400 font-sans">سعر الوحدة قبل الضريبة / Price</label>
                          <input 
                            type="number" 
                            required
                            min="0"
                            step="0.01"
                            value={item.price || ""}
                            onChange={(e) => updateItemRow(idx, "price", e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-white rounded-lg px-2.5 py-1.5 text-xs border focus:outline-none font-mono text-left text-slate-800 border-slate-300"
                          />
                        </div>

                        {/* Total info */}
                        <div className="md:col-span-1 text-left font-mono font-bold text-xs pb-2.5 text-slate-900">
                          {formatCurrency(totalVal)}
                        </div>

                        {/* Delete button */}
                        <div className="md:col-span-1 flex justify-center pb-1">
                          <button 
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            disabled={invoiceItems.length === 1}
                            className="p-2 bg-slate-200 hover:bg-rose-100 hover:text-rose-600 text-slate-500 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button 
                  type="button"
                  onClick={addItemRow}
                  className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  إضافة بند بضاعة آخر
                </button>
              </div>

              {/* Terms of Payment & Financial Source */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                <div className="space-y-1">
                  <label className="text-3xs font-bold text-slate-500 font-sans">طريقة الدفع / Payment *</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setPaymentTerm('immediate')}
                      className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        paymentTerm === 'immediate' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                      }`}
                    >
                      نقدي فوري
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentTerm('credit')}
                      className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        paymentTerm === 'credit' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                      }`}
                    >
                      آجل على الحساب
                    </button>
                  </div>
                </div>

                {paymentTerm === 'immediate' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-3xs font-bold text-slate-500 font-sans">مصدر التمويل / Source *</label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => { setPaymentMethod('safe'); setPaymentSourceId(''); }}
                          className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            paymentMethod === 'safe' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-100 text-slate-600'
                          }`}
                        >
                          الخزينة
                        </button>
                        <button
                          type="button"
                          onClick={() => { setPaymentMethod('bank'); setPaymentSourceId(''); }}
                          className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            paymentMethod === 'bank' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-100 text-slate-600'
                          }`}
                        >
                          الحساب البنكي
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-3xs font-bold text-slate-500 font-sans">اختر الحساب المصدر *</label>
                      <select
                        value={paymentSourceId}
                        onChange={(e) => setPaymentSourceId(e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2.5 border border-slate-100 mt-1"
                      >
                        {paymentMethod === 'safe' ? (
                          safes.map(s => <option key={s.id} value={s.id}>{s.nameAr} - رصيد {formatCurrency(s.balance)}</option>)
                        ) : (
                          banks.map(b => <option key={b.id} value={b.id}>{b.bankName} - رصيد {formatCurrency(b.balance)}</option>)
                        )}
                      </select>
                    </div>
                  </>
                )}

                {paymentTerm === 'credit' && (
                  <div className="space-y-1 sm:col-span-3">
                    <label className="text-3xs font-bold text-slate-500 font-sans">تاريخ الاستحقاق المتوقع (أيام للتسديد)</label>
                    <select
                      value={dueDateDays}
                      onChange={(e) => setDueDateDays(parseInt(e.target.value))}
                      className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2.5 border border-slate-100 mt-1"
                    >
                      <option value="15">خلال 15 يوم</option>
                      <option value="30">خلال 30 يوم</option>
                      <option value="60">خلال 60 يوم</option>
                      <option value="90">خلال 90 يوم</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Shipping and Loading Section */}
              <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-800 font-sans">معلومات التحميل والتوصيل / Shipping Details</h4>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-3xs font-bold text-slate-500 font-sans">نوع التحميل *</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLoadingType('site');
                          setFreight(0);
                          setContractorId('');
                          setDestination('');
                          setIsDeliveredDirect(false);
                          setDeliveredDirectNote('');
                        }}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          loadingType === 'site' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        أرضه (موقع الشحن)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoadingType('delivered')}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          loadingType === 'delivered' ? 'bg-slate-800 text-white shadow-xs' : 'bg-white border border-slate-100 text-slate-600'
                        }`}
                      >
                        وصال (واصل للموقع)
                      </button>
                    </div>
                  </div>

                  {loadingType === 'delivered' && (
                    <>
                      {/* Direct Delivery Checkbox */}
                      <div className="col-span-1 sm:col-span-2 lg:col-span-4 bg-emerald-50/40 p-3 rounded-xl border border-emerald-100/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            id="isDeliveredDirect"
                            checked={isDeliveredDirect}
                            onChange={(e) => {
                              setIsDeliveredDirect(e.target.checked);
                              if (e.target.checked) {
                                setContractorId('');
                                setFreight(0);
                                setFreightCustomerId('');
                                setDestination('');
                              }
                            }}
                            className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                          />
                          <label htmlFor="isDeliveredDirect" className="text-2xs font-bold text-slate-800 font-sans cursor-pointer">
                            شراء وصال مباشر من المورد (بدون مقاول نقلية) / Direct Supplier Delivery 🚚
                          </label>
                        </div>
                        <span className="text-[10px] text-slate-500 font-sans">بيان وصال مباشر دون تكلفة نولون إضافية</span>
                      </div>

                      {!isDeliveredDirect ? (
                        <>
                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">قيمة النولون (ثمن النقله للطن) *</label>
                            <input
                              type="number"
                              value={freight || ""}
                              onChange={(e) => setFreight(parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                              className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-300 mt-1 focus:outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">المقاول (صاحب النقله) *</label>
                            <select
                              required={!isDeliveredDirect}
                              value={contractorId}
                              onChange={(e) => setContractorId(e.target.value)}
                              className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-300 mt-1 focus:outline-none focus:border-emerald-500"
                            >
                              <option value="">اختر المقاول...</option>
                              {suppliers.map(s => (
                                <option key={s.id} value={s.id}>{s.nameAr}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">العميل (الذي يتحمل النولون) *</label>
                            <select
                              required={!isDeliveredDirect}
                              value={freightCustomerId}
                              onChange={(e) => setFreightCustomerId(e.target.value)}
                              className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-300 mt-1 focus:outline-none focus:border-emerald-500"
                            >
                              <option value="">اختر العميل...</option>
                              {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.nameAr}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-3xs font-bold text-slate-500 font-sans">جهة الوصول (مكان الوصول) *</label>
                            <input
                              type="text"
                              value={destination}
                              onChange={(e) => setDestination(e.target.value)}
                              placeholder="اكتب جهة الوصول..."
                              className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-300 mt-1 focus:outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="col-span-1 md:col-span-4 flex items-end mt-2">
                            <button
                              type="button"
                              className="w-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl px-4 py-2.5 text-xs font-bold text-center transition-all cursor-default select-none flex justify-between items-center"
                            >
                              <span>إجمالي نولون النقلية للمقاول (يتحمله العميل):</span>
                              <span className="font-mono text-sm font-black">{formatCurrency((freight || 0) * invoiceItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0))}</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="col-span-1 sm:col-span-2 lg:col-span-4 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                          <label className="text-3xs font-bold text-slate-600 font-sans block">
                            بيان العميل المستلم وملاحظة الوصال المباشر / Delivery Note for Client *
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveredDirectNote}
                            onChange={(e) => setDeliveredDirectNote(e.target.value)}
                            placeholder="مثال: واصل لعميلنا شركة الأمل للمقاولات - الرياض..."
                            className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2.5 border border-slate-300 mt-1 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Total Summary */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-t border-slate-50 pt-5">
                <div className="space-y-1.5 w-full md:max-w-md">
                  <label className="text-3xs font-bold text-slate-500 font-sans">ملاحظات الفاتورة</label>
                  <input 
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="شروط التسليم، رقم فاتورة المورد الورقية، إلخ..."
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl w-full md:max-w-xs space-y-2">
                  {(() => {
                    const subtotal = invoiceItems.reduce((acc, curr) => acc + ((curr.quantity || 1) * (curr.price || 0)), 0);
                    const discountAmount = subtotal * (discountPercent / 100);
                    const taxable = Math.max(0, subtotal - discountAmount);
                    const rate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
                    const vatAmount = taxable * rate;
                    const totalQty = invoiceItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
                    const totalFreight = (loadingType === 'delivered' && !isDeliveredDirect) ? (freight || 0) * totalQty : 0;
                    const grandTotal = taxable + vatAmount;
                    
                    return (
                      <>
                        <div className="flex justify-between text-2xs font-medium text-slate-500">
                          <span>الصافي (قبل الخصم):</span>
                          <span className="font-mono">{formatCurrency(subtotal)}</span>
                        </div>
                        {discountPercent > 0 && (
                          <div className="flex justify-between text-2xs font-medium text-rose-500">
                            <span>خصم ({discountPercent}%):</span>
                            <span className="font-mono">-{formatCurrency(discountAmount)}</span>
                          </div>
                        )}
                        {isTaxable && (
                          <>
                            <div className="flex justify-between text-2xs font-medium text-slate-500">
                              <span>الخاضع للضريبة:</span>
                              <span className="font-mono">{formatCurrency(taxable)}</span>
                            </div>
                            <div className="flex justify-between text-2xs font-medium text-indigo-600">
                              <span>ضريبة القيمة المضافة (%{settings.taxRate ?? 15}):</span>
                              <span className="font-mono font-bold">+{formatCurrency(vatAmount)}</span>
                            </div>
                          </>
                        )}
                        {loadingType === 'delivered' && totalFreight > 0 && (
                          <div className="flex justify-between text-2xs font-medium text-emerald-600 font-bold bg-emerald-50/50 p-1.5 rounded-lg border border-emerald-100">
                            <span>النولون (يتحمله العميل):</span>
                            <span className="font-mono font-black">+{formatCurrency(totalFreight)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-xs font-black text-slate-800 border-t border-slate-200/60 pt-2">
                          <span className="text-amber-600 font-bold">صافي الفاتورة للمورد:</span>
                          <span className="font-mono text-amber-600 font-bold">{formatCurrency(grandTotal)}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  إلغاء الإجراء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  حفظ الفاتورة وترحيلها للمخازن
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* View/Print Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col my-8">
            
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 print:hidden">
              <span className="font-bold text-slate-800 font-sans text-xs">معاينة فاتورة المشتريات والترحيل</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-900 text-white text-3xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة
                </button>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Print Area */}
            <div id="print-area" className="p-8 space-y-6 overflow-y-auto max-h-[75vh] text-right font-sans font-bold">
              
              {/* Company Logo and Info */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-slate-800">{settings.companyNameAr}</h2>
                  <p className="text-4xs text-slate-500 font-sans">{settings.businessActivity}</p>
                  <p className="text-4xs text-slate-500">الرقم الضريبي للشركة: {settings.vatNumber}</p>
                  <p className="text-4xs text-slate-500">العنوان: {settings.addressAr}</p>
                </div>
                <div className="text-left">
                  <span className="inline-block bg-slate-800 text-white text-[10px] font-black px-3 py-1 rounded-md font-sans">
                    {selectedInvoice.type === 'tax' ? 'فاتورة شراء ضريبية' : 'سند شراء مبسط'}
                  </span>
                  <div className="text-4xs font-mono text-slate-400 mt-2">رقم الفاتورة: {selectedInvoice.number}</div>
                  <div className="text-4xs text-slate-400 mt-1 font-sans">تاريخ الفاتورة: {selectedInvoice.date}</div>
                </div>
              </div>

              {/* Vendor & Bill To */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-700 grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <span className="text-[10px] text-slate-400 block font-bold">المورد (Supplier)</span>
                  <strong className="text-xs text-slate-800 block">
                    {suppliers.find(s => s.id === selectedInvoice.supplierId)?.nameAr}
                  </strong>
                  <span className="text-4xs text-slate-500 block">
                    الشركة: {suppliers.find(s => s.id === selectedInvoice.supplierId)?.companyAr}
                  </span>
                  <span className="text-4xs text-slate-500 block">
                    الرقم الضريبي للمورد: {suppliers.find(s => s.id === selectedInvoice.supplierId)?.vatNumber || "غير متوفر"}
                  </span>
                </div>
                
                <div className="space-y-1 text-left font-sans">
                  <span className="text-[10px] text-slate-400 block font-bold">شروط الدفع والترحيل</span>
                  <strong className="text-xs text-slate-800 block">
                    {selectedInvoice.paymentTerm === 'immediate' ? 'نقدي فوري' : 'آجل على الحساب'}
                  </strong>
                  <span className="text-4xs text-slate-500 block">تاريخ الاستحقاق المتوقع: {selectedInvoice.dueDate}</span>
                </div>
              </div>

              {/* Shipping & Loading Details */}
              {(selectedInvoice.loadingType || selectedInvoice.destination) && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-700 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1 text-right">
                    <span className="text-[10px] text-slate-400 block font-bold">نوع التحميل</span>
                    <strong className="text-xs text-slate-800 block">
                      {selectedInvoice.loadingType === 'delivered' ? 'وصال (واصل)' : 'أرضه'}
                    </strong>
                  </div>
                  {selectedInvoice.loadingType === 'delivered' && (
                    <>
                      <div className="space-y-1 text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">المقاول</span>
                        <strong className="text-xs text-slate-800 block">
                          {suppliers.find(s => s.id === selectedInvoice.contractorId)?.nameAr || 'غير محدد'}
                        </strong>
                      </div>
                      <div className="space-y-1 text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">قيمة النولون</span>
                        <strong className="text-xs text-slate-800 block font-mono">
                          {formatCurrency(selectedInvoice.freight || 0)}
                        </strong>
                      </div>
                    </>
                  )}
                  {selectedInvoice.destination && (
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 block font-bold">جهة الوصول</span>
                      <strong className="text-xs text-slate-800 block">
                        {selectedInvoice.destination}
                      </strong>
                    </div>
                  )}
                </div>
              )}

              {/* Table of Items */}
              <div className="border border-slate-100 rounded-xl overflow-hidden mt-4">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-100 text-[10px] text-slate-500 font-bold">
                      <th className="p-3">البند / المادة المشتراة</th>
                      <th className="p-3 text-center">الكمية</th>
                      <th className="p-3 text-center">الوحدة</th>
                      <th className="p-3 text-center">السعر (قبل الضريبة)</th>
                      <th className="p-3 text-center">الضريبة</th>
                      <th className="p-3 text-left">الإجمالي (شامل الضريبة)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedInvoice.items.map((it, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/20 text-slate-700">
                        <td className="p-3 font-semibold">{it.name}</td>
                        <td className="p-3 text-center font-mono">{it.quantity}</td>
                        <td className="p-3 text-center">{it.unit || "طن"}</td>
                        <td className="p-3 text-center font-mono">{formatCurrency(it.price)}</td>
                        <td className="p-3 text-center font-mono text-indigo-600">{formatCurrency(it.vatAmount)}</td>
                        <td className="p-3 text-left font-bold font-mono">{formatCurrency(it.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary Bottom */}
              <div className="flex justify-between items-end border-t border-slate-100 pt-5">
                <div className="space-y-1 text-right">
                  <span className="text-[10px] text-slate-400 block font-bold">ملاحظات وشروط الفاتورة</span>
                  <p className="text-4xs text-slate-600 italic font-sans max-w-sm">
                    {selectedInvoice.notes || "لا توجد ملاحظات إضافية على الفاتورة."}
                  </p>
                </div>
                
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl w-64 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between font-medium">
                    <span>المجموع قبل الخصم:</span>
                    <span className="font-mono">{formatCurrency(selectedInvoice.subtotal)}</span>
                  </div>
                  {selectedInvoice.discount > 0 && (
                    <div className="flex justify-between font-medium text-rose-600">
                      <span>الخصم ({selectedInvoice.discountPercent || 0}%):</span>
                      <span className="font-mono">-{formatCurrency(selectedInvoice.discount)}</span>
                    </div>
                  )}
                  {selectedInvoice.vatTotal > 0 && (
                    <div className="flex justify-between font-medium">
                      <span>المبلغ الخاضع للضريبة:</span>
                      <span className="font-mono">{formatCurrency(selectedInvoice.subtotal - selectedInvoice.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>ضريبة القيمة المضافة:</span>
                    <span className="font-mono text-indigo-600">+{formatCurrency(selectedInvoice.vatTotal)}</span>
                  </div>
                  {selectedInvoice.loadingType === 'delivered' && (selectedInvoice.freightTotal || 0) > 0 && (
                    <div className="flex justify-between font-medium text-emerald-600 bg-emerald-50/50 px-2 py-1.5 rounded-lg border border-emerald-100">
                      <span>إجمالي النولون (يتحمله العميل):</span>
                      <span className="font-mono font-black">+{formatCurrency(selectedInvoice.freightTotal || ((selectedInvoice.freight || 0) * selectedInvoice.items.reduce((acc, curr) => acc + (curr.quantity || 0), 0)))}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-slate-800 border-t border-slate-200/60 pt-2 text-sm">
                    <span className="text-amber-600 font-bold">صافي الفاتورة للمورد:</span>
                    <span className="font-mono text-amber-600 font-bold">{formatCurrency(selectedInvoice.total)}</span>
                  </div>
                  {selectedInvoice.paidAmount !== undefined && selectedInvoice.paidAmount > 0 && (
                    <div className="space-y-1 mt-2 border-t border-slate-200/60 pt-2 text-2xs">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-500 font-sans">المسدد / Paid Amount:</span>
                        <span className="font-mono text-emerald-600">{formatCurrency(selectedInvoice.paidAmount)}</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-500 font-sans">المتبقي / Remaining Amount:</span>
                        <span className="font-mono text-rose-600">
                          {formatCurrency(Math.max(0, selectedInvoice.total - selectedInvoice.paidAmount))}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Stamp and signature placeholders */}
              <div className="grid grid-cols-2 gap-8 pt-10 border-t border-slate-100/50 text-xs">
                <div className="text-center space-y-2">
                  <span className="text-slate-400 block">مستلم البضاعة والمخزن</span>
                  <div className="h-16 border border-dashed border-slate-200 rounded-xl bg-slate-50/20"></div>
                  <span className="text-4xs text-slate-500 font-mono">توقيع المسؤول ومستودع المنشأة</span>
                </div>
                <div className="text-center space-y-2">
                  <span className="text-slate-400 block">توقيع واعتماد المورد</span>
                  <div className="h-16 border border-dashed border-slate-200 rounded-xl bg-slate-50/20"></div>
                  <span className="text-4xs text-slate-500 font-mono">ختم وتوقيع ممثل الشركة الموردة</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Inline Supplier Add Modal */}
      {isAddSupplierOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-xs">إضافة مورد سريع جديد للمستند</span>
              <button type="button" onClick={() => setIsAddSupplierOpen(false)} className="p-1 bg-slate-200 hover:bg-slate-300 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplierInline} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500">اسم المورد بالعربية *</label>
                <input 
                  type="text" 
                  required
                  value={newSuppNameAr}
                  onChange={(e) => setNewSuppNameAr(e.target.value)}
                  placeholder="مثال: شركة الوفاء للمقاولات"
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500">اسم المورد بالإنجليزية *</label>
                <input 
                  type="text" 
                  required
                  value={newSuppNameEn}
                  onChange={(e) => setNewSuppNameEn(e.target.value)}
                  placeholder="Example: Al Wafaa Trading Co."
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500">اسم الشركة التجاري (اختياري)</label>
                <input 
                  type="text" 
                  value={newSuppCompany}
                  onChange={(e) => setNewSuppCompany(e.target.value)}
                  placeholder="مثال: الوفاء المحدودة"
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500">الهاتف / الجوال *</label>
                <input 
                  type="tel" 
                  required
                  value={newSuppPhone}
                  onChange={(e) => setNewSuppPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none text-left font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500">الرقم الضريبي للمورد (VAT)</label>
                  <input 
                    type="text" 
                    value={newSuppVat}
                    onChange={(e) => setNewSuppVat(e.target.value)}
                    placeholder="3xxxxxxxxxxxxxx"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    value={newSuppEmail}
                    onChange={(e) => setNewSuppEmail(e.target.value)}
                    placeholder="info@supplier.com"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 focus:outline-none text-left font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setIsAddSupplierOpen(false)} className="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs">إضافة وحفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Search Inline Portal */}
      {isProductSearchOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-xl w-full shadow-2xl overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50/50">
              <span className="font-bold text-slate-800 font-sans text-xs">اختر بضاعة أو مادة مخزنية للتسجيل</span>
              <button type="button" onClick={() => setIsProductSearchOpen(false)} className="p-1 bg-slate-200 hover:bg-slate-300 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
                placeholder="ابحث باسم الصنف بالعربية، بالإنجليزية أو بالرمز الداخلي..."
                className="w-full bg-transparent border-none focus:outline-none text-xs text-slate-800 font-sans placeholder-slate-400"
                autoFocus
              />
            </div>

            <div className="p-4 flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[50vh]">
              {products
                .filter(p => 
                  p.nameAr.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                  p.nameEn.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                  p.internalCode.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                  (p.barcode && p.barcode.includes(productSearchQuery))
                )
                .map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => handleSelectProductForInvoice(p, p.purchasePrice || p.averageCost || 0)}
                    className="py-3 flex justify-between items-center hover:bg-slate-100/90 px-3 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-200"
                  >
                    <div className="space-y-1 text-right">
                      <span className="text-xs font-bold text-slate-800 block">{p.nameAr}</span>
                      <div className="flex gap-2 items-center text-3xs text-slate-400 font-mono">
                        <span>كود: {p.internalCode}</span>
                        <span>•</span>
                        <span>الوحدة: {p.baseUnit}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans">
                        المخزون المتوفر: <strong className={p.stock <= p.reorderLevel ? 'text-rose-500 font-mono font-bold' : 'text-slate-700 font-mono font-bold'}>{p.stock} {p.baseUnit}</strong>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-1.5 items-end" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleSelectProductForInvoice(p, p.purchasePrice || p.averageCost || 0)}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-3xs font-black rounded-lg shadow-xs cursor-pointer transition-all"
                      >
                        سعر الشراء الافتراضي: {p.purchasePrice || p.averageCost || 0} ر.س
                      </button>
                    </div>
                  </div>
                ))}

              {products.filter(p => 
                p.nameAr.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                p.nameEn.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                p.internalCode.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                (p.barcode && p.barcode.includes(productSearchQuery))
              ).length === 0 && (
                <div className="py-8 text-center text-xs text-slate-400 font-sans">
                  لا توجد أصناف مطابقة للبحث
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsProductSearchOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold"
              >
                إغلاق
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
