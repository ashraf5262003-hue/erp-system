import React, { useState } from "react";
import { Invoice, InvoiceStatus, InvoiceType, Customer, Settings, InvoiceItem, Safe, BankAccount, Product, Supplier, PurchaseInvoice } from "../types";
import { getZatcaQrImageUrl } from "../utils/zatca";
import { FileText, Plus, Search, Trash2, Printer, X, Eye, CheckCircle2, AlertTriangle, HelpCircle, PackageSearch, Edit, ArrowDownUp } from "lucide-react";

interface InvoicesProps {
  invoices: Invoice[];
  customers: Customer[];
  settings: Settings;
  safes: Safe[];
  banks: BankAccount[];
  products: Product[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoice?: (invoice: Invoice) => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  onDeleteInvoice: (id: string) => void;
  onAddCustomer: (customer: Customer) => void;
  initialSelectedId?: string;
  initialSearchTerm?: string;
  
  // Direct Invoice Props
  suppliers?: Supplier[];
  purchaseInvoices?: PurchaseInvoice[];
  onAddPurchaseInvoice?: (invoice: PurchaseInvoice) => void;
}

export default function Invoices({
  invoices,
  customers,
  settings,
  safes,
  banks,
  products,
  onAddInvoice,
  onUpdateInvoice,
  onUpdateInvoiceStatus,
  onDeleteInvoice,
  onAddCustomer,
  initialSelectedId,
  initialSearchTerm = "",
  suppliers = [],
  purchaseInvoices = [],
  onAddPurchaseInvoice
}: InvoicesProps) {
  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  React.useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  React.useEffect(() => {
    if (initialSelectedId) {
      const found = invoices.find(inv => inv.id === initialSelectedId);
      if (found) {
        setSelectedInvoice(found);
      }
    }
  }, [initialSelectedId, invoices]);
  
  // Create Invoice Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [invoiceType, setInvoiceType] = useState<InvoiceType>("simplified");
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || "");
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
  const [destination, setDestination] = useState('');
  const [freight, setFreight] = useState<number>(0);
  const [contractorId, setContractorId] = useState<string>("");

  // Direct Invoice Modal State
  const [isDirectModalOpen, setIsDirectModalOpen] = useState(false);
  const [directSupplierId, setDirectSupplierId] = useState("");
  const [directCustomerId, setDirectCustomerId] = useState("");
  const [directProductId, setDirectProductId] = useState("");
  const [directProductSearch, setDirectProductSearch] = useState("");
  const [directUnit, setDirectUnit] = useState("طن");
  const [isDirectProductDropdownOpen, setIsDirectProductDropdownOpen] = useState(false);
  const [directQuantity, setDirectQuantity] = useState<number>(1);
  const [directPurchasePrice, setDirectPurchasePrice] = useState<number>(0);
  const [directSalesPrice, setDirectSalesPrice] = useState<number>(0);
  const [directIsTaxable, setDirectIsTaxable] = useState<boolean>(false);
  
  const [directSupplierPaymentTerm, setDirectSupplierPaymentTerm] = useState<'immediate' | 'credit'>('credit');
  const [directSupplierPaymentMethod, setDirectSupplierPaymentMethod] = useState<'safe' | 'bank'>('safe');
  const [directSupplierPaymentSourceId, setDirectSupplierPaymentSourceId] = useState('');

  const [directCustomerPaymentTerm, setDirectCustomerPaymentTerm] = useState<'immediate' | 'credit'>('immediate');
  const [directCustomerPaymentMethod, setDirectCustomerPaymentMethod] = useState<'safe' | 'bank'>('safe');
  const [directCustomerPaymentSourceId, setDirectCustomerPaymentSourceId] = useState('');

  const [directLoadingType, setDirectLoadingType] = useState<'site' | 'delivered'>('site');
  const [directFreight, setDirectFreight] = useState<number>(0);
  const [directContractorId, setDirectContractorId] = useState<string>("");
  const [directDestination, setDirectDestination] = useState<string>("");

