import React, { useState, useEffect } from 'react';
import { Invoice, Expense, Customer, Supplier, Settings, Voucher, PurchaseInvoice, InvestmentTransaction } from '../types';
import { Printer, Calendar, ArrowRight, FileText, Trash2, Plus, Check, RotateCcw, Edit, Settings as SettingsIcon, TrendingUp, ArrowDownRight, ArrowUpLeft, Coins, BarChart3 } from 'lucide-react';

interface AccountStatementProps {
  contactId: string;
  contactType: 'customer' | 'supplier';
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  expenses: Expense[];
  vouchers: Voucher[];
  purchaseInvoices?: PurchaseInvoice[];
  settings: Settings;
  investmentTransactions?: InvestmentTransaction[];
  onBack: () => void;
}

interface LedgerRow {
  id: string;
  date: string;
  statement: string;
  notes: string;
  price: number | string;
  quantity: number | string;
  unit?: string;
  value: number;
  payment: number;
  isCustom?: boolean;
  loadingType?: 'site' | 'delivered';
  isDeliveredDirect?: boolean;
  deliveredDirectNote?: string;
  destination?: string;
  supplierName?: string;
  customerName?: string;
}

export default function AccountStatement({
  contactId,
  contactType,
  customers,
  suppliers,
  invoices,
  expenses,
  vouchers,
  purchaseInvoices = [],
  settings,
  investmentTransactions = [],
  onBack
}: AccountStatementProps) {
  // Filters and Customizations
  const [activeSubTab, setActiveSubTab] = useState<'current_acc' | 'investments'>('current_acc');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [viewType, setViewType] = useState<'summary' | 'detailed'>('summary');
  const [isEditMode, setIsEditMode] = useState(false);
  const [statementRows, setStatementRows] = useState<LedgerRow[]>([]);
  
  // Customization Toggles for user styling options
  const [goldBoldTheme, setGoldBoldTheme] = useState(true);
  const [showSubNotes, setShowSubNotes] = useState(true);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('sm');
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  // Find active contact details
  const activeContact = contactType === 'customer'
    ? customers.find(c => c.id === contactId)
    : suppliers.find(s => s.id === contactId);

  // Get localized currency unit and fraction unit
  const getCurrencyUnits = (currency: string) => {
    switch (currency) {
      case 'EGP': return { main: 'جنيه', sub: 'مليم' };
      case 'SAR': return { main: 'ريال', sub: 'هللة' };
      case 'AED': return { main: 'درهم', sub: 'فلس' };
      case 'KWD': return { main: 'دينار', sub: 'فلس' };
      case 'BHD': return { main: 'دينار', sub: 'فلس' };
      case 'OMR': return { main: 'ريال', sub: 'بيسة' };
      case 'QAR': return { main: 'ريال', sub: 'درهم' };
      case 'JOD': return { main: 'دينار', sub: 'فلس' };
      case 'USD': return { main: 'دولار', sub: 'سنت' };
      case 'EUR': return { main: 'يورو', sub: 'سنت' };
      default: return { main: currency, sub: 'جزء' };
    }
  };

  const units = getCurrencyUnits(settings.currency);

  // Format currency values nicely
  const formatCurrencyValue = (val: number) => {
    return new Intl.NumberFormat('ar-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  // Process data for Customers (Invoices, Vouchers, Freight, Discounts, & Transfers)
  const getCustomerLedgerRows = (): LedgerRow[] => {
    if (contactType !== 'customer') return [];

    // Filter relevant invoices (exclude drafts)
    const sortedInvoices = [...invoices]
      .filter(inv => inv.customerId === contactId && inv.status !== 'draft');

    // Filter relevant vouchers (both receipts and payments for customer)
    const customerVouchers = (vouchers || [])
      .filter(vch => vch.contactId === contactId);

    // Filter relevant purchase invoices where this customer bears the freight
    const customerFreightPurchases = (purchaseInvoices || [])
      .filter(inv => inv.freightCustomerId === contactId && inv.loadingType === 'delivered' && inv.status !== 'draft');

    // Filter relevant expenses for customer
    const customerExpenses = (expenses || [])
      .filter(exp => exp.customerId === contactId);

    // Filter relevant transfers for customer current account
    const customerTransfers = (investmentTransactions || [])
      .filter(t => t.contactId === contactId && t.contactType === 'customer' && (t.type === 'transfer_to_current' || t.type === 'transfer_from_current'));

    // Combine all and sort by date
    const allEvents = [
      ...sortedInvoices.map(inv => ({
        date: inv.date,
        type: 'invoice' as const,
        ref: inv,
        timestamp: new Date(inv.date).getTime()
      })),
      ...customerVouchers.map(vch => ({
        date: vch.date,
        type: 'voucher' as const,
        ref: vch,
        timestamp: new Date(vch.date).getTime()
      })),
      ...customerFreightPurchases.map(inv => ({
        date: inv.date,
        type: 'customer_freight' as const,
        ref: inv,
        timestamp: new Date(inv.date).getTime()
      })),
      ...customerExpenses.map(exp => ({
        date: exp.date,
        type: 'expense' as const,
        ref: exp,
        timestamp: new Date(exp.date).getTime()
      })),
      ...customerTransfers.map(t => ({
        date: t.date,
        type: 'investment_transfer' as const,
        ref: t,
        timestamp: new Date(t.date).getTime()
      }))
    ].sort((a, b) => a.timestamp - b.timestamp);

    // Apply date range filters
    const dateFiltered = allEvents.filter(ev => {
      if (startDate && ev.date < startDate) return false;
      if (endDate && ev.date > endDate) return false;
      return true;
    });

    const rows: LedgerRow[] = [];

    dateFiltered.forEach((ev, idx) => {
      if (ev.type === 'invoice') {
        const inv = ev.ref as Invoice;
        if (viewType === 'summary') {
          const productNames = inv.items.map(item => item.name).filter(Boolean).join("، ");
          rows.push({
            id: `inv_summary_${inv.id}_${idx}`,
            date: inv.date,
            statement: productNames || `فاتورة مبيعات رقم ${inv.number}`,
            notes: `فاتورة مبيعات رقم ${inv.number}` + (inv.notes ? ` - ${inv.notes}` : ''),
            price: '-',
            quantity: inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0),
            unit: inv.items[0]?.unit || 'طن',
            value: inv.total,
            payment: 0,
            loadingType: inv.loadingType,
            destination: inv.destination
          });
        } else {
          inv.items.forEach((item, itemIdx) => {
            rows.push({
              id: `inv_det_${inv.id}_item_${itemIdx}_${idx}`,
              date: inv.date,
              statement: `صنف: ${item.name} (فاتورة ${inv.number})`,
              notes: `سعر الوحدة: ${formatCurrencyValue(item.price)} شامل ضريبة ${item.vatRate * 100}%` + (inv.notes ? ` - ${inv.notes}` : ''),
              price: item.price,
              quantity: item.quantity,
              unit: item.unit || 'طن',
              value: item.total,
              payment: 0,
              loadingType: inv.loadingType,
              destination: inv.destination
            });
          });
          // Detailed freight row if this invoice had freight added to customer
          if (inv.loadingType === 'delivered' && (inv.freightTotal || 0) > 0) {
            const totalQty = inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
            rows.push({
              id: `inv_det_freight_${inv.id}_${idx}`,
              date: inv.date,
              statement: `نولون نقلية وصال (فاتورة ${inv.number})`,
              notes: `نولون الطن: ${inv.freight || 0} ج × ${totalQty} طن` + (inv.destination ? ` - جهة الوصول: ${inv.destination}` : ''),
              price: inv.freight || 0,
              quantity: totalQty,
              unit: inv.items[0]?.unit || 'طن',
              value: inv.freightTotal || 0,
              payment: 0,
              loadingType: inv.loadingType,
              destination: inv.destination
            });
          }
        }
      } else if (ev.type === 'customer_freight') {
        const inv = ev.ref as PurchaseInvoice;
        const productNames = inv.items.map(item => item.name).filter(Boolean).join("، ");
        const totalQty = inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalFreight = inv.freightTotal || ((inv.freight || 0) * totalQty);
        rows.push({
          id: `cust_freight_${inv.id}_${idx}`,
          date: inv.date,
          statement: `نولون نقلية وصال: ${productNames || 'بضاعة'}`,
          notes: `فاتورة مشتريات رقم ${inv.number} | نولون: ${totalQty} طن × ${inv.freight || 0} ج` + (inv.destination ? ` - جهة الوصول: ${inv.destination}` : ''),
          price: inv.freight || 0,
          quantity: totalQty,
          unit: inv.items[0]?.unit || 'طن',
          value: totalFreight,
          payment: 0,
          loadingType: inv.loadingType,
          destination: inv.destination
        });
      } else if (ev.type === 'expense') {
        const exp = ev.ref as Expense;
        const isProfit = exp.category === 'InvestmentProfits';
        const isLoss = exp.category === 'InvestmentLosses';
        const isAllowedDiscount = exp.category === 'AllowedDiscount';
        rows.push({
          id: `exp_cust_${exp.id}_${idx}`,
          date: exp.date,
          statement: isAllowedDiscount ? `خصم مسموح به (مستند ${exp.number})` : `${exp.description} (مستند ${exp.number})`,
          notes: `تصنيف: ${isAllowedDiscount ? 'خصم مسموح به' : exp.category === 'InvestmentProfits' ? 'أرباح استثمار' : exp.category === 'InvestmentLosses' ? 'خسائر استثمار' : exp.category}`,
          price: '-',
          quantity: '-',
          unit: '',
          value: isLoss ? exp.total : 0,
          payment: (isProfit || isAllowedDiscount) ? exp.total : 0
        });
      } else if (ev.type === 'investment_transfer') {
        const t = ev.ref as InvestmentTransaction;
        const isFromCurrent = t.type === 'transfer_from_current';
        rows.push({
          id: `tf_cust_${t.id}_${idx}`,
          date: t.date,
          statement: isFromCurrent ? 'تحويل رصيد من الحساب الجاري إلى الاستثمار' : 'تحويل رصيد من الاستثمار إلى الحساب الجاري',
          notes: t.description || (isFromCurrent ? 'تحويل رصيد للاستثمار' : 'سحب رصيد أرباح/رأس مال جاري'),
          price: '-',
          quantity: '-',
          unit: '',
          value: isFromCurrent ? t.amount : 0,
          payment: isFromCurrent ? 0 : t.amount
        });
      } else {
        const vch = ev.ref as Voucher;
        const isReceipt = vch.type === 'receipt';
        const depositorText = vch.depositorName ? ` (المودع: ${vch.depositorName})` : '';
        rows.push({
          id: `vch_${vch.id}_${idx}`,
          date: vch.date,
          statement: isReceipt ? `سند قبض رقم ${vch.number}${depositorText}` : `سند دفع رقم ${vch.number}`,
          notes: vch.description || (isReceipt ? 'تحصيل دفعة على الحساب' : 'دفعة مستردة للعميل'),
          price: '-',
          quantity: '-',
          unit: '',
          value: isReceipt ? 0 : vch.amount,
          payment: isReceipt ? vch.amount : 0
        });
      }
    });

    const finalRows = [...rows];
    if (activeContact && activeContact.openingBalance) {
      const earliestDate = rows.length > 0 ? rows.reduce((min, r) => r.date < min ? r.date : min, rows[0].date) : '2026-01-01';
      finalRows.unshift({
        id: `opening_bal_${contactId}`,
        date: earliestDate,
        statement: 'رصيد أول مدة (Opening Balance)',
        notes: 'الرصيد الافتتاحي للحساب عند التسجيل',
        price: '-',
        quantity: '-',
        unit: '',
        value: activeContact.openingBalance > 0 ? activeContact.openingBalance : 0,
        payment: activeContact.openingBalance < 0 ? Math.abs(activeContact.openingBalance) : 0
      });
    }

    return finalRows;
  };

  // Process data for Suppliers (Expenses, Purchase Invoices, Vouchers, & Transfers)
  const getSupplierLedgerRows = (): LedgerRow[] => {
    if (contactType !== 'supplier') return [];

    const sortedExpenses = [...expenses]
      .filter(exp => exp.supplierId === contactId);

    const supplierPurchases = (purchaseInvoices || [])
      .filter(inv => inv.supplierId === contactId && inv.status !== 'draft');

    // Filter relevant vouchers (both payments and receipts for supplier)
    const supplierVouchers = (vouchers || [])
      .filter(vch => vch.contactId === contactId);

    // Contractor freight events
    const contractorPurchases = (purchaseInvoices || [])
      .filter(inv => inv.contractorId === contactId && inv.loadingType === 'delivered' && inv.status !== 'draft');

    const contractorSales = (invoices || [])
      .filter(inv => inv.contractorId === contactId && inv.loadingType === 'delivered' && inv.status !== 'draft');

    // Filter relevant transfers for supplier current account
    const supplierTransfers = (investmentTransactions || [])
      .filter(t => t.contactId === contactId && t.contactType === 'supplier' && (t.type === 'transfer_to_current' || t.type === 'transfer_from_current'));

    // Combine all and sort by date
    const allEvents = [
      ...sortedExpenses.map(exp => ({
        date: exp.date,
        type: 'expense' as const,
        ref: exp,
        timestamp: new Date(exp.date).getTime()
      })),
      ...supplierPurchases.map(inv => ({
        date: inv.date,
        type: 'purchase_invoice' as const,
        ref: inv,
        timestamp: new Date(inv.date).getTime()
      })),
      ...supplierVouchers.map(vch => ({
        date: vch.date,
        type: 'voucher' as const,
        ref: vch,
        timestamp: new Date(vch.date).getTime()
      })),
      ...contractorPurchases.map(inv => ({
        date: inv.date,
        type: 'contractor_freight_purchase' as const,
        ref: inv,
        timestamp: new Date(inv.date).getTime()
      })),
      ...contractorSales.map(inv => ({
        date: inv.date,
        type: 'contractor_freight_sale' as const,
        ref: inv,
        timestamp: new Date(inv.date).getTime()
      })),
      ...supplierTransfers.map(t => ({
        date: t.date,
        type: 'investment_transfer' as const,
        ref: t,
        timestamp: new Date(t.date).getTime()
      }))
    ].sort((a, b) => a.timestamp - b.timestamp);

    // Apply date range filters
    const dateFiltered = allEvents.filter(ev => {
      if (startDate && ev.date < startDate) return false;
      if (endDate && ev.date > endDate) return false;
      return true;
    });

    const rows: LedgerRow[] = [];

    dateFiltered.forEach((ev, idx) => {
      if (ev.type === 'expense') {
        const exp = ev.ref as Expense;
        const isPurchase = exp.type === 'purchase';
        const isEarnedDiscount = exp.category === 'EarnedDiscount';
        const isLoss = exp.category === 'InvestmentLosses';
        rows.push({
          id: `exp_${exp.id}_${idx}`,
          date: exp.date,
          statement: isEarnedDiscount ? `خصم مكتسب (مستند ${exp.number})` : isPurchase ? `شراء صنف: ${exp.description}` : `${exp.description} (مستند ${exp.number})`,
          notes: `تصنيف: ${isEarnedDiscount ? 'خصم مكتسب' : exp.category === 'InvestmentProfits' ? 'أرباح استثمار' : exp.category === 'InvestmentLosses' ? 'خسائر استثمار' : exp.category}`,
          price: exp.unitPrice !== undefined ? exp.unitPrice : exp.amount,
          quantity: exp.quantity !== undefined ? exp.quantity : '-',
          unit: exp.unit || '',
          value: (isLoss || isEarnedDiscount) ? 0 : exp.total,
          payment: (isLoss || isEarnedDiscount) ? exp.total : 0
        });
      } else if (ev.type === 'purchase_invoice') {
        const inv = ev.ref as PurchaseInvoice;
        if (viewType === 'summary') {
          const productNames = inv.items.map(item => item.name).filter(Boolean).join("، ");
          rows.push({
            id: `pur_summary_${inv.id}_${idx}`,
            date: inv.date,
            statement: productNames || `فاتورة مشتريات رقم ${inv.number}`,
            notes: `فاتورة مشتريات رقم ${inv.number}` + (inv.notes ? ` - ${inv.notes}` : ''),
            price: '-',
            quantity: inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0),
            unit: inv.items[0]?.unit || 'طن',
            value: inv.total,
            payment: inv.status === 'paid' ? inv.total : 0,
            loadingType: inv.loadingType,
            isDeliveredDirect: inv.isDeliveredDirect,
            deliveredDirectNote: inv.deliveredDirectNote,
            destination: inv.destination
          });
        } else {
          inv.items.forEach((item, itemIdx) => {
            rows.push({
              id: `pur_det_${inv.id}_item_${itemIdx}_${idx}`,
              date: inv.date,
              statement: `صنف مشتريات: ${item.name} (فاتورة ${inv.number})`,
              notes: `سعر الشراء: ${formatCurrencyValue(item.price)} شامل ضريبة ${item.vatRate * 100}%` + (inv.notes ? ` - ${inv.notes}` : ''),
              price: item.price,
              quantity: item.quantity,
              unit: item.unit || 'طن',
              value: item.total,
              payment: inv.status === 'paid' ? item.total : 0,
              loadingType: inv.loadingType,
              isDeliveredDirect: inv.isDeliveredDirect,
              deliveredDirectNote: inv.deliveredDirectNote,
              destination: inv.destination
            });
          });
        }
      } else if (ev.type === 'contractor_freight_purchase') {
        const inv = ev.ref as PurchaseInvoice;
        const productNames = inv.items.map(item => item.name).filter(Boolean).join("، ");
        const totalQty = inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalFreight = inv.freightTotal || ((inv.freight || 0) * totalQty);
        const supplierObj = suppliers.find(s => s.id === inv.supplierId);
        const customerObj = customers.find(c => c.id === inv.freightCustomerId);
        rows.push({
          id: `contractor_pur_${inv.id}_${idx}`,
          date: inv.date,
          statement: `نولون وصال: ${productNames || 'بضاعة الفاتورة'}`,
          notes: `فاتورة مشتريات رقم ${inv.number} | نولون الطن: ${inv.freight || 0}` + (inv.destination ? ` - جهة الوصول: ${inv.destination}` : ''),
          price: inv.freight || 0,
          quantity: totalQty,
          unit: inv.items[0]?.unit || 'طن',
          value: totalFreight,
          payment: inv.status === 'paid' ? totalFreight : 0,
          loadingType: inv.loadingType,
          destination: inv.destination,
          supplierName: supplierObj?.nameAr,
          customerName: customerObj?.nameAr
        });
      } else if (ev.type === 'contractor_freight_sale') {
        const inv = ev.ref as Invoice;
        const productNames = inv.items.map(item => item.name).filter(Boolean).join("، ");
        const totalQty = inv.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalFreight = inv.freightTotal || ((inv.freight || 0) * totalQty);
        const supplierObj = suppliers.find(s => s.id === inv.supplierId);
        const customerObj = customers.find(c => c.id === inv.customerId);
        rows.push({
          id: `contractor_sale_${inv.id}_${idx}`,
          date: inv.date,
          statement: `نولون وصال: ${productNames || 'بضاعة الفاتورة'}`,
          notes: `فاتورة مبيعات رقم ${inv.number} | نولون الطن: ${inv.freight || 0}` + (inv.destination ? ` - جهة الوصول: ${inv.destination}` : ''),
          price: inv.freight || 0,
          quantity: totalQty,
          unit: inv.items[0]?.unit || 'طن',
          value: totalFreight,
          payment: inv.status === 'paid' ? totalFreight : 0,
          loadingType: inv.loadingType,
          destination: inv.destination,
          supplierName: supplierObj?.nameAr,
          customerName: customerObj?.nameAr
        });
      } else if (ev.type === 'investment_transfer') {
        const t = ev.ref as InvestmentTransaction;
        const isToCurrent = t.type === 'transfer_to_current';
        rows.push({
          id: `tf_supp_${t.id}_${idx}`,
          date: t.date,
          statement: isToCurrent ? 'تحويل رصيد من الاستثمار إلى الحساب الجاري' : 'تحويل رصيد من الحساب الجاري إلى الاستثمار',
          notes: t.description || (isToCurrent ? 'سحب من الاستثمار إلى الجاري' : 'تحويل للاستثمار'),
          price: '-',
          quantity: '-',
          unit: '',
          value: isToCurrent ? t.amount : 0,
          payment: isToCurrent ? 0 : t.amount
        });
      } else {
        const vch = ev.ref as Voucher;
        const isPayment = vch.type === 'payment';
        rows.push({
          id: `vch_${vch.id}_${idx}`,
          date: vch.date,
          statement: isPayment ? `سند دفع رقم ${vch.number}` : `سند قبض رقم ${vch.number}`,
          notes: vch.description || (isPayment ? 'سداد دفعة للمورد' : 'دفعة مقبوضة من المورد'),
          price: '-',
          quantity: '-',
          unit: '',
          value: isPayment ? 0 : vch.amount,
          payment: isPayment ? vch.amount : 0
        });
      }
    });

    const finalRows = [...rows];
    if (activeContact && activeContact.openingBalance) {
      const earliestDate = rows.length > 0 ? rows.reduce((min, r) => r.date < min ? r.date : min, rows[0].date) : '2026-01-01';
      finalRows.unshift({
        id: `opening_bal_${contactId}`,
        date: earliestDate,
        statement: 'رصيد أول مدة (Opening Balance)',
        notes: 'الرصيد الافتتاحي للحساب عند التسجيل',
        price: '-',
        quantity: '-',
        unit: '',
        value: activeContact.openingBalance > 0 ? activeContact.openingBalance : 0,
        payment: activeContact.openingBalance < 0 ? Math.abs(activeContact.openingBalance) : 0
      });
    }

    return finalRows;
  };

  // React effect to sync table rows with filters and DB rows, unless custom edits exist
  useEffect(() => {
    const defaultRows = contactType === 'customer' ? getCustomerLedgerRows() : getSupplierLedgerRows();
    const storageKey = `ar_acc_statement_edits_${contactId}_${viewType}_${startDate}_${endDate}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setStatementRows(JSON.parse(saved));
        return;
      } catch (e) {
        console.error("Error loading saved account statement edits", e);
      }
    }
    setStatementRows(defaultRows);
  }, [contactId, contactType, invoices, expenses, vouchers, purchaseInvoices, viewType, startDate, endDate]);

  // Handle updates in edit mode
  const handleUpdateRowCell = (rowId: string, field: keyof LedgerRow, val: any) => {
    setStatementRows(prev => prev.map(row => {
      if (row.id === rowId) {
        const updated = { ...row, [field]: val };
        // recalculate row totals if price & qty are edited
        if (field === 'price' || field === 'quantity') {
          const p = parseFloat(String(updated.price)) || 0;
          const q = parseFloat(String(updated.quantity)) || 0;
          if (p > 0 && q > 0) {
            updated.value = p * q;
          }
        }
        return updated;
      }
      return row;
    }));
  };

  // Add a manual custom row
  const handleAddCustomRow = () => {
    const newRow: LedgerRow = {
      id: `custom_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      statement: 'تسوية يدوية / حركة إضافية',
      notes: 'تمت إضافتها لتعديل وتنسيق كشف الحساب',
      price: 0,
      quantity: 1,
      unit: 'طن',
      value: 0,
      payment: 0,
      isCustom: true
    };
    setStatementRows([...statementRows, newRow]);
  };

  // Delete a row
  const handleDeleteRow = (rowId: string) => {
    setStatementRows(prev => prev.filter(r => r.id !== rowId));
  };

  // Save current statement edits to local storage
  const handleSaveEdits = () => {
    const storageKey = `ar_acc_statement_edits_${contactId}_${viewType}_${startDate}_${endDate}`;
    localStorage.setItem(storageKey, JSON.stringify(statementRows));
    setIsEditMode(false);
  };

  // Reset to computed defaults
  const handleResetToDefault = () => {
    if (window.confirm('هل أنت متأكد من إلغاء التعديلات اليدوية وإعادة تهيئة الكشف من البيانات التلقائية؟')) {
      const storageKey = `ar_acc_statement_edits_${contactId}_${viewType}_${startDate}_${endDate}`;
      localStorage.removeItem(storageKey);
      const defaultRows = contactType === 'customer' ? getCustomerLedgerRows() : getSupplierLedgerRows();
      setStatementRows(defaultRows);
      setIsEditMode(false);
    }
  };

  // Compute Dynamic Running Balance and Totals
  let currentBalance = 0;
  const ledgerRowsWithBalance = statementRows.map(row => {
    const val = typeof row.value === 'number' ? row.value : parseFloat(String(row.value)) || 0;
    const pay = typeof row.payment === 'number' ? row.payment : parseFloat(String(row.payment)) || 0;
    currentBalance = currentBalance + val - pay;
    return {
      ...row,
      balance: currentBalance
    };
  });

  const totalValue = statementRows.reduce((sum, r) => sum + (parseFloat(String(r.value)) || 0), 0);
  const totalPayment = statementRows.reduce((sum, r) => sum + (parseFloat(String(r.payment)) || 0), 0);
  const totalOutstanding = totalValue - totalPayment;

  // Dynamic Investment calculations for this contact
  const contactInvestmentTx = (investmentTransactions || []).filter(
    tx => tx.contactId === contactId
  );

  const totalInvDeposits = contactInvestmentTx
    .filter(tx => tx.type === 'deposit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalInvProfits = contactInvestmentTx
    .filter(tx => tx.type === 'profit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalInvLosses = contactInvestmentTx
    .filter(tx => tx.type === 'loss')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalInvWithdrawals = contactInvestmentTx
    .filter(tx => tx.type === 'withdraw')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalInvTransfersFromCurrent = contactInvestmentTx
    .filter(tx => tx.type === 'transfer_from_current')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalInvTransfersToCurrent = contactInvestmentTx
    .filter(tx => tx.type === 'transfer_to_current')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const currentInvestmentBalance = totalInvDeposits + totalInvProfits + totalInvTransfersFromCurrent - totalInvLosses - totalInvWithdrawals - totalInvTransfersToCurrent;

  const handlePrint = () => {
    window.print();
  };

  if (!activeContact) {
    return (
      <div className="bg-white p-8 rounded-2xl text-center font-sans border border-slate-100">
        <p className="text-sm text-slate-500">لم يتم العثور على بيانات الجهة المحددة.</p>
        <button onClick={onBack} className="mt-4 text-emerald-600 font-bold text-xs flex items-center gap-1 mx-auto cursor-pointer">
          <ArrowRight className="w-4 h-4" /> الرجوع للخلف
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Action Buttons & Navigation Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs print:hidden">
        <button 
          onClick={onBack}
          className="flex items-center gap-1 text-slate-600 hover:text-amber-600 font-sans font-bold text-xs transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4.5 h-4.5" />
          <span>الرجوع لدليل الحسابات والجهات</span>
        </button>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {isEditMode ? (
            <>
              <button 
                type="button"
                onClick={handleAddCustomRow}
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة حركة يدوية ➕</span>
              </button>
              <button 
                type="button"
                onClick={handleSaveEdits}
                className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>حفظ التعديلات والتنسيق 💾</span>
              </button>
              <button 
                type="button"
                onClick={handleResetToDefault}
                className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 text-[10px] font-black px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إلغاء وإعادة تعيين تلقائي 🔄</span>
              </button>
            </>
          ) : (
            <button 
              type="button"
              onClick={() => setIsEditMode(true)}
              className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-black px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <SettingsIcon className="w-4 h-4 text-amber-600" />
              <span>تعديل وتنسيق كشف الحساب ⚙️</span>
            </button>
          )}
          <button 
            type="button"
            onClick={() => setShowPrintPreview(true)}
            className="flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <FileText className="w-4 h-4" />
            <span>معاينة قبل الطباعة 🔍</span>
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة كشف الحساب</span>
          </button>
        </div>
      </div>

      {/* Report Header (Only visible in Print Mode) */}
      <div className="hidden print:block space-y-4 font-sans text-right dir-rtl pb-6 border-b-2 border-slate-900">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-amber-600">{settings.companyNameAr}</h1>
            <p className="text-3xs text-slate-600 mt-1">{settings.businessActivity || 'للتجارة العامة والمحاسبة المالية'}</p>
            <p className="text-3xs text-slate-600">الرقم الضريبي: {settings.vatNumber}</p>
            <p className="text-3xs text-slate-600">السجل التجاري: {settings.commercialRegistration}</p>
            <p className="text-3xs text-slate-600">{settings.addressAr}</p>
          </div>
          <div className="text-left font-mono text-3xs text-slate-500">
            <div>التاريخ: {new Date().toLocaleDateString('ar-EG')}</div>
            <div>الصفحة: 1 من 1</div>
          </div>
        </div>
        <div className="text-center py-4 bg-amber-50/20 rounded-xl border border-amber-100">
          <h2 className="text-sm font-bold text-amber-600">كشف حساب مالي تفصيلي موحد (معدّل)</h2>
          <p className="text-4xs text-slate-500 mt-1 font-sans">الفترة: {startDate || 'من بداية التعامل'} إلى {endDate || 'اليوم'}</p>
        </div>
      </div>

      {/* Main Account Info Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 text-4xs font-bold rounded-lg ${
              contactType === 'customer' ? 'bg-amber-50 text-amber-700' : 'bg-amber-50 text-amber-700'
            }`}>
              {contactType === 'customer' ? 'كشف حساب عميل مالي' : 'كشف حساب مورد دائن'}
            </span>
          </div>
          {/* Company and account title in Golden style */}
          <h2 className="text-base font-extrabold text-amber-600 font-sans">{activeContact.nameAr}</h2>
          <p className="text-3xs text-slate-400 font-mono">{activeContact.nameEn}</p>
          <div className="grid grid-cols-2 gap-4 text-3xs text-slate-600 pt-1 font-sans">
            <div>الهاتف: <strong className="font-mono text-amber-600">{activeContact.phone}</strong></div>
            <div>البريد: <strong className="font-mono text-amber-600">{activeContact.email || '-'}</strong></div>
            {activeContact.vatNumber && (
              <div className="col-span-2">الرقم الضريبي: <strong className="font-mono text-amber-600">{activeContact.vatNumber}</strong></div>
            )}
          </div>
        </div>

        {/* Totals Summary Cards in Beautiful Golden Accent */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-amber-50/10 p-3 rounded-xl border border-amber-100/60 text-center">
            <span className="text-[10px] text-slate-500 font-sans block">إجمالي المسحوبات</span>
            <span className="text-xs font-bold text-amber-600 font-mono mt-1 block">
              {formatCurrencyValue(totalValue)}
            </span>
            <span className="text-[9px] text-slate-400 font-sans">{settings.currency}</span>
          </div>
          <div className="bg-amber-50/10 p-3 rounded-xl border border-amber-100/60 text-center">
            <span className="text-[10px] text-amber-600 font-sans block">إجمالي المدفوعات</span>
            <span className="text-xs font-bold text-amber-600 font-mono mt-1 block">
              {formatCurrencyValue(totalPayment)}
            </span>
            <span className="text-[9px] text-amber-500 font-sans">{settings.currency}</span>
          </div>
          <div className="bg-amber-50/20 p-3 rounded-xl border border-amber-200/80 text-center">
            <span className="text-[10px] text-amber-700 font-sans block">الرصيد المتبقي</span>
            <span className="text-xs font-black text-amber-600 font-mono mt-1 block">
              {formatCurrencyValue(totalOutstanding)}
            </span>
            <span className="text-[9px] text-amber-600 font-sans">{settings.currency}</span>
          </div>
        </div>
      </div>

      {activeContact.isInvestor && (
        <div className="flex bg-slate-100 p-1 rounded-2xl w-full sm:w-auto self-start justify-start gap-1 print:hidden">
          <button
            type="button"
            onClick={() => setActiveSubTab('current_acc')}
            className={`px-6 py-2.5 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer text-center ${
              activeSubTab === 'current_acc'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            الحساب الجاري والتعاملات 📋
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('investments')}
            className={`px-6 py-2.5 text-xs font-bold font-sans rounded-xl transition-all cursor-pointer text-center ${
              activeSubTab === 'investments'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            المحفظة الاستثمارية 📈
          </button>
        </div>
      )}

      {activeSubTab === 'investments' && activeContact.isInvestor ? (
        <div className="space-y-6">
          {/* Financial stats of investments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Card 1: Current Investment Balance */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl border border-emerald-500 shadow-md">
              <div className="flex justify-between items-start">
                <Coins className="w-8 h-8 text-emerald-100 opacity-80" />
                <span className="bg-emerald-500/30 text-white text-[10px] px-2 py-0.5 rounded-lg font-bold">الحساب الجاري الاستثماري</span>
              </div>
              <span className="text-[10px] text-emerald-100 block mt-4 font-sans font-medium">رصيد الاستثمار الحالي</span>
              <span className="text-xl font-black font-mono block mt-1">
                {formatCurrencyValue(currentInvestmentBalance)} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}
              </span>
            </div>

            {/* Card 2: Total Deposits */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-start">
                <ArrowDownRight className="w-6 h-6 text-emerald-600 bg-emerald-50 p-1 rounded-lg" />
                <span className="text-[10px] text-slate-500 font-sans">إيداع رأس مال</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-4 font-sans font-medium">إجمالي رأس المال المدفوع</span>
              <span className="text-lg font-extrabold font-mono text-emerald-600 block mt-1">
                {formatCurrencyValue(totalInvDeposits)} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}
              </span>
            </div>

            {/* Card 3: Total Profits */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-start">
                <TrendingUp className="w-6 h-6 text-blue-600 bg-blue-50 p-1 rounded-lg" />
                <span className="text-[10px] text-slate-500 font-sans">توزيع أرباح</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-4 font-sans font-medium">إجمالي الأرباح الاستثمارية</span>
              <span className="text-lg font-extrabold font-mono text-blue-600 block mt-1">
                {formatCurrencyValue(totalInvProfits)} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}
              </span>
            </div>

            {/* Card 4: Total Losses */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-start">
                <ArrowUpLeft className="w-6 h-6 text-rose-600 bg-rose-50 p-1 rounded-lg" />
                <span className="text-[10px] text-slate-500 font-sans">تحميل خسائر</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-4 font-sans font-medium">إجمالي الخسائر المحملة</span>
              <span className="text-lg font-extrabold font-mono text-rose-600 block mt-1">
                {formatCurrencyValue(totalInvLosses)} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}
              </span>
            </div>

            {/* Card 5: Total Withdrawals */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex justify-between items-start">
                <Coins className="w-6 h-6 text-amber-600 bg-amber-50 p-1 rounded-lg" />
                <span className="text-[10px] text-slate-500 font-sans">سحب واسترداد</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-4 font-sans font-medium">إجمالي سحوبات الاستثمار</span>
              <span className="text-lg font-extrabold font-mono text-amber-600 block mt-1">
                {formatCurrencyValue(totalInvWithdrawals)} {settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency}
              </span>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 font-sans mb-4 flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-emerald-600" />
              <span>كشف حركة رأس المال والاستثمارات للشريك</span>
            </h3>

            {contactInvestmentTx.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse text-xs font-sans">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-700 font-extrabold text-3xs">
                      <th className="py-3 px-2">التاريخ</th>
                      <th className="py-3 px-2">نوع المعاملة</th>
                      <th className="py-3 px-4 text-right">البيان</th>
                      <th className="py-3 px-2">المبلغ ({settings.currency === 'SAR' ? 'ر.س' : settings.currency === 'EGP' ? 'ج.م' : settings.currency})</th>
                      <th className="py-3 px-2">طريقة الدفع / الحساب</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {contactInvestmentTx.map(tx => {
                      let typeText = '';
                      let typeClass = '';
                      if (tx.type === 'deposit') {
                        typeText = 'إيداع رأس مال';
                        typeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                      } else if (tx.type === 'profit') {
                        typeText = 'توزيع أرباح (+)';
                        typeClass = 'bg-blue-50 text-blue-700 border border-blue-100';
                      } else if (tx.type === 'loss') {
                        typeText = 'تحميل خسائر (-)';
                        typeClass = 'bg-rose-50 text-rose-700 border border-rose-100';
                      } else if (tx.type === 'withdraw') {
                        typeText = 'سحب من الاستثمار';
                        typeClass = 'bg-amber-50 text-amber-700 border border-amber-100';
                      } else if (tx.type === 'transfer_to_current') {
                        typeText = 'تحويل للحساب الجاري';
                        typeClass = 'bg-purple-50 text-purple-700 border border-purple-100';
                      } else if (tx.type === 'transfer_from_current') {
                        typeText = 'تحويل من الحساب الجاري';
                        typeClass = 'bg-indigo-50 text-indigo-700 border border-indigo-100';
                      }

                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-2 font-mono text-slate-500 text-3xs">{tx.date}</td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded-lg text-4xs font-bold inline-block ${typeClass}`}>
                              {typeText}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-slate-700">{tx.description}</td>
                          <td className="py-3 px-2 font-mono font-bold text-slate-900">
                            {formatCurrencyValue(tx.amount)}
                          </td>
                          <td className="py-3 px-2 text-slate-500 text-3xs">
                            {tx.paymentMethod === 'safe' ? 'الخزينة النقدية' : tx.paymentMethod === 'bank' ? 'الحساب البنكي' : 'تسوية حسابات جارية'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 font-sans space-y-2">
                <Coins className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs">لا يوجد معاملات استثمار مسجلة لهذا الشريك حتى الآن.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Filter and View Options bar */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs print:hidden">
        
        {/* Date Ranges */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="font-sans font-medium text-3xs">تصفية الفترة:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-3xs text-slate-800 bg-slate-50 rounded-xl px-2 py-2 border border-slate-100 font-mono focus:outline-none"
            />
            <span className="text-3xs text-slate-400 font-sans">إلى</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-3xs text-slate-800 bg-slate-50 rounded-xl px-2 py-2 border border-slate-100 font-mono focus:outline-none"
            />
            <button 
              type="button"
              onClick={() => {
                const d = new Date();
                const todayStr = d.toISOString().split('T')[0];
                d.setDate(d.getDate() - 7);
                const sevenDaysAgoStr = d.toISOString().split('T')[0];
                setStartDate(sevenDaysAgoStr);
                setEndDate(todayStr);
              }}
              className="text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 font-sans font-bold px-2.5 py-2 rounded-xl border border-amber-500/20 transition-all cursor-pointer"
            >
              آخر 7 أيام
            </button>
            <button 
              type="button"
              onClick={() => {
                const d = new Date();
                const todayStr = d.toISOString().split('T')[0];
                d.setMonth(d.getMonth() - 1);
                const thirtyDaysAgoStr = d.toISOString().split('T')[0];
                setStartDate(thirtyDaysAgoStr);
                setEndDate(todayStr);
              }}
              className="text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 font-sans font-bold px-2.5 py-2 rounded-xl border border-amber-500/20 transition-all cursor-pointer"
            >
              آخر شهر
            </button>
            {(startDate || endDate) && (
              <button 
                type="button"
                onClick={() => { setStartDate(''); setEndDate(''); }}
                className="text-3xs text-rose-600 hover:underline font-sans font-semibold cursor-pointer"
              >
                مسح التصفية
              </button>
            )}
          </div>
        </div>

        {/* Detailed or Summary View (For Customer and Supplier) */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto self-stretch md:self-auto justify-center">
          <button 
            type="button"
            onClick={() => setViewType('summary')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-[10px] font-bold font-sans rounded-lg transition-all cursor-pointer text-center ${
              viewType === 'summary'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {contactType === 'customer' ? 'كشف مبيعات ملخص (بموجب الفواتير)' : 'كشف مشتريات ملخص (بموجب الفواتير)'}
          </button>
          <button 
            type="button"
            onClick={() => setViewType('detailed')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-[10px] font-bold font-sans rounded-lg transition-all cursor-pointer text-center ${
              viewType === 'detailed'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {contactType === 'customer' ? 'كشف تفصيلي (بالأصناف المبيعة)' : 'كشف تفصيلي (بالأصناف المشتراة)'}
          </button>
        </div>
      </div>

      {/* Customization & Formatting Options Panel */}
      <div className="bg-amber-50/10 border border-amber-200/50 p-4 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 text-right print:hidden">
        <div className="flex items-center gap-2">
          <span className="p-1 bg-amber-100 text-amber-700 rounded-lg text-xs">✨</span>
          <div>
            <h4 className="text-xs font-extrabold text-amber-800 font-sans">تنسيقات وتعديلات المظهر العام</h4>
            <p className="text-[10px] text-slate-500 font-sans">تنسيق فوري للمظهر، نوع العرض، الألوان والخطوط</p>
          </div>
        </div>
        
        {/* Formatting Inputs */}
        <div className="flex items-center gap-3 justify-end md:col-span-2 flex-wrap">
          <label className="inline-flex items-center gap-2 cursor-pointer bg-white border border-amber-200/80 px-3 py-1.5 rounded-xl text-[10px] font-bold text-amber-800 hover:bg-amber-50/50 transition-all select-none">
            <input 
              type="checkbox" 
              checked={goldBoldTheme}
              onChange={(e) => setGoldBoldTheme(e.target.checked)}
              className="accent-amber-600 w-3.5 h-3.5 rounded"
            />
            <span>تفعيل الستايل الذهبي للنصوص والأرقام الهامة 🏆</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer bg-white border border-amber-200/80 px-3 py-1.5 rounded-xl text-[10px] font-bold text-amber-800 hover:bg-amber-50/50 transition-all select-none">
            <input 
              type="checkbox" 
              checked={showSubNotes}
              onChange={(e) => setShowSubNotes(e.target.checked)}
              className="accent-amber-600 w-3.5 h-3.5 rounded"
            />
            <span>إظهار الملاحظات الفرعية تحت البيان 📝</span>
          </label>

          <div className="inline-flex items-center gap-1.5 bg-white border border-amber-200/80 px-3 py-1 rounded-xl text-[10px] font-bold text-amber-800">
            <span>حجم الخط:</span>
            <button 
              type="button" 
              onClick={() => setFontSize('sm')}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${fontSize === 'sm' ? 'bg-amber-600 text-white font-black' : 'hover:bg-amber-50'}`}
            >
              صغير
            </button>
            <button 
              type="button" 
              onClick={() => setFontSize('base')}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${fontSize === 'base' ? 'bg-amber-600 text-white font-black' : 'hover:bg-amber-50'}`}
            >
              متوسط
            </button>
            <button 
              type="button" 
              onClick={() => setFontSize('lg')}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${fontSize === 'lg' ? 'bg-amber-600 text-white font-black' : 'hover:bg-amber-50'}`}
            >
              كبير
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Account Statement Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs overflow-x-auto">
        {statementRows.length > 0 ? (
          <table className="w-full border-collapse border-2 border-amber-600 text-center font-sans">
            <thead>
              {/* Gold/Amber themed Header matching user's exact order from Right to Left:
                  التاريخ | البيان والملاحظات | الكمية | السعر | الإجمالي (المدين) | المدفوع (الدائن) | الرصيد المرحل */}
              <tr className={`bg-amber-50 text-amber-900 font-black border-b-2 border-amber-600 text-xs ${goldBoldTheme ? 'text-amber-700 font-black' : ''}`}>
                <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold">التاريخ</th>
                <th className="border-l border-amber-300 py-1.5 px-4 text-center align-middle font-bold">البيان والملاحظات</th>
                {statementRows.some(row => row.supplierName || row.customerName) && (
                  <>
                    <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold text-amber-800">المورد</th>
                    <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold text-emerald-800">العميل</th>
                  </>
                )}
                <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold">
                  الكمية (طن - كيلو)
                </th>
                <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold">السعر</th>
                <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold">الإجمالي ({settings.currency})</th>
                <th className="border-l border-amber-300 py-1.5 px-2 text-center align-middle font-bold">المدفوع / السداد ({settings.currency})</th>
                <th className="py-1.5 px-2 text-center align-middle font-bold">الرصيد المرحل ({settings.currency})</th>
                {isEditMode && <th className="border-r border-amber-300 py-1.5 px-2 text-center align-middle font-bold">إجراءات</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {ledgerRowsWithBalance.map((row, idx) => {
                const isItemCustom = row.isCustom;
                const fontClass = fontSize === 'sm' ? 'text-3xs' : fontSize === 'base' ? 'text-2xs' : 'text-xs';
                return (
                  <tr key={row.id || idx} className={`hover:bg-amber-50/20 border-b border-amber-100 font-semibold ${fontClass}`}>
                    
                    {/* Column 1: التاريخ */}
                    <td className="border-l border-amber-200 py-1 px-2 font-mono text-center">
                      {isEditMode ? (
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => handleUpdateRowCell(row.id, 'date', e.target.value)}
                          className="text-center text-3xs font-mono bg-amber-50/50 border border-amber-200 rounded px-1.5 py-1 focus:outline-none focus:border-amber-500 w-full"
                        />
                      ) : (
                        <span className={goldBoldTheme ? 'text-amber-500/90 font-bold' : 'text-slate-500'}>{row.date}</span>
                      )}
                    </td>

                    {/* Column 2: البيان والملاحظات (Statement & Notes) */}
                    <td className="border-l border-amber-200 py-1 px-4 text-right">
                      {isEditMode ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={row.statement}
                            onChange={(e) => handleUpdateRowCell(row.id, 'statement', e.target.value)}
                            className="text-right text-3xs font-bold text-amber-600 bg-amber-50/50 border border-amber-200 rounded px-2 py-1 focus:outline-none focus:border-amber-500 w-full font-sans"
                            placeholder="البيان"
                          />
                          <input
                            type="text"
                            value={row.notes}
                            onChange={(e) => handleUpdateRowCell(row.id, 'notes', e.target.value)}
                            className="text-right text-4xs text-slate-500 bg-amber-50/50 border border-amber-100 rounded px-2 py-0.5 focus:outline-none focus:border-amber-500 w-full font-sans"
                            placeholder="ملاحظات الحركة"
                          />
                        </div>
                      ) : (
                        <div>
                          <span className={`font-extrabold ${goldBoldTheme ? 'text-amber-600 font-black' : 'text-amber-700'} block text-right font-sans text-xs`}>{row.statement}</span>
                          {row.notes && <span className="text-[10px] text-slate-500 block text-right mt-0.5 font-sans font-medium">{row.notes}</span>}
                          {row.loadingType && (
                            <div className="text-[10px] font-bold text-amber-900 font-sans mt-1 bg-amber-50 border border-amber-200/50 rounded-lg px-2 py-0.5 inline-flex items-center gap-2 text-right">
                              <span>نوع التحميل: {row.loadingType === 'delivered' ? (row.isDeliveredDirect ? 'وصال مباشر 🚚' : 'وصال 🚚') : 'أرضه 🏭'}</span>
                              {row.loadingType === 'delivered' && row.destination && (
                                <span className="mr-1.5 border-r border-amber-200/60 pr-1.5 text-amber-700">جهة الوصول: {row.destination}</span>
                              )}
                              {row.loadingType === 'delivered' && row.isDeliveredDirect && row.deliveredDirectNote && (
                                <span className="mr-1.5 border-r border-amber-200/60 pr-1.5 text-amber-600 font-sans">البيان: {row.deliveredDirectNote}</span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Column: المورد والعميل إن وجد */}
                    {statementRows.some(r => r.supplierName || r.customerName) && (
                      <>
                        <td className="border-l border-amber-200 py-1 px-2 text-center font-sans text-xs text-amber-700">
                          {row.supplierName || '-'}
                        </td>
                        <td className="border-l border-amber-200 py-1 px-2 text-center font-sans text-xs text-emerald-700">
                          {row.customerName || '-'}
                        </td>
                      </>
                    )}

                    {/* Column 3: الكمية */}
                    <td className="border-l border-amber-200 py-1 px-2 font-mono text-center">
                      {isEditMode ? (
                        <div className="flex gap-1 justify-center items-center">
                          <input
                            type="text"
                            value={row.quantity}
                            onChange={(e) => handleUpdateRowCell(row.id, 'quantity', e.target.value)}
                            className="text-center text-3xs font-mono bg-amber-50/50 border border-amber-200 rounded px-1 py-1 focus:outline-none focus:border-amber-500 w-16"
                          />
                          <input
                            type="text"
                            value={row.unit || ''}
                            onChange={(e) => handleUpdateRowCell(row.id, 'unit', e.target.value)}
                            className="text-center text-3xs bg-amber-50/50 border border-amber-200 rounded px-1 py-1 focus:outline-none focus:border-amber-500 w-10"
                            placeholder="وحدة"
                          />
                        </div>
                      ) : (
                        <span className={`font-bold ${goldBoldTheme ? 'text-amber-500 font-extrabold text-[1.1em]' : 'text-amber-600'}`}>
                          {row.quantity}
                        </span>
                      )}
                    </td>

                    {/* Column 4: السعر */}
                    <td className="border-l border-amber-200 py-1 px-2 font-mono text-center">
                      {isEditMode ? (
                        <input
                          type="text"
                          value={row.price}
                          onChange={(e) => handleUpdateRowCell(row.id, 'price', e.target.value)}
                          className="text-center text-3xs font-mono bg-amber-50/50 border border-amber-200 rounded px-1.5 py-1 focus:outline-none focus:border-amber-500 w-20"
                        />
                      ) : (
                        <span className={goldBoldTheme ? 'text-amber-500/90 font-bold' : 'text-slate-500'}>
                          {typeof row.price === 'number' ? formatCurrencyValue(row.price) : row.price}
                        </span>
                      )}
                    </td>

                    {/* Column 5: الإجمالي (المدين) */}
                    <td className={`border-l border-amber-200 py-1 px-2 font-mono text-center font-bold ${goldBoldTheme ? 'text-amber-500 font-extrabold' : 'text-amber-600'}`}>
                      {isEditMode ? (
                        <input
                          type="number"
                          value={row.value}
                          onChange={(e) => handleUpdateRowCell(row.id, 'value', parseFloat(e.target.value) || 0)}
                          className="text-center text-3xs font-mono bg-amber-50/50 border border-amber-200 rounded px-1.5 py-1 focus:outline-none focus:border-amber-500 w-24"
                        />
                      ) : (
                        <span>{row.value > 0 ? formatCurrencyValue(row.value) : '-'}</span>
                      )}
                    </td>

                    {/* Column 6: المدفوع / السداد */}
                    <td className="border-l border-amber-200 py-1 px-2 font-mono text-center font-bold text-red-600">
                      {isEditMode ? (
                        <input
                          type="number"
                          value={row.payment}
                          onChange={(e) => handleUpdateRowCell(row.id, 'payment', parseFloat(e.target.value) || 0)}
                          className="text-center text-3xs font-mono bg-amber-50/50 border border-amber-200 rounded px-1.5 py-1 focus:outline-none focus:border-amber-500 w-24"
                        />
                      ) : (
                        <span className="text-red-600 font-extrabold print:text-red-600">{row.payment > 0 ? formatCurrencyValue(row.payment) : '-'}</span>
                      )}
                    </td>

                    {/* Column 7: الرصيد المرحل */}
                    <td className={`py-1 px-2 font-mono text-center font-black text-xs ${goldBoldTheme ? 'text-amber-500 text-[1.1em]' : 'text-amber-600'}`}>
                      {formatCurrencyValue(row.balance)}
                    </td>

                    {/* Optional Column: Actions in edit mode */}
                    {isEditMode && (
                      <td className="border-r border-amber-200 py-1 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(row.id)}
                          className="p-1.5 text-rose-600 hover:text-white hover:bg-rose-600 rounded-lg transition-all cursor-pointer"
                          title="حذف الحركة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}

                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-slate-400 font-sans space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs">لا يوجد معاملات مسجلة لهذه الجهة في الفترة المحددة.</p>
          </div>
        )}
      </div>

      {/* Signature Box (Only visible in Print Mode) */}
      <div className="hidden print:grid grid-cols-2 gap-8 pt-12 text-center text-xs font-sans">
        <div className="space-y-12">
          <p className="font-bold text-amber-600">أمين الصندوق والمحاسب المالي</p>
          <div className="border-b border-dashed border-slate-400 w-48 mx-auto"></div>
          <p className="text-3xs text-slate-400">التوقيع والختم</p>
        </div>
        <div className="space-y-12">
          <p className="font-bold text-amber-600">توقيع المستلم / العميل المقر بالرصيد</p>
          <div className="border-b border-dashed border-slate-400 w-48 mx-auto"></div>
          <p className="text-3xs text-slate-400">أقر بصحة الرصيد المذكور أعلاه</p>
        </div>
      </div>
        </>
      )}

      {/* PRINT PREVIEW MODAL */}
      {showPrintPreview && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/95 overflow-y-auto p-4 md:p-8 text-right font-sans" dir="rtl">
          {/* Top Control Bar */}
          <div className="max-w-4xl w-full mx-auto bg-slate-800 border border-slate-700 rounded-2xl p-4 mb-6 flex justify-between items-center shadow-lg print:hidden">
            <h3 className="text-sm font-extrabold text-amber-500 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>معاينة كشف الحساب قبل الطباعة (A4 Preview)</span>
            </h3>
            <div className="flex gap-2.5">
              <button 
                type="button"
                onClick={() => {
                  setShowPrintPreview(false);
                  setTimeout(() => window.print(), 100);
                }}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black px-4 py-2 rounded-xl cursor-pointer transition-all shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الآن 🖨️</span>
              </button>
              <button 
                type="button" 
                onClick={() => setShowPrintPreview(false)}
                className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition-all"
              >
                <span>إغلاق المعاينة ❌</span>
              </button>
            </div>
          </div>

          {/* Printable page content replicated inside a white sheet container */}
          <div className="max-w-4xl w-full mx-auto bg-white text-slate-900 rounded-2xl p-8 md:p-12 shadow-2xl space-y-8 font-sans border border-slate-200">
            
            {/* Header Letterhead */}
            <div className="space-y-4 pb-6 border-b-2 border-slate-900">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-black text-amber-600">{settings.companyNameAr}</h1>
                  <p className="text-xs text-slate-600 mt-1 font-bold">{settings.businessActivity || 'للتجارة العامة والمحاسبة المالية'}</p>
                  <p className="text-xs text-slate-600 font-bold">الرقم الضريبي: {settings.vatNumber}</p>
                  <p className="text-xs text-slate-600 font-bold">السجل التجاري: {settings.commercialRegistration}</p>
                  <p className="text-xs text-slate-600 font-bold">{settings.addressAr}</p>
                </div>
                <div className="text-left font-mono text-xs text-slate-500 font-bold space-y-1">
                  <div>التاريخ: {new Date().toLocaleDateString('ar-EG')}</div>
                  <div>الصفحة: 1 من 1</div>
                  <div className="text-3xs text-slate-400 font-sans font-normal">معاينة النظام (AI Preview)</div>
                </div>
              </div>
              <div className="text-center py-5 bg-amber-50/40 rounded-2xl border border-amber-200">
                <h2 className="text-base font-black text-amber-700">كشف حساب مالي تفصيلي موحد</h2>
                <p className="text-xs text-slate-600 mt-1.5 font-bold">الفترة: {startDate || 'من بداية التعامل'} إلى {endDate || 'اليوم'}</p>
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-2 gap-6 pb-2">
              <div className="space-y-1.5 text-right">
                <span className="text-3xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-bold block w-fit">تفاصيل الحساب والجهة</span>
                <h3 className="text-lg font-black text-amber-700 font-sans">{activeContact.nameAr}</h3>
                <p className="text-xs text-slate-500 font-mono font-bold">{activeContact.nameEn}</p>
                <div className="text-xs text-slate-700 space-y-1 font-sans font-bold">
                  <div>رقم الهاتف: <span className="font-mono">{activeContact.phone}</span></div>
                  {activeContact.vatNumber && <div>الرقم الضريبي المعتمد: <span className="font-mono">{activeContact.vatNumber}</span></div>}
                  {('commercialRegistration' in activeContact) && (activeContact as any).commercialRegistration && <div>السجل التجاري للجهة: <span className="font-mono">{(activeContact as any).commercialRegistration}</span></div>}
                </div>
              </div>

              {/* Totals Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between text-right">
                <span className="text-3xs text-slate-400 font-bold">ملخص كشف الحركة المالي الحالي</span>
                <div className="grid grid-cols-3 gap-2 text-center pt-2">
                  <div className="bg-white p-2 rounded-xl border border-slate-100">
                    <p className="text-[9px] text-slate-500 font-bold">مجموع القيمة</p>
                    <p className="text-xs font-black text-amber-600 font-mono mt-1">{formatCurrencyValue(totalValue)}</p>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-slate-100">
                    <p className="text-[9px] text-slate-500 font-bold">مجموع السداد</p>
                    <p className="text-xs font-black text-emerald-600 font-mono mt-1">{formatCurrencyValue(totalPayment)}</p>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-slate-100">
                    <p className="text-[9px] text-slate-500 font-bold">الرصيد المتبقي</p>
                    <p className="text-xs font-black text-rose-600 font-mono mt-1">{formatCurrencyValue(totalOutstanding)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Statement Rows Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs font-sans font-bold border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-amber-600 text-white">
                    <th className="border border-slate-300 p-2.5 text-center">التاريخ</th>
                    <th className="border border-slate-300 p-2.5">البيان والحركة والجهة</th>
                    <th className="border border-slate-300 p-2.5 text-center">سعر الطن/الوحدة</th>
                    <th className="border border-slate-300 p-2.5 text-center">الكمية (طن - كيلو)</th>
                    <th className="border border-slate-300 p-2.5 text-center">قيمة المشتريات/البضاعة</th>
                    <th className="border border-slate-300 p-2.5 text-center">المدفوعات/السندات</th>
                    <th className="border border-slate-300 p-2.5 text-center">الرصيد التراكمي</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerRowsWithBalance.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors border-b border-slate-200">
                      <td className="border border-slate-300 p-2 font-mono text-center">{row.date}</td>
                      <td className="border border-slate-300 p-2 text-right">
                        <div>{row.statement}</div>
                        {row.notes && <div className="text-[10px] text-slate-500 font-normal mt-0.5">{row.notes}</div>}
                        {(row.supplierName || row.customerName) && (
                          <div className="text-[10px] text-amber-700 mt-0.5 font-bold">
                            {row.supplierName && `المورد: ${row.supplierName}`}
                            {row.supplierName && row.customerName && ' | '}
                            {row.customerName && `العميل: ${row.customerName}`}
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-300 p-2 font-mono text-center">
                        {typeof row.price === 'number' ? formatCurrencyValue(row.price) : row.price}
                      </td>
                      <td className="border border-slate-300 p-2 font-mono text-center">
                        {typeof row.quantity === 'number' ? row.quantity : row.quantity}
                      </td>
                      <td className="border border-slate-300 p-2 font-mono text-left text-amber-700">
                        {row.value > 0 ? formatCurrencyValue(row.value) : '-'}
                      </td>
                      <td className="border border-slate-300 p-2 font-mono text-left text-emerald-700">
                        {row.payment > 0 ? formatCurrencyValue(row.payment) : '-'}
                      </td>
                      <td className="border border-slate-300 p-2 font-mono text-left font-black text-slate-900">
                        {formatCurrencyValue(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-10 text-center text-xs font-sans font-bold">
              <div className="space-y-12">
                <p className="font-extrabold text-amber-700">أمين الصندوق والمحاسب المالي المعتمد</p>
                <div className="border-b border-dashed border-slate-400 w-48 mx-auto"></div>
                <p className="text-[10px] text-slate-500 font-normal">توقيع وختم الإدارة المالية</p>
              </div>
              <div className="space-y-12">
                <p className="font-extrabold text-amber-700">توقيع المستلم / الجهة المقرة بالصحة والرصيد</p>
                <div className="border-b border-dashed border-slate-400 w-48 mx-auto"></div>
                <p className="text-[10px] text-slate-500 font-normal">أقر بالصحة والرصيد المذكور</p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