  // Customer Inline Add State
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [newCustNameAr, setNewCustomerNameAr] = stringState("");
  const [newCustNameEn, setNewCustomerNameEn] = stringState("");
  const [newCustPhone, setNewPhone] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustVat, setNewCustVat] = useState("");

  // Product Search State
  const [isProductSearchOpen, setIsProductSearchOpen] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [activeItemIndexForProductSearch, setActiveItemIndexForProductSearch] = useState<number | null>(null);

  function pcmToBase64(data: string) {
    return data; // placeholder for string state helpers
  }

  function stringState(init: string): [string, React.Dispatch<React.SetStateAction<string>>] {
    return useState(init);
  }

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

    const rate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
    const { vatAmount, total } = calculateRowTotal(
      item.quantity || 1,
      item.price || 0,
      rate
    );
    item.vatRate = rate;
    item.vatAmount = vatAmount;
    item.total = total;

    items[activeItemIndexForProductSearch] = item;
    setInvoiceItems(items);
    
    setIsProductSearchOpen(false);
    setActiveItemIndexForProductSearch(null);
  };

  const handleEditClick = (inv: Invoice) => {
    setEditingInvoice(inv);
    setSelectedCustomerId(inv.customerId);
    setInvoiceType(inv.type);
    setPaymentTerm(inv.paymentTerm);
    setPaymentMethod(inv.paymentMethod || 'safe');
    setPaymentSourceId(inv.paymentSourceId || '');
    setNotes(inv.notes || "");
    setInvoiceItems(inv.items);
    setDiscountPercent(inv.discountPercent || 0);
    setLoadingType(inv.loadingType || 'site');
    setDestination(inv.destination || '');
    setFreight(inv.freight || 0);
    setContractorId(inv.contractorId || '');
    
    // Set isTaxable based on whether invoice has any VAT rate/amount > 0
    const hasTax = inv.vatTotal > 0 || inv.items.some(it => (it.vatRate || 0) > 0);
    setIsTaxable(hasTax);
    
    setIsCreateModalOpen(true);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ar-SA", {
      style: "currency",
      currency: settings.currency,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Filtered Invoices
  const filteredInvoices = invoices.filter(inv => {
    const customer = customers.find(c => c.id === inv.customerId);
    const matchesSearch = 
      inv.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.date.includes(searchTerm) ||
      (customer?.nameAr || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer?.nameEn || "").toLowerCase().includes(searchTerm.toLowerCase());
    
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
      { id: Date.now().toString(), name: "", quantity: 1, price: 0, vatRate: rate, vatAmount: 0, total: 0, unit: "طن" }
    ]);
  };

  // Remove Item Row
  const removeItemRow = (index: number) => {
    if (invoiceItems.length > 1) {
      setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
    }
  };

  // Save new Customer inline
  const handleSaveCustomerInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustNameAr) return;

    const newCustomer: Customer = {
      id: "cust_" + Date.now().toString(),
      nameAr: newCustNameAr,
      nameEn: newCustNameEn || newCustNameAr,
      phone: newCustPhone,
      email: newCustEmail,
      vatNumber: newCustVat,
      balance: 0
    };

    onAddCustomer(newCustomer);
    setSelectedCustomerId(newCustomer.id);
    setIsAddCustomerOpen(false);
    
    // Reset fields
    setNewCustomerNameAr("");
    setNewCustomerNameEn("");
    setNewPhone("");
    setNewCustEmail("");
    setNewCustVat("");
  };

  // Save Invoice
  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    
    // Calculate total sums
    let subtotalSum = 0;
    invoiceItems.forEach(item => {
      const basePrice = item.price || 0;
      const priceAfterFreight = basePrice;
      subtotalSum += (item.quantity || 1) * priceAfterFreight;
    });

    const discountAmount = subtotalSum * (discountPercent / 100);
    const taxableSubtotal = Math.max(0, subtotalSum - discountAmount);
    const vatRate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
    
    let vatSum = 0;
    const finalItems: InvoiceItem[] = invoiceItems.map((item, idx) => {
      const qty = item.quantity || 1;
      const enteredPrice = item.price || 0;
      const priceAfterFreight = enteredPrice;
      const rowSubtotal = qty * priceAfterFreight;
      
      // Proportional discount distribution
      const rowDiscount = subtotalSum > 0 ? (rowSubtotal / subtotalSum) * discountAmount : 0;
      const rowTaxable = Math.max(0, rowSubtotal - rowDiscount);
      const rowVat = rowTaxable * vatRate;
      vatSum += rowVat;

      return {
        id: item.id || idx.toString(),
        name: item.name || "خدمات عامة",
        quantity: qty,
        price: priceAfterFreight,
        vatRate: vatRate,
        vatAmount: rowVat,
        total: rowSubtotal + rowVat
      };
    });

    const totalQty = invoiceItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const calculatedFreight = loadingType === 'delivered' ? (freight || 0) * totalQty : 0;
    const totalSum = taxableSubtotal + vatSum + calculatedFreight;

    const dateToday = new Date();
    const formattedToday = `${dateToday.getFullYear()}-${String(dateToday.getMonth() + 1).padStart(2, '0')}-${String(dateToday.getDate()).padStart(2, '0')}`;
    
    const dueDate = new Date();
    dueDate.setDate(dateToday.getDate() + dueDateDays);
    const formattedDueDate = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')}`;

    const fallbackSourceId = paymentMethod === 'safe' ? (safes[0]?.id || "") : (banks[0]?.id || "");
    const finalPaymentSourceId = paymentSourceId || fallbackSourceId;

    if (editingInvoice) {
      const updatedInvoice: Invoice = {
        ...editingInvoice,
        customerId: selectedCustomerId,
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
        destination: destination,
        freight: loadingType === 'delivered' ? freight : 0,
        freightTotal: loadingType === 'delivered' ? calculatedFreight : 0,
        contractorId: loadingType === 'delivered' ? contractorId : undefined
      };
      onUpdateInvoice?.(updatedInvoice);
      setEditingInvoice(null);
    } else {
      const invoiceNumber = `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`;
      const newInvoice: Invoice = {
        id: "inv_" + Date.now().toString(),
        number: invoiceNumber,
        date: formattedToday,
        dueDate: formattedDueDate,
        customerId: selectedCustomerId,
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
        destination: destination,
        freight: loadingType === 'delivered' ? freight : 0,
        freightTotal: loadingType === 'delivered' ? calculatedFreight : 0,
        contractorId: loadingType === 'delivered' ? contractorId : undefined
      };
      onAddInvoice(newInvoice);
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
    setDestination('');
    setFreight(0);
    setContractorId('');
  };

  const handleSaveDirectInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directSupplierId || !directCustomerId || !directProductId) {
      alert("الرجاء اختيار المورد والعميل والصنف لإتمام الفاتورة المباشرة.");
      return;
    }

    const product = products.find(p => p.id === directProductId);
    if (!product) return;

    const qty = Number(directQuantity) || 1;
    const pPrice = Number(directPurchasePrice) || 0;
    const sPrice = Number(directSalesPrice) || 0;

    const rate = directIsTaxable ? ((settings.taxRate ?? 15) / 100) : 0;

    const pSubtotal = qty * pPrice;
    const pVat = pSubtotal * rate;
    const pTotal = pSubtotal + pVat;

    // Sales price is inclusive of freight, so item price is price minus freight
    const sItemPrice = sPrice - (directLoadingType === 'delivered' ? (directFreight || 0) : 0);
    const sSubtotal = qty * sItemPrice;
    const sVat = sSubtotal * rate;
    const directFreightTotal = directLoadingType === 'delivered' ? (directFreight || 0) * qty : 0;
    const sTotal = sSubtotal + sVat + directFreightTotal;

    const dateToday = new Date();
    const formattedToday = `${dateToday.getFullYear()}-${String(dateToday.getMonth() + 1).padStart(2, '0')}-${String(dateToday.getDate()).padStart(2, '0')}`;
    
    const dueDate = new Date();
    dueDate.setDate(dateToday.getDate() + 30);
    const formattedDueDate = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')}`;

    // 1. Generate Purchase Invoice
    const purchaseInvoiceNum = `PUR-2026-${String((purchaseInvoices?.length || 0) + 1).padStart(3, "0")}`;
    const newPurchaseInvoice: PurchaseInvoice = {
      id: "pur_inv_" + Date.now().toString() + "_p",
      number: purchaseInvoiceNum,
      date: formattedToday,
      dueDate: formattedDueDate,
      supplierId: directSupplierId,
      type: "simplified",
      items: [
        {
          id: product.id,
          name: product.nameAr,
          quantity: qty,
          price: pPrice,
          vatRate: rate,
          vatAmount: pVat,
          total: pTotal,
          unit: directUnit
        }
      ],
      subtotal: pSubtotal,
      vatTotal: pVat,
      discount: 0,
      total: pTotal,
      status: directSupplierPaymentTerm === 'immediate' ? "paid" : "unpaid",
      paymentTerm: directSupplierPaymentTerm,
      paymentMethod: directSupplierPaymentTerm === 'immediate' ? directSupplierPaymentMethod : undefined,
      paymentSourceId: directSupplierPaymentTerm === 'immediate' ? (directSupplierPaymentSourceId || (directSupplierPaymentMethod === 'safe' ? (safes[0]?.id || "") : (banks[0]?.id || ""))) : undefined,
      loadingType: directLoadingType,
      freight: 0,
      freightTotal: 0,
      destination: directLoadingType === 'delivered' ? directDestination : ""
    };

    // 2. Generate Sales Invoice
    const salesInvoiceNum = `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`;
    const newSalesInvoice: Invoice = {
      id: "inv_" + Date.now().toString() + "_s",
      number: salesInvoiceNum,
      date: formattedToday,
      dueDate: formattedDueDate,
      customerId: directCustomerId,
      type: "simplified",
      items: [
        {
          id: product.id,
          name: product.nameAr,
          quantity: qty,
          price: sItemPrice,
          vatRate: rate,
          vatAmount: sVat,
          total: sSubtotal + sVat, // product item total remains without freight
          unit: directUnit
        }
      ],
      subtotal: sSubtotal,
      vatTotal: sVat,
      discount: 0,
      total: sTotal, // Customer total includes freight
      status: directCustomerPaymentTerm === 'immediate' ? "paid" : "unpaid",
      paymentTerm: directCustomerPaymentTerm,
      paymentMethod: directCustomerPaymentTerm === 'immediate' ? directCustomerPaymentMethod : undefined,
      paymentSourceId: directCustomerPaymentTerm === 'immediate' ? (directCustomerPaymentSourceId || (directCustomerPaymentMethod === 'safe' ? (safes[0]?.id || "") : (banks[0]?.id || ""))) : undefined,
      loadingType: directLoadingType,
      freight: directLoadingType === 'delivered' ? directFreight : 0,
      freightTotal: directLoadingType === 'delivered' ? directFreightTotal : 0,
      contractorId: directLoadingType === 'delivered' ? (directContractorId || undefined) : undefined,
      destination: directLoadingType === 'delivered' ? directDestination : "",
      supplierId: directSupplierId
    };

    // Save purchase invoice
    if (onAddPurchaseInvoice) {
      onAddPurchaseInvoice(newPurchaseInvoice);
    }
    // Save sales invoice
    onAddInvoice(newSalesInvoice);

    setIsDirectModalOpen(false);

    // Reset direct invoice state
    setDirectSupplierId("");
    setDirectCustomerId("");
    setDirectProductId("");
    setDirectProductSearch("");
    setDirectUnit("طن");
    setIsDirectProductDropdownOpen(false);
    setDirectQuantity(1);
    setDirectPurchasePrice(0);
    setDirectSalesPrice(0);
    setDirectIsTaxable(false);
    setDirectLoadingType("site");
    setDirectFreight(0);
    setDirectContractorId("");
    setDirectDestination("");
  };

  // Print Invoice Action
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Quick Actions */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-sans">إدارة الفواتير والمبيعات</h1>
          <p className="text-xs text-slate-500 font-sans mt-1">عرض، إنشاء وطباعة الفواتير الضريبية والمبسطة المتوافقة مع متطلبات الفوترة الإلكترونية</p>
        </div>
        <div className="flex gap-2">
          <button 
            id="create-direct-invoice-btn"
            onClick={() => {
              setIsDirectModalOpen(true);
              // Set defaults to avoid blank drop-downs
              if (customers.length > 0) setDirectCustomerId(customers[0].id);
              if (suppliers.length > 0) setDirectSupplierId(suppliers[0].id);
              if (products.length > 0) {
                const firstProd = products[0];
                setDirectProductId(firstProd.id);
                setDirectProductSearch(firstProd.nameAr);
                setDirectUnit(firstProd.baseUnit || "طن");
                setDirectPurchasePrice(firstProd.purchasePrice || 0);
                setDirectSalesPrice(firstProd.salePrice1 || 0);
              } else {
                setDirectProductId("");
                setDirectProductSearch("");
                setDirectUnit("طن");
                setDirectPurchasePrice(0);
                setDirectSalesPrice(0);
              }
              setDirectQuantity(1);
              setDirectIsTaxable(false);
            }}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs font-sans"
          >
            <ArrowDownUp className="w-4 h-4" />
            <span>فاتورة مباشرة (شراء وبيع فوراً)</span>
          </button>
          <button 
            id="create-new-invoice-btn"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء فاتورة جديدة</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
          <input 
            type="text" 
            placeholder="البحث برقم الفاتورة أو اسم العميل..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl pr-9 pl-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
          />
        </div>
        {/* Filters */}
        <div className="md:col-span-2 flex gap-2">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
          >
            <option value="all">كل الفواتير (All)</option>
            <option value="paid">مدفوعة (Paid)</option>
            <option value="unpaid">غير مدفوعة (Unpaid)</option>
            <option value="overdue">متأخرة السداد (Overdue)</option>
            <option value="draft">مسودة (Draft)</option>
          </select>
        </div>
      </div>

      {/* Invoices List Grid/Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-2xs font-bold text-slate-500 bg-slate-50/50">
                <th className="py-3 px-4 font-sans rounded-r-2xl">رقم الفاتورة</th>
                <th className="py-3 px-4 font-sans">نوع الفاتورة</th>
                <th className="py-3 px-4 font-sans">العميل</th>
                <th className="py-3 px-4 font-sans">تاريخ الإصدار</th>
                <th className="py-3 px-4 font-sans">تاريخ الاستحقاق</th>
                <th className="py-3 px-4 font-sans">المبلغ الإجمالي (شامل الضريبة)</th>
                <th className="py-3 px-4 font-sans">الحالة</th>
                <th className="py-3 px-4 font-sans rounded-l-2xl text-center">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => {
                  const customer = customers.find(c => c.id === inv.customerId);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">{inv.number}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold font-sans ${
                          inv.type === 'simplified' 
                            ? 'bg-sky-50 text-sky-700 border border-sky-100' 
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                        }`}>
                          {inv.type === 'simplified' ? 'فاتورة مبسطة' : 'فاتورة ضريبية'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-sans">
                        <div className="font-medium text-slate-800">{customer?.nameAr}</div>
                        <div className="text-3xs text-slate-400 font-mono">{customer?.nameEn}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{inv.date}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{inv.dueDate}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">{formatCurrency(inv.total)}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-3xs font-semibold font-sans ${
                          inv.status === 'paid' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : (inv.paidAmount || 0) > 0
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : inv.status === 'overdue'
                            ? 'bg-rose-50 text-rose-700 border border-rose-100'
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {inv.status === 'paid' 
                            ? 'مدفوعة' 
                            : (inv.paidAmount || 0) > 0
                            ? `مدفوعة جزئياً (${formatCurrency(inv.paidAmount || 0)})`
                            : inv.status === 'overdue' 
                            ? 'متأخرة' 
                            : 'غير مدفوعة'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            id={`view-invoice-${inv.id}`}
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg transition-all cursor-pointer"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleEditClick(inv)}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-lg transition-all cursor-pointer"
                            title="تعديل الفاتورة"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {inv.status !== 'paid' && (
                            <button 
                              onClick={() => onUpdateInvoiceStatus(inv.id, 'paid')}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-all cursor-pointer"
                              title="تسجيل كمدفوعة"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => onDeleteInvoice(inv.id)}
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
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-sans">
                    لا توجد فواتير مطابقة للبحث أو معايير الفرز.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail / Print Preview Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto print:static print:bg-white print:p-0">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col print:max-h-none print:shadow-none print:border-none print:rounded-none">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-700" />
                <span className="font-bold text-slate-800 font-sans text-sm">عرض وطباعة فاتورة {selectedInvoice.number}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة (Print)</span>
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Page Content */}
            <div id="print-area" className="p-8 space-y-8 bg-white overflow-y-auto text-right print:p-0 font-bold">
              
              {/* ZATCA Compliant Header */}
              <div className="flex justify-between items-start gap-4 border-b pb-6">
                <div>
                  <h1 className="text-lg font-black text-slate-900 font-sans">{settings.companyNameAr}</h1>
                  <h2 className="text-xs font-bold text-slate-500 font-mono mt-0.5">{settings.companyNameEn}</h2>
                  <p className="text-3xs text-slate-400 font-sans mt-2">{settings.addressAr}</p>
                  <p className="text-3xs text-slate-400 font-mono">{settings.addressEn}</p>
                  <div className="text-2xs text-slate-700 font-sans mt-2 flex flex-col gap-1">
                    <span><strong>الرقم الضريبي / VAT ID:</strong> <span className="font-mono">{settings.vatNumber}</span></span>
                    <span><strong>السجل التجاري / CR:</strong> <span className="font-mono">{settings.commercialRegistration}</span></span>
                  </div>
                </div>
                {/* Logo Text/Image representation */}
                <div className="text-left">
                  <div className="bg-slate-950 text-white px-4 py-2 rounded-xl inline-block font-black tracking-tight text-center">
                    <div className="text-xs font-sans">{settings.logoText}</div>
                    <div className="text-[8px] font-mono opacity-60">ACCOUNTING</div>
                  </div>
                  <div className="text-2xs font-extrabold text-slate-800 font-sans mt-3 text-left">
                    {selectedInvoice.type === 'simplified' ? (
                      <>
                        <div>فاتورة ضريبية مبسطة</div>
                        <div className="font-mono text-slate-400">Simplified Tax Invoice</div>
                      </>
                    ) : (
                      <>
                        <div>فاتورة ضريبية</div>
                        <div className="font-mono text-slate-400">Tax Invoice</div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Invoice Metadata Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-3xs font-bold text-slate-400 font-sans">رقم الفاتورة / Invoice No</span>
                  <div className="text-xs font-black text-slate-800 font-mono mt-0.5">{selectedInvoice.number}</div>
                </div>
                <div>
                  <span className="text-3xs font-bold text-slate-400 font-sans">تاريخ الإصدار / Issue Date</span>
                  <div className="text-xs font-semibold text-slate-800 font-mono mt-0.5">{selectedInvoice.date}</div>
                </div>
                <div>
                  <span className="text-3xs font-bold text-slate-400 font-sans">تاريخ الاستحقاق / Due Date</span>
                  <div className="text-xs font-semibold text-slate-800 font-mono mt-0.5">{selectedInvoice.dueDate}</div>
                </div>
                <div>
                  <span className="text-3xs font-bold text-slate-400 font-sans">الحالة / Status</span>
                  <div className="mt-0.5">
                    <span className={`px-2 py-0.5 rounded-full text-3xs font-semibold ${
                      selectedInvoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {selectedInvoice.status === 'paid' ? 'مدفوعة' : 'مستحقة'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Buyer / Client Details */}
              <div className="border border-slate-100 p-4 rounded-2xl">
                <h3 className="text-2xs font-bold text-slate-400 font-sans mb-2">العميل (المشتري) / Buyer (Client)</h3>
                {(() => {
                  const customer = customers.find(c => c.id === selectedInvoice.customerId);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500 font-sans">الاسم / Name:</span>
                        <div className="font-bold text-slate-800 font-sans">{customer?.nameAr}</div>
                        <div className="text-3xs text-slate-400 font-mono">{customer?.nameEn}</div>
                      </div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-slate-500 font-sans">الهاتف / Phone:</span> <span className="font-mono text-slate-700">{customer?.phone || 'غير مسجل'}</span>
                        </div>
                        {customer?.vatNumber && (
                          <div>
                            <span className="text-slate-500 font-sans">الرقم الضريبي للمنشأة / Buyer VAT:</span> <span className="font-mono font-bold text-slate-700">{customer.vatNumber}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Shipping & Loading Details */}
              {(selectedInvoice.loadingType || selectedInvoice.destination) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 mt-4">
                  <div>
                    <span className="text-3xs font-bold text-slate-400 font-sans">نوع التحميل / Loading Type</span>
                    <div className="text-xs font-bold text-slate-800 font-sans mt-0.5">
                      {selectedInvoice.loadingType === 'delivered' ? 'وصال (واصل للموقع)' : 'أرضه'}
                    </div>
                  </div>
                  {selectedInvoice.destination && (
                    <div>
                      <span className="text-3xs font-bold text-slate-400 font-sans">جهة الوصول / Destination</span>
                      <div className="text-xs font-bold text-slate-800 font-sans mt-0.5">{selectedInvoice.destination}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Invoice Items Table */}
              <div className="overflow-hidden border border-slate-100 rounded-xl">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-slate-150 text-3xs font-bold text-slate-600 bg-slate-50">
                      <th className="py-2.5 px-3 font-sans">البند / Item Description</th>
                      <th className="py-2.5 px-3 font-sans">الكمية / Qty</th>
                      <th className="py-2.5 px-3 font-sans">سعر الوحدة / Price</th>
                      <th className="py-2.5 px-3 font-sans">الخاضع للضريبة / Subtotal</th>
                      <th className="py-2.5 px-3 font-sans">نسبة الضريبة / VAT %</th>
                      <th className="py-2.5 px-3 font-sans">مبلغ الضريبة / VAT</th>
                      <th className="py-2.5 px-3 font-sans text-left">المجموع الإجمالي / Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {selectedInvoice.items.map((item, idx) => {
                      const rowSubtotal = item.quantity * item.price;
                      return (
                        <tr key={idx} className="text-slate-700 font-sans">
                          <td className="py-3 px-3 font-medium text-slate-900">{item.name}</td>
                          <td className="py-3 px-3 font-mono">{item.quantity} {item.unit || "طن"}</td>
                          <td className="py-3 px-3 font-mono">{formatCurrency(item.price)}</td>
                          <td className="py-3 px-3 font-mono">{formatCurrency(rowSubtotal)}</td>
                          <td className="py-3 px-3 font-mono">{item.vatRate * 100}%</td>
                          <td className="py-3 px-3 font-mono text-indigo-600">{formatCurrency(item.vatAmount)}</td>
                          <td className="py-3 px-3 font-bold text-slate-900 font-mono text-left">{formatCurrency(item.total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Total Calculation & QR Code Section */}
              <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end gap-6 pt-4 border-t">
                {/* ZATCA Compliant QR Code Card */}
                <div className="flex items-center gap-3.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="w-24 h-24 bg-white p-1 rounded-xl border flex items-center justify-center">
                    <img 
                      src={getZatcaQrImageUrl(
                        settings.companyNameAr,
                        settings.vatNumber,
                        `${selectedInvoice.date}T10:00:00Z`,
                        selectedInvoice.total,
                        selectedInvoice.vatTotal
                      )} 
                      alt="ZATCA Electronic Invoice QR Code" 
                      className="w-full h-full"
                    />
                  </div>
                  <div>
                    <span className="text-3xs font-extrabold text-slate-700 font-sans">رمز الاستجابة السريع للفوترة الإلكترونية</span>
                    <p className="text-[9px] text-slate-400 font-sans mt-0.5 leading-relaxed max-w-xs">مسح الكود بكاميرا الجوال أو تطبيق الزكاة والضريبة للتحقق من امتثال الفاتورة لمتطلبات الفوترة من هيئة الزكاة والضريبة والجمارك بالمملكة العربية السعودية.</p>
                  </div>
                </div>

                {/* Final Totals Box */}
                <div className="w-full sm:w-72 space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-sans">المجموع قبل الخصم / Subtotal:</span>
                    <span className="font-bold text-slate-800 font-mono">{formatCurrency(selectedInvoice.subtotal)}</span>
                  </div>
                  {selectedInvoice.discount > 0 && (
                    <div className="flex justify-between items-center py-1 text-rose-600">
                      <span className="font-sans font-medium">الخصم / Discount ({selectedInvoice.discountPercent || 0}%):</span>
                      <span className="font-bold font-mono">-{formatCurrency(selectedInvoice.discount)}</span>
                    </div>
                  )}
                  {selectedInvoice.vatTotal > 0 && (
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-sans">المبلغ الخاضع للضريبة / Taxable Amount:</span>
                      <span className="font-bold text-slate-800 font-mono">{formatCurrency(selectedInvoice.subtotal - selectedInvoice.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-1 border-b pb-2">
                    <span className="text-slate-500 font-sans">ضريبة القيمة المضافة / VAT Amount:</span>
                    <span className="font-bold text-indigo-600 font-mono">{formatCurrency(selectedInvoice.vatTotal)}</span>
                  </div>
                  {selectedInvoice.loadingType === 'delivered' && (selectedInvoice.freightTotal || 0) > 0 && (
                    <div className="flex justify-between items-center py-1 border-b pb-2">
                      <span className="text-slate-500 font-sans">النولون (واصل للموقع) / Freight:</span>
                      <span className="font-bold text-amber-600 font-mono">+{formatCurrency(selectedInvoice.freightTotal || 0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-2 bg-slate-50 px-3 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-900 font-sans">الصافي النهائي / Total:</span>
                    <span className="text-base font-black text-emerald-600 font-mono">{formatCurrency(selectedInvoice.total)}</span>
                  </div>
                  {selectedInvoice.paidAmount !== undefined && selectedInvoice.paidAmount > 0 && (
                    <div className="space-y-1.5 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-3xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-sans">المسدد / Paid Amount:</span>
                        <span className="font-bold text-emerald-600 font-mono">{formatCurrency(selectedInvoice.paidAmount)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-sans">المتبقي / Remaining Amount:</span>
                        <span className="font-bold text-rose-600 font-mono">
                          {formatCurrency(Math.max(0, selectedInvoice.total - selectedInvoice.paidAmount))}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Extra terms or invoice footer */}
              {selectedInvoice.notes && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-3xs text-slate-500 font-sans">
                  <strong>ملاحظات وشروط إضافية:</strong>
                  <p className="mt-1 leading-relaxed">{selectedInvoice.notes}</p>
                </div>
              )}

              {/* Compliant Footer signature block */}
              <div className="pt-8 border-t text-center text-3xs text-slate-400 font-sans flex justify-between">
                <span>توقيع المحاسب / Accountant Signature</span>
                <span>المستلم / Receiver Signature</span>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* CREATE INVOICE FULLSCREEN/DRAWER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-sm">
                {editingInvoice ? `تعديل الفاتورة رقم ${editingInvoice.number}` : "إنشاء فاتورة جديدة (New Invoice)"}
              </span>
              <button 
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setEditingInvoice(null);
                  setIsTaxable(false);
                  setDiscountPercent(0);
                  setInvoiceItems([{ id: "1", name: "", quantity: 1, price: 0, vatRate: 0, vatAmount: 0, total: 0 }]);
                  setNotes("");
                  setLoadingType('site');
                  setDestination('');
                  setFreight(0);
                  setContractorId('');
                }}
                className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveInvoice} className="p-6 space-y-6 overflow-y-auto">
              
              {/* Type and Customer row */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                
                {/* Type */}
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">نوع الفاتورة / Invoice Type</label>
                  <select 
                    value={invoiceType}
                    onChange={(e) => setInvoiceType(e.target.value as InvoiceType)}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="simplified">مبسطة للأفراد (Simplified)</option>
                    <option value="tax">فاتورة ضريبية B2B (Tax Invoice)</option>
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

                {/* Customer */}
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-3xs font-bold text-slate-500 font-sans">العميل / Customer</label>
                    <button 
                      type="button"
                      onClick={() => setIsAddCustomerOpen(true)}
                      className="text-4xs font-bold text-emerald-600 hover:text-emerald-700 font-sans cursor-pointer"
                    >
                      + عميل جديد
                    </button>
                  </div>
                  <select 
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                    required
                  >
                    {customers.map(cust => (
                      <option key={cust.id} value={cust.id}>{cust.nameAr}</option>
                    ))}
                  </select>
                </div>

                {/* شروط الدفع */}
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">شروط الدفع / Payment Terms</label>
                  <select 
                    value={paymentTerm}
                    onChange={(e) => {
                      const val = e.target.value as 'immediate' | 'credit';
                      setPaymentTerm(val);
                      if (val === 'immediate') {
                        setDueDateDays(0);
                      } else {
                        setDueDateDays(30);
                      }
                    }}
                    className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer font-bold"
                  >
                    <option value="credit">آجل (Credit / On Account)</option>
                    <option value="immediate">دفع فوري (Cash / Immediate)</option>
                  </select>
                </div>

                {/* تفاصيل الدفع الفوري */}
                {paymentTerm === 'immediate' && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-3xs font-bold text-slate-500 font-sans">مستودع النقدية / Payment Method *</label>
                      <select 
                        value={paymentMethod}
                        onChange={(e) => {
                          const method = e.target.value as 'safe' | 'bank';
                          setPaymentMethod(method);
                          setPaymentSourceId(method === 'safe' ? (safes[0]?.id || '') : (banks[0]?.id || ''));
                        }}
                        className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer font-bold"
                      >
                        <option value="safe">خزينة نقدية (Cash Safe)</option>
                        <option value="bank">حساب بنكي (Bank Account)</option>
                      </select>
                    </div>

                    {paymentMethod === 'safe' ? (
                      <div className="space-y-1.5">
                        <label className="text-3xs font-bold text-slate-500 font-sans">اختر الخزينة / Cash Safe *</label>
                        <select 
                          value={paymentSourceId}
                          onChange={(e) => setPaymentSourceId(e.target.value)}
                          className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer font-bold"
                          required
                        >
                          <option value="">-- اختر الخزينة --</option>
                          {safes.map(s => (
                            <option key={s.id} value={s.id}>{s.nameAr} (الرصيد المتوفر: {s.balance} ر.س)</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="text-3xs font-bold text-slate-500 font-sans">اختر الحساب البنكي / Bank Account *</label>
                        <select 
                          value={paymentSourceId}
                          onChange={(e) => setPaymentSourceId(e.target.value)}
                          className="w-full text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer font-bold"
                          required
                        >
                          <option value="">-- اختر الحساب البنكي --</option>
                          {banks.map(b => (
                            <option key={b.id} value={b.id}>{b.bankName} - {b.accountNumber} (الرصيد المتوفر: {b.balance} ر.س)</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

              </div>

              {/* Customer Inline Add Box */}
              {isAddCustomerOpen && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-4">
                  <h4 className="text-2xs font-bold text-slate-700 font-sans">تسجيل عميل جديد سريع</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <input 
                      type="text" 
                      placeholder="الاسم بالعربية *" 
                      value={newCustNameAr}
                      onChange={(e) => setNewCustomerNameAr(e.target.value)}
                      className="bg-white rounded-lg p-2.5 border text-xs text-slate-800 focus:outline-none font-sans"
                      required={isAddCustomerOpen}
                    />
                    <input 
                      type="text" 
                      placeholder="Name in English" 
                      value={newCustNameEn}
                      onChange={(e) => setNewCustomerNameEn(e.target.value)}
                      className="bg-white rounded-lg p-2.5 border text-xs text-slate-800 focus:outline-none font-sans"
                    />
                    <input 
                      type="text" 
                      placeholder="رقم الجوال" 
                      value={newCustPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="bg-white rounded-lg p-2.5 border text-xs text-slate-800 focus:outline-none font-mono"
                    />
                    <input 
                      type="text" 
                      placeholder="الرقم الضريبي (إن وجد)" 
                      value={newCustVat}
                      onChange={(e) => setNewCustVat(e.target.value)}
                      className="bg-white rounded-lg p-2.5 border text-xs text-slate-800 focus:outline-none font-mono"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={handleSaveCustomerInline}
                      className="bg-emerald-600 text-white font-semibold text-3xs px-4 py-2 rounded-lg"
                    >
                      حفظ العميل
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsAddCustomerOpen(false)}
                      className="bg-slate-200 text-slate-700 font-semibold text-3xs px-4 py-2 rounded-lg"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {/* Shipping and Loading Section */}
              <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-800 font-sans">معلومات التحميل والتوصيل / Shipping Details</h4>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-3xs font-bold text-slate-500 font-sans">نوع التحميل *</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLoadingType('site');
                          setDestination('');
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
                      <div className="space-y-1">
                        <label className="text-3xs font-bold text-slate-500 font-sans">جهة الوصول (مكان الوصول) *</label>
                        <input
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder="اكتب جهة الوصول..."
                          className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none"
                          required={loadingType === 'delivered'}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-3xs font-bold text-slate-500 font-sans">قيمة النولون (ثمن النقله) *</label>
                        <input
                          type="number"
                          value={freight || ""}
                          onChange={(e) => setFreight(parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-100 mt-1 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-3xs font-bold text-slate-500 font-sans">المقاول (صاحب النقله) *</label>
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
                  )}
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-3">
                <span className="text-3xs font-bold text-slate-500 font-sans">بنود الفاتورة / Invoice Line Items</span>
                
                {invoiceItems.map((item, idx) => {
                  const matchingProduct = products.find(p => p.id === item.id);
                  const availableStock = matchingProduct ? matchingProduct.stock : 0;
                  const stockUnit = matchingProduct ? matchingProduct.baseUnit : (item.unit || "طن");
                  return (
                    <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      {/* Item Name */}
                      <div className="md:col-span-4 space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] text-slate-400 font-sans">وصف الخدمة أو المنتج / Item Description</label>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveItemIndexForProductSearch(idx);
                              setProductSearchQuery("");
                              setIsProductSearchOpen(true);
                            }}
                            className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 hover:text-emerald-700 font-sans cursor-pointer transition-all px-1.5 py-0.5 bg-emerald-50 rounded-md"
                          >
                            <PackageSearch className="w-3 h-3" />
                            <span>بحث 🔍</span>
                          </button>
                        </div>
                        <input 
                          type="text" 
                          required
                          value={item.name}
                          onChange={(e) => updateItemRow(idx, "name", e.target.value)}
                          placeholder="أدخل وصف البند والخدمة..."
                          className="w-full bg-white rounded-lg px-2.5 py-1.5 text-xs border focus:outline-none text-slate-800 font-sans"
                        />
                        {matchingProduct && (
                          <div className="text-[10px] text-slate-500 font-bold mt-1 bg-amber-50/70 border border-amber-100 rounded-lg px-2 py-0.5 inline-flex items-center gap-1">
                            <span>رصيد المخزن الحالي:</span>
                            <span className="font-mono text-amber-600 font-black">{availableStock}</span>
                            <span>{stockUnit}</span>
                          </div>
                        )}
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
                      <label className="text-[10px] text-slate-400 font-sans">الكمية</label>
                      <input 
                        type="number" 
                        required
                        min="0.001"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => updateItemRow(idx, "quantity", e.target.value)}
                        className="w-full bg-white rounded-lg px-2.5 py-1.5 text-sm font-bold border border-slate-300 focus:outline-none font-mono text-center text-slate-800 min-w-[120px]"
                      />
                    </div>
                    {/* Unit Price */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[10px] text-slate-400 font-sans">سعر الوحدة</label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateItemRow(idx, "price", e.target.value)}
                        className="w-full bg-white rounded-lg px-2.5 py-1.5 text-xs border focus:outline-none font-mono text-left text-slate-800"
                      />
                    </div>
                    {/* Total info */}
                    <div className="md:col-span-1 text-left font-mono font-bold text-xs pb-2.5 text-slate-900">
                      {formatCurrency((item.quantity || 1) * (item.price || 0) * (1 + (isTaxable ? ((settings.taxRate ?? 15) / 100) : 0)))}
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

                <button 
                  type="button"
                  onClick={addItemRow}
                  className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-semibold font-sans pt-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة بند آخر / Add Item Line</span>
                </button>
              </div>

              {/* Note / Terms section */}
              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">شروط وملاحظات إضافية على الفاتورة</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: يرجى تحويل المبالغ لحساب الشركة البنكي رقم الـ IBAN..."
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans min-h-[60px]"
                />
              </div>

              {/* Summary and save row */}
              <div className="flex flex-col sm:flex-row justify-between items-end gap-4 pt-4 border-t">
                <div className="space-y-1.5 text-xs w-full sm:w-auto">
                  {(() => {
                    const subtotal = invoiceItems.reduce((sum, item) => {
                      const basePrice = item.price || 0;
                      const priceAfterFreight = basePrice;
                      return sum + ((item.quantity || 1) * priceAfterFreight);
                    }, 0);
                    const discountAmount = subtotal * (discountPercent / 100);
                    const taxable = Math.max(0, subtotal - discountAmount);
                    const rate = isTaxable ? ((settings.taxRate ?? 15) / 100) : 0;
                    const vatAmount = taxable * rate;
                    const totalQty = invoiceItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
                    const calculatedFreight = loadingType === 'delivered' ? (freight || 0) * totalQty : 0;
                    const grandTotal = taxable + vatAmount + calculatedFreight;
                    
                    return (
                      <div className="flex flex-col gap-1 text-right bg-slate-50 p-3 rounded-2xl border border-slate-100 min-w-[280px]">
                        <div className="flex justify-between gap-6 text-[10px] text-slate-500 font-sans">
                          <span>المجموع قبل الخصم / Subtotal:</span>
                          <span className="font-mono font-bold text-slate-700">{formatCurrency(subtotal)}</span>
                        </div>
                        {discountPercent > 0 && (
                          <div className="flex justify-between gap-6 text-[10px] text-rose-500 font-sans font-medium">
                            <span>خصم ({discountPercent}%) / Discount:</span>
                            <span className="font-mono font-bold">-{formatCurrency(discountAmount)}</span>
                          </div>
                        )}
                        {isTaxable && (
                          <>
                            <div className="flex justify-between gap-6 text-[10px] text-slate-500 font-sans">
                              <span>المبلغ الخاضع للضريبة / Taxable:</span>
                              <span className="font-mono font-bold text-slate-700">{formatCurrency(taxable)}</span>
                            </div>
                            <div className="flex justify-between gap-6 text-[10px] text-indigo-500 font-sans font-medium">
                              <span>ضريبة القيمة المضافة (%{settings.taxRate ?? 15}) / VAT:</span>
                              <span className="font-mono font-bold">+{formatCurrency(vatAmount)}</span>
                            </div>
                          </>
                        )}
                        {loadingType === 'delivered' && calculatedFreight > 0 && (
                          <div className="flex justify-between gap-6 text-[10px] text-amber-600 font-sans font-medium">
                            <span>قيمة النولون المضافة / Freight:</span>
                            <span className="font-mono font-bold">+{formatCurrency(calculatedFreight)}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-6 text-emerald-600 font-sans font-black text-sm border-t pt-1.5 mt-1 border-slate-200">
                          <span>الصافي النهائي / Grand Total:</span>
                          <span className="font-mono">{formatCurrency(grandTotal)}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="flex gap-2">
                  <button 
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    حفظ وإصدار الفاتورة
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-6 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DIRECT INVOICE MODAL (COMBINED PURCHASE & SALE) */}
      {isDirectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto font-sans">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-right" dir="rtl">
            
            {/* Header */}
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <ArrowDownUp className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-slate-800 text-sm">
                  فاتورة مباشرة: عملية شراء وبيع فورية في قالب واحد (Direct Invoice)
                </span>
              </div>
              <button 
                type="button"
                onClick={() => setIsDirectModalOpen(false)}
                className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveDirectInvoice} className="p-6 space-y-6 overflow-y-auto">
              
              {/* Section 1: Basic and Product Parameters */}
              <div className="bg-blue-50/20 border border-blue-100/50 p-4 rounded-2xl space-y-4">
                <h3 className="text-xs font-black text-blue-800 flex items-center gap-1">
                  <span className="w-1.5 h-3.5 bg-blue-600 rounded-xs"></span>
                  <span>البيانات الأساسية وتفاصيل السلعة</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  
                  {/* Product Selection with Search */}
                  <div className="space-y-1.5 text-right md:col-span-2 relative">
                    <label className="text-3xs font-bold text-slate-500">ابحث عن الصنف واختاره / Search & Select Product *</label>
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="🔍 اكتب اسم أو رمز الصنف للبحث..."
                        value={directProductSearch}
                        onChange={(e) => {
                          setDirectProductSearch(e.target.value);
                          setIsDirectProductDropdownOpen(true);
                        }}
                        onFocus={() => setIsDirectProductDropdownOpen(true)}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl pr-9 pl-8 py-2.5 border border-slate-200 focus:outline-none focus:border-blue-500 transition-all font-sans"
                      />
                      <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
                      
                      {directProductId && (
                        <button
                          type="button"
                          onClick={() => {
                            setDirectProductId("");
                            setDirectProductSearch("");
                            setDirectPurchasePrice(0);
                            setDirectSalesPrice(0);
                            setIsDirectProductDropdownOpen(true);
                          }}
                          className="absolute left-2.5 top-2.5 p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                          title="مسح الاختيار"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Search Results Dropdown */}
                    {isDirectProductDropdownOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setIsDirectProductDropdownOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl z-20 max-h-64 overflow-y-auto text-right">
                          {products.filter(p => {
                            const query = directProductSearch.toLowerCase();
                            return p.nameAr.toLowerCase().includes(query) || 
                                   p.nameEn.toLowerCase().includes(query) || 
                                   (p.internalCode && p.internalCode.toLowerCase().includes(query));
                          }).length === 0 ? (
                            <div className="p-4 text-xs text-slate-400 text-center font-sans">
                              لا توجد أصناف مطابقة للبحث
                            </div>
                          ) : (
                            products.filter(p => {
                              const query = directProductSearch.toLowerCase();
                              return p.nameAr.toLowerCase().includes(query) || 
                                     p.nameEn.toLowerCase().includes(query) || 
                                     (p.internalCode && p.internalCode.toLowerCase().includes(query));
                            }).map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setDirectProductId(p.id);
                                  setDirectProductSearch(p.nameAr);
                                  setDirectUnit(p.baseUnit || "طن");
                                  setDirectPurchasePrice(p.purchasePrice || 0);
                                  setDirectSalesPrice(p.salePrice1 || 0);
                                  setIsDirectProductDropdownOpen(false);
                                }}
                                className={`w-full text-right px-4 py-2.5 text-xs hover:bg-blue-50 transition-colors flex justify-between items-center border-b border-slate-50 last:border-0 ${directProductId === p.id ? 'bg-blue-50/50 font-bold' : ''}`}
                              >
                                <div className="flex flex-col text-right">
                                  <span className="text-slate-800 font-semibold">{p.nameAr}</span>
                                  <span className="text-4xs text-slate-400 font-mono mt-0.5">{p.nameEn} | الرمز: {p.internalCode || 'N/A'}</span>
                                </div>
                                <div className="text-left font-mono">
                                  <span className="text-4xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-sm">
                                    المخزون: {p.stock} {p.baseUnit || 'طن'}
                                  </span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Quantity and Unit Selection */}
                  <div className="space-y-1.5 text-right md:col-span-1">
                    <label className="text-3xs font-bold text-slate-500">الكمية والوحدة / Qty & Unit *</label>
                    <div className="flex gap-1.5">
                      <input 
                        type="number" 
                        min="0.001" 
                        step="any"
                        required
                        value={directQuantity}
                        onChange={(e) => setDirectQuantity(Number(e.target.value))}
                        className="flex-1 min-w-[140px] text-sm font-bold text-slate-800 bg-white rounded-xl px-3 py-2.5 border border-slate-250 focus:outline-none focus:border-blue-500 font-mono text-center shadow-xs"
                        placeholder="الكمية"
                      />
                      <select
                        value={directUnit}
                        onChange={(e) => setDirectUnit(e.target.value)}
                        className="w-2/5 min-w-[85px] text-xs text-slate-700 bg-white rounded-xl px-2 py-2.5 border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition-all cursor-pointer font-sans"
                      >
                        <option value="طن">طن (Ton)</option>
                        <option value="كجم">كجم (Kg)</option>
                        <option value="وحدة">وحدة / حبة</option>
                        <option value="متر">متر (Meter)</option>
                        <option value="كيس">كيس (Bag)</option>
                      </select>
                    </div>
                  </div>

                  {/* Tax Option */}
                  <div className="space-y-1.5 text-right">
                    <label className="text-3xs font-bold text-slate-500">تطبيق ضريبة القيمة المضافة / VAT Option</label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setDirectIsTaxable(false)}
                        className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${!directIsTaxable ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        غير ضريبية (0%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDirectIsTaxable(true)}
                        className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${directIsTaxable ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        ضريبية ({settings.taxRate ?? 15}%)
                      </button>
                    </div>
                  </div>

                  {/* General Date display */}
                  <div className="space-y-1.5 text-right">
                    <label className="text-3xs font-bold text-slate-500">تاريخ المعاملة / Date</label>
                    <div className="w-full text-xs text-slate-500 bg-slate-100/60 rounded-xl px-3 py-2.5 border border-slate-150 font-mono text-center">
                      {new Date().toISOString().split('T')[0]}
                    </div>
                  </div>

                </div>
              </div>

              {/* Section 1.5: Loading & Freight */}
              <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl space-y-4 text-right">
                <h3 className="text-xs font-black text-slate-800 flex items-center gap-1">
                  <span className="w-1.5 h-3.5 bg-slate-600 rounded-xs"></span>
                  <span>تفاصيل التحميل والنولون (النقل والشحن)</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Loading Type */}
                  <div className="space-y-1.5 text-right md:col-span-1">
                    <label className="text-3xs font-bold text-slate-500">نوع التحميل *</label>
                    <div className="flex bg-slate-150 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setDirectLoadingType('site');
                          setDirectFreight(0);
                          setDirectContractorId('');
                          setDirectDestination('');
                        }}
                        className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${directLoadingType === 'site' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        أرضه
                      </button>
                      <button
                        type="button"
                        onClick={() => setDirectLoadingType('delivered')}
                        className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${directLoadingType === 'delivered' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        وصال (واصل)
                      </button>
                    </div>
                  </div>

                  {directLoadingType === 'delivered' && (
                    <>
                      {/* Freight per Ton */}
                      <div className="space-y-1.5 text-right md:col-span-1">
                        <label className="text-3xs font-bold text-slate-500">سعر النولون للطن *</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          required={directLoadingType === 'delivered'}
                          value={directFreight || ""}
                          onChange={(e) => setDirectFreight(parseFloat(e.target.value) || 0)}
                          placeholder="سعر الطن"
                          className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-blue-500 text-center font-mono"
                        />
                      </div>

                      {/* Contractor selection */}
                      <div className="space-y-1.5 text-right md:col-span-1">
                        <label className="text-3xs font-bold text-slate-500">المقاول (صاحب النقله) *</label>
                        <select
                          required={directLoadingType === 'delivered'}
                          value={directContractorId}
                          onChange={(e) => setDirectContractorId(e.target.value)}
                          className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-blue-500"
                        >
                          <option value="">-- اختر المقاول --</option>
                          {suppliers.map(s => (
                            <option key={s.id} value={s.id}>{s.nameAr}</option>
                          ))}
                        </select>
                      </div>

                      {/* Destination */}
                      <div className="space-y-1.5 text-right md:col-span-1">
                        <label className="text-3xs font-bold text-slate-500">جهة الوصول (اختياري)</label>
                        <input
                          type="text"
                          value={directDestination}
                          onChange={(e) => setDirectDestination(e.target.value)}
                          placeholder="مكان الوصول"
                          className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-blue-500 text-center"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Section 2: Purchase and Sales Invoices - Combined in the same Template stacked */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Template Side A: Purchase (المشتريات) */}
                <div className="border border-slate-200 rounded-3xl p-5 space-y-4 bg-amber-50/5 text-right">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="text-xs font-black text-amber-700 flex items-center gap-1">
                      <span>📥 الجزء الأول: فاتورة الشراء من المورد</span>
                    </h4>
                    <span className="text-4xs font-mono text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded">PUR-AUTOGEN</span>
                  </div>

                  <div className="space-y-3">
                    {/* Supplier Selection */}
                    <div className="space-y-1 text-right">
                      <label className="text-3xs font-bold text-slate-500">المورد البائع / Supplier *</label>
                      <select
                        required
                        value={directSupplierId}
                        onChange={(e) => setDirectSupplierId(e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-amber-500"
                      >
                        <option value="">-- اختر المورد --</option>
                        {suppliers.map(s => (
                          <option key={s.id} value={s.id}>{s.nameAr}</option>
                        ))}
                      </select>
                    </div>

                    {/* Purchase Price */}
                    <div className="space-y-1 text-right">
                      <label className="text-3xs font-bold text-slate-500">سعر شراء الوحدة / Unit Purchase Price *</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        required
                        value={directPurchasePrice}
                        onChange={(e) => setDirectPurchasePrice(Number(e.target.value))}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-amber-500 font-mono text-center"
                      />
                    </div>

                    {/* Supplier Payment terms */}
                    <div className="grid grid-cols-2 gap-2 text-right">
                      <div className="space-y-1">
                        <label className="text-4xs font-bold text-slate-500">طريقة السداد للمورد</label>
                        <select
                          value={directSupplierPaymentTerm}
                          onChange={(e) => setDirectSupplierPaymentTerm(e.target.value as 'immediate' | 'credit')}
                          className="w-full text-4xs text-slate-700 bg-white rounded-lg px-2 py-1.5 border border-slate-250 cursor-pointer"
                        >
                          <option value="credit">آجل (على الحساب)</option>
                          <option value="immediate">نقدي (سداد فوري)</option>
                        </select>
                      </div>

                      {directSupplierPaymentTerm === 'immediate' && (
                        <div className="space-y-1">
                          <label className="text-4xs font-bold text-slate-500">مصدر السداد</label>
                          <div className="flex gap-1">
                            <select
                              value={directSupplierPaymentMethod}
                              onChange={(e) => setDirectSupplierPaymentMethod(e.target.value as 'safe' | 'bank')}
                              className="text-4xs text-slate-700 bg-white rounded-lg px-1 py-1.5 border border-slate-250 cursor-pointer flex-1"
                            >
                              <option value="safe">خزينة</option>
                              <option value="bank">بنك</option>
                            </select>
                            <select
                              value={directSupplierPaymentSourceId}
                              onChange={(e) => setDirectSupplierPaymentSourceId(e.target.value)}
                              className="text-4xs text-slate-700 bg-white rounded-lg px-1 py-1.5 border border-slate-250 cursor-pointer flex-1"
                            >
                              <option value="">-- اختر --</option>
                              {directSupplierPaymentMethod === 'safe' 
                                ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr}</option>)
                                : banks.map(b => <option key={b.id} value={b.id}>{b.bankName}</option>)
                              }
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Dynamic values for purchase */}
                    {(() => {
                      const sub = (directQuantity || 1) * (directPurchasePrice || 0);
                      const vat = sub * (directIsTaxable ? ((settings.taxRate ?? 15) / 100) : 0);
                      const tot = sub + vat;
                      return (
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100 text-3xs space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-500">القيمة الأساسية للشراء:</span>
                            <span className="font-mono font-bold text-slate-800">{formatCurrency(sub)}</span>
                          </div>
                          <div className="flex justify-between text-amber-700">
                            <span>ضريبة المشتريات المدفوعة:</span>
                            <span className="font-mono font-bold">+{formatCurrency(vat)}</span>
                          </div>
                          <div className="flex justify-between text-amber-900 font-extrabold border-t pt-1 mt-1">
                            <span>إجمالي تكلفة الشراء:</span>
                            <span className="font-mono">{formatCurrency(tot)}</span>
                          </div>
                        </div>
                      );
                    })()}

                  </div>
                </div>

                {/* Template Side B: Sale (المبيعات) */}
                <div className="border border-slate-200 rounded-3xl p-5 space-y-4 bg-emerald-50/5 text-right">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="text-xs font-black text-emerald-700 flex items-center gap-1">
                      <span>📤 الجزء الثاني: فاتورة البيع للعميل مباشرة</span>
                    </h4>
                    <span className="text-4xs font-mono text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded">INV-AUTOGEN</span>
                  </div>

                  <div className="space-y-3">
                    {/* Customer Selection */}
                    <div className="space-y-1 text-right">
                      <label className="text-3xs font-bold text-slate-500">العميل المشتري / Customer *</label>
                      <select
                        required
                        value={directCustomerId}
                        onChange={(e) => setDirectCustomerId(e.target.value)}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="">-- اختر العميل --</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>{c.nameAr}</option>
                        ))}
                      </select>
                    </div>

                    {/* Sales Price */}
                    <div className="space-y-1 text-right">
                      <label className="text-3xs font-bold text-slate-500">سعر بيع الوحدة / Unit Sales Price *</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        required
                        value={directSalesPrice}
                        onChange={(e) => setDirectSalesPrice(Number(e.target.value))}
                        className="w-full text-xs text-slate-700 bg-white rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-emerald-500 font-mono text-center"
                      />
                    </div>

                    {/* Customer Payment terms */}
                    <div className="grid grid-cols-2 gap-2 text-right">
                      <div className="space-y-1">
                        <label className="text-4xs font-bold text-slate-500">طريقة التحصيل من العميل</label>
                        <select
                          value={directCustomerPaymentTerm}
                          onChange={(e) => setDirectCustomerPaymentTerm(e.target.value as 'immediate' | 'credit')}
                          className="w-full text-4xs text-slate-700 bg-white rounded-lg px-2 py-1.5 border border-slate-250 cursor-pointer"
                        >
                          <option value="immediate">نقدي (تحصيل فوري)</option>
                          <option value="credit">آجل (على الحساب)</option>
                        </select>
                      </div>

                      {directCustomerPaymentTerm === 'immediate' && (
                        <div className="space-y-1">
                          <label className="text-4xs font-bold text-slate-500">مستودع النقدية</label>
                          <div className="flex gap-1">
                            <select
                              value={directCustomerPaymentMethod}
                              onChange={(e) => setDirectCustomerPaymentMethod(e.target.value as 'safe' | 'bank')}
                              className="text-4xs text-slate-700 bg-white rounded-lg px-1 py-1.5 border border-slate-250 cursor-pointer flex-1"
                            >
                              <option value="safe">خزينة</option>
                              <option value="bank">بنك</option>
                            </select>
                            <select
                              value={directCustomerPaymentSourceId}
                              onChange={(e) => setDirectCustomerPaymentSourceId(e.target.value)}
                              className="text-4xs text-slate-700 bg-white rounded-lg px-1 py-1.5 border border-slate-250 cursor-pointer flex-1"
                            >
                              <option value="">-- اختر --</option>
                              {directCustomerPaymentMethod === 'safe' 
                                ? safes.map(s => <option key={s.id} value={s.id}>{s.nameAr}</option>)
                                : banks.map(b => <option key={b.id} value={b.id}>{b.bankName}</option>)
                              }
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Dynamic values for sales */}
                    {(() => {
                      const sItemPrice = (directSalesPrice || 0) - (directLoadingType === 'delivered' ? (directFreight || 0) : 0);
                      const sub = (directQuantity || 1) * sItemPrice;
                      const vat = sub * (directIsTaxable ? ((settings.taxRate ?? 15) / 100) : 0);
                      const freightTotal = directLoadingType === 'delivered' ? (directFreight || 0) * (directQuantity || 0) : 0;
                      const tot = sub + vat + freightTotal;
                      return (
                        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-3xs space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">إيراد المبيعات الأساسي (بدون النولون):</span>
                            <span className="font-mono font-bold text-slate-800">{formatCurrency(sub)}</span>
                          </div>
                          <div className="flex justify-between text-emerald-700 font-bold">
                            <span>ضريبة المبيعات المحصلة:</span>
                            <span className="font-mono">+{formatCurrency(vat)}</span>
                          </div>
                          {directLoadingType === 'delivered' && freightTotal > 0 && (
                            <div className="flex justify-between text-emerald-600 font-bold bg-emerald-50/40 p-1 rounded">
                              <span>قيمة النولون (مضاف للعميل):</span>
                              <span className="font-mono">+{formatCurrency(freightTotal)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-emerald-900 font-extrabold border-t pt-1 mt-1">
                            <span>إجمالي الفاتورة الصادرة (شامل النولون):</span>
                            <span className="font-mono">{formatCurrency(tot)}</span>
                          </div>
                        </div>
                      );
                    })()}

                  </div>
                </div>

              </div>

              {/* Section 3: Profit Calculation & Summary Block */}
              {(() => {
                const pSub = (directQuantity || 1) * (directPurchasePrice || 0);
                const sItemPrice = (directSalesPrice || 0) - (directLoadingType === 'delivered' ? (directFreight || 0) : 0);
                const sSub = (directQuantity || 1) * sItemPrice;
                const profit = sSub - pSub;
                const isProfitOk = profit >= 0;

                return (
                  <div className={`p-4 rounded-2xl border ${isProfitOk ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'} flex flex-col md:flex-row justify-between items-center gap-4 text-right`}>
                    <div className="space-y-1 text-right flex-1">
                      <h4 className={`text-xs font-black ${isProfitOk ? 'text-emerald-800' : 'text-rose-800'} flex items-center gap-1.5`}>
                        <span>💰 المكسب والربح المحقق من العملية (Profit)</span>
                      </h4>
                      <p className="text-4xs text-slate-500 leading-relaxed max-w-xl">
                        المكسب المحقق من هذا القالب هو الفرق بين قيمة المبيعات الأساسية وقيمة المشتريات الأساسية للمورد. سيقوم النظام بترحيل هذا المكسب تلقائياً إلى حساب الأرباح عبر تسجيل قيد البيع وقيد الشراء اللحظي، مع الحفاظ على توازن المخزون تماماً.
                      </p>
                    </div>
                    <div className="text-center md:text-left min-w-[200px]">
                      <span className="text-4xs text-slate-400 block font-bold mb-1">صافي الأرباح المرحلة</span>
                      <span className={`text-lg font-black font-mono tracking-tight ${isProfitOk ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isProfitOk ? '+' : ''}{formatCurrency(profit)}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Actions Row */}
              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all cursor-pointer font-sans"
                >
                  حفظ وترحيل الفاتورة المباشرة 💾
                </button>
                <button
                  type="button"
                  onClick={() => setIsDirectModalOpen(false)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-6 py-2.5 rounded-xl transition-all cursor-pointer font-sans"
                >
                  إلغاء التراجع
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Search Product Modal */}
      {isProductSearchOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-150 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
            
            <div className="flex justify-between items-center p-5 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl">
              <span className="font-bold text-slate-800 font-sans text-sm flex items-center gap-1.5">
                <PackageSearch className="w-4 h-4 text-emerald-600" />
                <span>البحث عن صنف في المخازن / Product Directory</span>
              </span>
              <button 
                onClick={() => setIsProductSearchOpen(false)}
                className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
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
                    onClick={() => handleSelectProductForInvoice(p, p.salePrice2)}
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
                        {p.stock <= p.reorderLevel && <span className="text-rose-500 font-bold mr-1">(منخفض)</span>}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-1.5 items-end">
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleSelectProductForInvoice(p, p.salePrice2)}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-3xs font-black rounded-lg shadow-xs cursor-pointer transition-all"
                        >
                          سعر التجزئة: {p.salePrice2} ر.س
                        </button>
                        {p.salePrice1 > 0 && (
                          <button
                            type="button"
                            onClick={() => handleSelectProductForInvoice(p, p.salePrice1)}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-3xs font-black rounded-lg shadow-xs cursor-pointer transition-all"
                          >
                            سعر الجملة: {p.salePrice1} ر.s
                          </button>
                        )}
                      </div>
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
