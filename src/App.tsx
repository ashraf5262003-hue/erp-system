import React, { useState, useEffect, useMemo } from 'react';
import { 
  Settings as SettingsType, 
  Customer, 
  Supplier, 
  Invoice, 
  Expense, 
  AIMessage, 
  InvoiceStatus,
  AppUser,
  AuditLog,
  Account,
  CostCenter,
  Product,
  Warehouse,
  WarehouseTransfer,
  Safe,
  BankAccount,
  JournalEntry,
  Cheque,
  BackupRecord,
  Voucher,
  PurchaseInvoice,
  InvestmentTransaction
} from './types';

// Initial Mock Data
import { 
  initialSettings, 
  initialCustomers, 
  initialSuppliers, 
  initialInvoices, 
  initialExpenses, 
  initialAIMessages,
  initialAccounts,
  initialCostCenters,
  initialProducts,
  initialWarehouses,
  initialWarehouseTransfers,
  initialSafes,
  initialBankAccounts,
  initialJournalEntries,
  initialCheques,
  initialBackups,
  initialUsers,
  initialAuditLogs
} from './utils/initialData';

// Components
import Dashboard from './components/Dashboard';
import Invoices from './components/Invoices';
import PurchaseInvoices from './components/PurchaseInvoices';
import Expenses from './components/Expenses';
import Contacts from './components/Contacts';
import Reports from './components/Reports';
import Settings from './components/Settings';
import AIAssistant from './components/AIAssistant';
import Login from './components/Login';
import ChartOfAccounts from './components/ChartOfAccounts';
import Inventory from './components/Inventory';
import Treasury from './components/Treasury';
import GeneralLedger from './components/GeneralLedger';
import UsersPermissions from './components/UsersPermissions';
import BackupModule from './components/BackupModule';
import Investments from './components/Investments';

// Icons
import { 
  LayoutDashboard, 
  FileText, 
  Receipt, 
  ArrowDownRight,
  Users, 
  BarChart3, 
  Settings as SettingsIcon, 
  Bot,
  HelpCircle,
  Menu,
  X,
  TrendingUp,
  Percent,
  LogOut,
  FolderTree,
  Boxes,
  Coins,
  BookOpen,
  ShieldCheck,
  Database,
  FileCheck2,
  Search,
  Sun,
  Moon,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

export default function App() {
  // One-time migration to clear demo data and set Egyptian defaults
  if (localStorage.getItem('ar_egypt_reset_v4') !== 'true') {
    localStorage.removeItem('ar_acc_settings');
    localStorage.removeItem('ar_acc_customers');
    localStorage.removeItem('ar_acc_suppliers');
    localStorage.removeItem('ar_acc_invoices');
    localStorage.removeItem('ar_acc_expenses');
    localStorage.removeItem('ar_acc_aimessages');
    localStorage.removeItem('ar_acc_accounts');
    localStorage.removeItem('ar_acc_cost_centers');
    localStorage.removeItem('ar_acc_products');
    localStorage.removeItem('ar_acc_warehouses');
    localStorage.removeItem('ar_acc_transfers');
    localStorage.removeItem('ar_acc_safes');
    localStorage.removeItem('ar_acc_banks');
    localStorage.removeItem('ar_acc_journals');
    localStorage.removeItem('ar_acc_cheques');
    localStorage.setItem('ar_egypt_reset_v4', 'true');
  }

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem('ar_acc_logged_in') === 'true';
  });

  const [zoom, setZoom] = useState<number>(() => {
    const saved = localStorage.getItem('ar_acc_zoom');
    return saved ? Number(saved) : 100;
  });

  useEffect(() => {
    const body = document.body;
    if (body) {
      (body.style as any).zoom = `${zoom}%`;
    }
    localStorage.setItem('ar_acc_zoom', String(zoom));
  }, [zoom]);

  // 1. Core State synced with localStorage
  const [settings, setSettings] = useState<SettingsType>(() => {
    const data = localStorage.getItem('ar_acc_settings');
    return data ? JSON.parse(data) : initialSettings;
  });

  // Dynamic Theme Styling Engine
  useEffect(() => {
    const root = document.documentElement;
    const themeId = settings.themeId || 'gold';
    
    const themes: Record<string, Record<string, string>> = {
      gold: {
        '--color-bg-main': '#08090e',
        '--color-bg-sidebar': '#0a0c14',
        '--color-bg-card': '#111422',
        '--color-border': 'rgba(197, 168, 128, 0.12)',
        '--color-text-main': '#cbd5e1',
        '--color-text-title': '#ffffff',
        '--color-text-muted': '#94a3b8',
        '--color-text-dim': '#64748b',
        '--color-primary-start': '#c5a880',
        '--color-primary-end': '#a4865d',
        '--color-primary-hover-start': '#d4bfa2',
        '--color-primary-hover-end': '#b3956c',
        '--color-accent': '#10b981',
        '--color-accent-hover': '#059669',
        '--color-accent-text': '#34d399',
        '--color-accent-light': 'rgba(16, 185, 129, 0.12)',
        '--color-accent-border': 'rgba(16, 185, 129, 0.2)',
        '--color-input-bg': '#0b0d16',
        '--color-input-border': 'rgba(197, 168, 128, 0.15)',
        '--color-input-focus-bg': '#0f121e',
        '--color-input-focus-border': '#c5a880',
        '--color-input-focus-shadow': 'rgba(197, 168, 128, 0.2)',
        '--color-table-header-bg': '#141829',
        '--color-row-hover-bg': '#171c30',
        '--color-interactive-hover-bg': '#1a2037',
        '--scrollbar-track-bg': '#08090e',
        '--scrollbar-thumb-bg': '#1e2439',
        '--scrollbar-thumb-hover-bg': '#2b334f',
        '--selection-bg': 'rgba(197, 168, 128, 0.3)',
        '--color-kpi-bg': '#111422',
        '--color-kpi-border': 'rgba(197, 168, 128, 0.15)',
        '--color-kpi-title': '#cbd5e1',
        '--color-kpi-value': '#c5a880',
        '--color-kpi-muted': 'rgba(197, 168, 128, 0.7)'
      },
      sapphire: {
        '--color-bg-main': '#030712',
        '--color-bg-sidebar': '#0b0f19',
        '--color-bg-card': '#0f172a',
        '--color-border': 'rgba(59, 130, 246, 0.12)',
        '--color-text-main': '#cbd5e1',
        '--color-text-title': '#ffffff',
        '--color-text-muted': '#94a3b8',
        '--color-text-dim': '#64748b',
        '--color-primary-start': '#3b82f6',
        '--color-primary-end': '#1d4ed8',
        '--color-primary-hover-start': '#60a5fa',
        '--color-primary-hover-end': '#2563eb',
        '--color-accent': '#38bdf8',
        '--color-accent-hover': '#0ea5e9',
        '--color-accent-text': '#38bdf8',
        '--color-accent-light': 'rgba(56, 189, 248, 0.12)',
        '--color-accent-border': 'rgba(56, 189, 248, 0.2)',
        '--color-input-bg': '#1e293b',
        '--color-input-border': 'rgba(59, 130, 246, 0.15)',
        '--color-input-focus-bg': '#1e293b',
        '--color-input-focus-border': '#3b82f6',
        '--color-input-focus-shadow': 'rgba(59, 130, 246, 0.2)',
        '--color-table-header-bg': '#1e293b',
        '--color-row-hover-bg': '#334155',
        '--color-interactive-hover-bg': '#475569',
        '--scrollbar-track-bg': '#030712',
        '--scrollbar-thumb-bg': '#334155',
        '--scrollbar-thumb-hover-bg': '#475569',
        '--selection-bg': 'rgba(59, 130, 246, 0.3)',
        '--color-kpi-bg': '#0f172a',
        '--color-kpi-border': 'rgba(59, 130, 246, 0.15)',
        '--color-kpi-title': '#cbd5e1',
        '--color-kpi-value': '#3b82f6',
        '--color-kpi-muted': '#60a5fa'
      },
      emerald: {
        '--color-bg-main': '#040807',
        '--color-bg-sidebar': '#020b08',
        '--color-bg-card': '#06130e',
        '--color-border': 'rgba(16, 185, 129, 0.12)',
        '--color-text-main': '#cbd5e1',
        '--color-text-title': '#ffffff',
        '--color-text-muted': '#94a3b8',
        '--color-text-dim': '#64748b',
        '--color-primary-start': '#10b981',
        '--color-primary-end': '#047857',
        '--color-primary-hover-start': '#34d399',
        '--color-primary-hover-end': '#059669',
        '--color-accent': '#14b8a6',
        '--color-accent-hover': '#0d9488',
        '--color-accent-text': '#2dd4bf',
        '--color-accent-light': 'rgba(20, 184, 166, 0.12)',
        '--color-accent-border': 'rgba(20, 184, 166, 0.2)',
        '--color-input-bg': '#0c1f17',
        '--color-input-border': 'rgba(16, 185, 129, 0.15)',
        '--color-input-focus-bg': '#0c2d20',
        '--color-input-focus-border': '#10b981',
        '--color-input-focus-shadow': 'rgba(16, 185, 129, 0.2)',
        '--color-table-header-bg': '#0c2d20',
        '--color-row-hover-bg': '#0f3c2b',
        '--color-interactive-hover-bg': '#134e38',
        '--scrollbar-track-bg': '#040807',
        '--scrollbar-thumb-bg': '#0f3c2b',
        '--scrollbar-thumb-hover-bg': '#134e38',
        '--selection-bg': 'rgba(16, 185, 129, 0.3)',
        '--color-kpi-bg': '#06130e',
        '--color-kpi-border': 'rgba(16, 185, 129, 0.15)',
        '--color-kpi-title': '#cbd5e1',
        '--color-kpi-value': '#10b981',
        '--color-kpi-muted': '#34d399'
      },
      purple: {
        '--color-bg-main': '#090514',
        '--color-bg-sidebar': '#0a0616',
        '--color-bg-card': '#120c24',
        '--color-border': 'rgba(139, 92, 246, 0.12)',
        '--color-text-main': '#cbd5e1',
        '--color-text-title': '#ffffff',
        '--color-text-muted': '#94a3b8',
        '--color-text-dim': '#64748b',
        '--color-primary-start': '#8b5cf6',
        '--color-primary-end': '#6d28d9',
        '--color-primary-hover-start': '#a78bfa',
        '--color-primary-hover-end': '#7c3aed',
        '--color-accent': '#ec4899',
        '--color-accent-hover': '#db2777',
        '--color-accent-text': '#f472b6',
        '--color-accent-light': 'rgba(236, 72, 153, 0.12)',
        '--color-accent-border': 'rgba(236, 72, 153, 0.2)',
        '--color-input-bg': '#1b1233',
        '--color-input-border': 'rgba(139, 92, 246, 0.15)',
        '--color-input-focus-bg': '#221840',
        '--color-input-focus-border': '#8b5cf6',
        '--color-input-focus-shadow': 'rgba(139, 92, 246, 0.2)',
        '--color-table-header-bg': '#221840',
        '--color-row-hover-bg': '#291e4d',
        '--color-interactive-hover-bg': '#33265c',
        '--scrollbar-track-bg': '#090514',
        '--scrollbar-thumb-bg': '#291e4d',
        '--scrollbar-thumb-hover-bg': '#33265c',
        '--selection-bg': 'rgba(139, 92, 246, 0.3)',
        '--color-kpi-bg': '#120c24',
        '--color-kpi-border': 'rgba(139, 92, 246, 0.15)',
        '--color-kpi-title': '#cbd5e1',
        '--color-kpi-value': '#8b5cf6',
        '--color-kpi-muted': '#a78bfa'
      },
      carbon: {
        '--color-bg-main': '#0b0c10',
        '--color-bg-sidebar': '#15161b',
        '--color-bg-card': '#1f2128',
        '--color-border': 'rgba(148, 163, 184, 0.12)',
        '--color-text-main': '#cbd5e1',
        '--color-text-title': '#ffffff',
        '--color-text-muted': '#94a3b8',
        '--color-text-dim': '#64748b',
        '--color-primary-start': '#94a3b8',
        '--color-primary-end': '#475569',
        '--color-primary-hover-start': '#cbd5e1',
        '--color-primary-hover-end': '#64748b',
        '--color-accent': '#f59e0b',
        '--color-accent-hover': '#d97706',
        '--color-accent-text': '#fbbf24',
        '--color-accent-light': 'rgba(245, 158, 11, 0.12)',
        '--color-accent-border': 'rgba(245, 158, 11, 0.2)',
        '--color-input-bg': '#242731',
        '--color-input-border': 'rgba(148, 163, 184, 0.15)',
        '--color-input-focus-bg': '#2d313d',
        '--color-input-focus-border': '#94a3b8',
        '--color-input-focus-shadow': 'rgba(148, 163, 184, 0.2)',
        '--color-table-header-bg': '#2d313d',
        '--color-row-hover-bg': '#373c4a',
        '--color-interactive-hover-bg': '#414757',
        '--scrollbar-track-bg': '#0b0c10',
        '--scrollbar-thumb-bg': '#373c4a',
        '--scrollbar-thumb-hover-bg': '#414757',
        '--selection-bg': 'rgba(148, 163, 184, 0.3)',
        '--color-kpi-bg': '#1f2128',
        '--color-kpi-border': 'rgba(148, 163, 184, 0.15)',
        '--color-kpi-title': '#cbd5e1',
        '--color-kpi-value': '#94a3b8',
        '--color-kpi-muted': '#cbd5e1'
      },
      light: {
        '--color-bg-main': '#f1f5f9',
        '--color-bg-sidebar': '#ffffff',
        '--color-bg-card': '#ffffff',
        '--color-border': '#cbd5e1',
        '--color-text-main': '#000000',
        '--color-text-title': '#000000',
        '--color-text-muted': '#000000',
        '--color-text-dim': '#090d16',
        '--color-primary-start': '#10b981',
        '--color-primary-end': '#059669',
        '--color-primary-hover-start': '#34d399',
        '--color-primary-hover-end': '#059669',
        '--color-accent': '#10b981',
        '--color-accent-hover': '#059669',
        '--color-accent-text': '#000000',
        '--color-accent-light': 'rgba(16, 185, 129, 0.12)',
        '--color-accent-border': 'rgba(16, 185, 129, 0.2)',
        '--color-input-bg': '#ffffff',
        '--color-input-border': '#94a3b8',
        '--color-input-focus-bg': '#ffffff',
        '--color-input-focus-border': '#10b981',
        '--color-input-focus-shadow': 'rgba(16, 185, 129, 0.2)',
        '--color-table-header-bg': '#f1f5f9',
        '--color-row-hover-bg': '#e2e8f0',
        '--color-interactive-hover-bg': '#cbd5e1',
        '--scrollbar-track-bg': '#f1f5f9',
        '--scrollbar-thumb-bg': '#cbd5e1',
        '--scrollbar-thumb-hover-bg': '#94a3b8',
        '--selection-bg': 'rgba(16, 185, 129, 0.25)',
        '--color-kpi-bg': '#334155',
        '--color-kpi-border': '#1e293b',
        '--color-kpi-title': '#f8fafc',
        '--color-kpi-value': '#ffffff',
        '--color-kpi-muted': '#cbd5e1'
      }
    };

    const selectedTheme = themes[themeId] || themes.gold;
    
    // Toggle theme-light class for specific css overrides
    if (themeId === 'light') {
      root.classList.add('theme-light');
    } else {
      root.classList.remove('theme-light');
    }
    
    // Apply selected theme variables
    Object.entries(selectedTheme).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Handle Custom Color overrides (if customized by the user!)
    if (settings.themePrimaryColor) {
      root.style.setProperty('--color-primary-start', settings.themePrimaryColor);
      root.style.setProperty('--color-primary-hover-start', settings.themePrimaryColor + 'cc');
      root.style.setProperty('--color-input-focus-border', settings.themePrimaryColor);
    }
    if (settings.themeSecondaryColor) {
      root.style.setProperty('--color-primary-end', settings.themeSecondaryColor);
      root.style.setProperty('--color-primary-hover-end', settings.themeSecondaryColor + 'cc');
    }
  }, [settings.themeId, settings.themePrimaryColor, settings.themeSecondaryColor]);

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const data = localStorage.getItem('ar_acc_customers');
    return data ? JSON.parse(data) : initialCustomers;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const data = localStorage.getItem('ar_acc_suppliers');
    return data ? JSON.parse(data) : initialSuppliers;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const data = localStorage.getItem('ar_acc_invoices');
    return data ? JSON.parse(data) : initialInvoices;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const data = localStorage.getItem('ar_acc_expenses');
    return data ? JSON.parse(data) : initialExpenses;
  });

  const [aiMessages, setAiMessages] = useState<AIMessage[]>(() => {
    const data = localStorage.getItem('ar_acc_aimessages');
    return data ? JSON.parse(data) : initialAIMessages;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const data = localStorage.getItem('ar_acc_accounts');
    return data ? JSON.parse(data) : initialAccounts;
  });

  const [costCenters, setCostCenters] = useState<CostCenter[]>(() => {
    const data = localStorage.getItem('ar_acc_cost_centers');
    return data ? JSON.parse(data) : initialCostCenters;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const data = localStorage.getItem('ar_acc_products');
    return data ? JSON.parse(data) : initialProducts;
  });

  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => {
    const data = localStorage.getItem('ar_acc_warehouses');
    return data ? JSON.parse(data) : initialWarehouses;
  });

  const [transfers, setTransfers] = useState<WarehouseTransfer[]>(() => {
    const data = localStorage.getItem('ar_acc_transfers');
    return data ? JSON.parse(data) : initialWarehouseTransfers;
  });

  const [safes, setSafes] = useState<Safe[]>(() => {
    const data = localStorage.getItem('ar_acc_safes');
    return data ? JSON.parse(data) : initialSafes;
  });

  const [banks, setBanks] = useState<BankAccount[]>(() => {
    const data = localStorage.getItem('ar_acc_banks');
    return data ? JSON.parse(data) : initialBankAccounts;
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const data = localStorage.getItem('ar_acc_journals');
    return data ? JSON.parse(data) : initialJournalEntries;
  });

  const [cheques, setCheques] = useState<Cheque[]>(() => {
    const data = localStorage.getItem('ar_acc_cheques');
    return data ? JSON.parse(data) : initialCheques;
  });

  const [backups, setBackups] = useState<BackupRecord[]>(() => {
    const data = localStorage.getItem('ar_acc_backups');
    return data ? JSON.parse(data) : initialBackups;
  });

  const [users, setUsers] = useState<AppUser[]>(() => {
    const data = localStorage.getItem('ar_acc_users');
    return data ? JSON.parse(data) : initialUsers;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const data = localStorage.getItem('ar_acc_audit_logs');
    return data ? JSON.parse(data) : initialAuditLogs;
  });

  const [vouchers, setVouchers] = useState<Voucher[]>(() => {
    const data = localStorage.getItem('ar_acc_vouchers');
    return data ? JSON.parse(data) : [];
  });

  const [purchaseInvoices, setPurchaseInvoices] = useState<PurchaseInvoice[]>(() => {
    const data = localStorage.getItem('ar_acc_purchase_invoices');
    return data ? JSON.parse(data) : [];
  });

  const [investmentTransactions, setInvestmentTransactions] = useState<InvestmentTransaction[]>(() => {
    const data = localStorage.getItem('ar_acc_investment_transactions');
    return data ? JSON.parse(data) : [];
  });

  useEffect(() => {
    localStorage.setItem('ar_acc_investment_transactions', JSON.stringify(investmentTransactions));
  }, [investmentTransactions]);

  // Global Search Engine State
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [searchTarget, setSearchTarget] = useState<{
    tab: string;
    subTab?: string;
    searchTerm?: string;
    selectedId?: string;
    contactId?: string;
    contactType?: 'customer' | 'supplier';
  } | null>(null);

  // Global search shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Auto-reset searchTarget when navigating away from target tab manually
  useEffect(() => {
    if (searchTarget && searchTarget.tab !== activeTab) {
      setSearchTarget(null);
    }
  }, [activeTab]);

  // Global Search Computation
  const globalSearchResults = useMemo(() => {
    const query = globalSearchQuery.trim().toLowerCase();
    if (!query) return [];

    const results: {
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      badgeColor: string;
      onClick: () => void;
    }[] = [];

    // 1. Search Invoices
    invoices.forEach(inv => {
      const cust = customers.find(c => c.id === inv.customerId);
      const matchNum = inv.number?.toLowerCase()?.includes(query);
      const matchCust = cust?.nameAr?.toLowerCase()?.includes(query) || cust?.nameEn?.toLowerCase()?.includes(query);
      const matchItems = inv.items?.some(item => item.name?.toLowerCase()?.includes(query));
      if (matchNum || matchCust || matchItems) {
        results.push({
          id: `inv-${inv.id}`,
          title: `فاتورة مبيعات ${inv.number}`,
          subtitle: `العميل: ${cust?.nameAr || 'غير محدد'} | الإجمالي: ${inv.total.toLocaleString()} ر.س | التاريخ: ${inv.date}`,
          badge: 'مبيعات',
          badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
          onClick: () => {
            setSearchTarget({ tab: 'invoices', selectedId: inv.id });
            setActiveTab('invoices');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 2. Search Purchase Invoices
    purchaseInvoices.forEach(inv => {
      const supp = suppliers.find(s => s.id === inv.supplierId);
      const matchNum = inv.number?.toLowerCase()?.includes(query);
      const matchSupp = supp?.nameAr?.toLowerCase()?.includes(query) || supp?.nameEn?.toLowerCase()?.includes(query);
      const matchItems = inv.items?.some(item => item.name?.toLowerCase()?.includes(query));
      if (matchNum || matchSupp || matchItems) {
        results.push({
          id: `pur-${inv.id}`,
          title: `فاتورة مشتريات ${inv.number}`,
          subtitle: `المورد: ${supp?.nameAr || 'غير محدد'} | الإجمالي: ${inv.total.toLocaleString()} ر.س | التاريخ: ${inv.date}`,
          badge: 'مشتريات',
          badgeColor: 'bg-amber-50 text-amber-700 border border-amber-100',
          onClick: () => {
            setSearchTarget({ tab: 'purchase_invoices', selectedId: inv.id });
            setActiveTab('purchase_invoices');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 3. Search Customers
    customers.forEach(cust => {
      const matchName = cust.nameAr?.toLowerCase()?.includes(query) || cust.nameEn?.toLowerCase()?.includes(query);
      const matchPhone = cust.phone?.toLowerCase()?.includes(query);
      const matchVat = cust.vatNumber?.toLowerCase()?.includes(query);
      if (matchName || matchPhone || matchVat) {
        results.push({
          id: `cust-${cust.id}`,
          title: cust.nameAr,
          subtitle: `عميل | هاتف: ${cust.phone || 'لا يوجد'} | الرصيد: ${(cust.balance || 0).toLocaleString()} ر.س`,
          badge: 'عميل',
          badgeColor: 'bg-sky-50 text-sky-700 border border-sky-100',
          onClick: () => {
            setSearchTarget({ tab: 'contacts', contactId: cust.id, contactType: 'customer' });
            setActiveTab('contacts');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 4. Search Suppliers
    suppliers.forEach(supp => {
      const matchName = supp.nameAr?.toLowerCase()?.includes(query) || supp.nameEn?.toLowerCase()?.includes(query);
      const matchPhone = supp.phone?.toLowerCase()?.includes(query);
      const matchVat = supp.vatNumber?.toLowerCase()?.includes(query);
      if (matchName || matchPhone || matchVat) {
        results.push({
          id: `supp-${supp.id}`,
          title: supp.nameAr,
          subtitle: `مورد | هاتف: ${supp.phone || 'لا يوجد'} | الرصيد: ${(supp.balance || 0).toLocaleString()} ر.س`,
          badge: 'مورد',
          badgeColor: 'bg-rose-50 text-rose-700 border border-rose-100',
          onClick: () => {
            setSearchTarget({ tab: 'contacts', contactId: supp.id, contactType: 'supplier' });
            setActiveTab('contacts');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 5. Search Products
    products.forEach(prod => {
      const matchName = prod.nameAr?.toLowerCase()?.includes(query) || prod.nameEn?.toLowerCase()?.includes(query);
      const matchBarcode = prod.barcode?.toLowerCase()?.includes(query);
      const matchCode = prod.internalCode?.toLowerCase()?.includes(query);
      const matchCategory = prod.category?.toLowerCase()?.includes(query);
      if (matchName || matchBarcode || matchCode || matchCategory) {
        results.push({
          id: `prod-${prod.id}`,
          title: prod.nameAr,
          subtitle: `صنف مخزني | رمز: ${prod.internalCode || 'لا يوجد'} | المخزون الحالي: ${prod.stock} ${prod.baseUnit} | السعر: ${prod.salePrice2} ر.س`,
          badge: 'أصناف',
          badgeColor: 'bg-teal-50 text-teal-700 border border-teal-100',
          onClick: () => {
            setSearchTarget({ tab: 'inventory', subTab: 'items', searchTerm: prod.nameAr });
            setActiveTab('inventory');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 6. Search Safes
    safes.forEach(safe => {
      const matchName = safe.nameAr?.toLowerCase()?.includes(query) || safe.nameEn?.toLowerCase()?.includes(query);
      if (matchName) {
        results.push({
          id: `safe-${safe.id}`,
          title: safe.nameAr,
          subtitle: `خزينة نقدية | الرصيد المتوفر: ${safe.balance.toLocaleString()} ر.س`,
          badge: 'خزينة',
          badgeColor: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
          onClick: () => {
            setSearchTarget({ tab: 'treasury', subTab: 'safes', searchTerm: safe.nameAr });
            setActiveTab('treasury');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 7. Search Banks
    banks.forEach(bank => {
      const matchBank = bank.bankName?.toLowerCase()?.includes(query) || bank.accountNumber?.toLowerCase()?.includes(query);
      if (matchBank) {
        results.push({
          id: `bank-${bank.id}`,
          title: `${bank.bankName} - ${bank.accountNumber}`,
          subtitle: `حساب بنكي | الرصيد المتوفر: ${bank.balance.toLocaleString()} ر.س`,
          badge: 'بنك',
          badgeColor: 'bg-blue-50 text-blue-700 border border-blue-100',
          onClick: () => {
            setSearchTarget({ tab: 'treasury', subTab: 'safes', searchTerm: bank.bankName });
            setActiveTab('treasury');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 8. Search Vouchers
    vouchers.forEach(vch => {
      const matchNum = vch.number?.toLowerCase()?.includes(query);
      const matchDesc = vch.description?.toLowerCase()?.includes(query);
      const matchAmt = vch.amount?.toString()?.includes(query);
      if (matchNum || matchDesc || matchAmt) {
        results.push({
          id: `vch-${vch.id}`,
          title: `سند ${vch.type === 'receipt' ? 'قبض' : 'صرف'} ${vch.number}`,
          subtitle: `البيان: ${vch.description} | المبلغ: ${vch.amount.toLocaleString()} ر.س | التاريخ: ${vch.date}`,
          badge: 'سندات',
          badgeColor: 'bg-violet-50 text-violet-700 border border-violet-100',
          onClick: () => {
            setSearchTarget({ tab: 'vouchers', subTab: 'vouchers', searchTerm: vch.number });
            setActiveTab('vouchers');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 9. Search Expenses
    expenses.forEach(exp => {
      const matchDesc = exp.description?.toLowerCase()?.includes(query);
      const matchCat = exp.category?.toLowerCase()?.includes(query);
      const matchAmt = exp.amount?.toString()?.includes(query);
      if (matchDesc || matchCat || matchAmt) {
        results.push({
          id: `exp-${exp.id}`,
          title: exp.description || `مصروف ${exp.category}`,
          subtitle: `فئة المصروف: ${exp.category} | المبلغ: ${exp.total.toLocaleString()} ر.س | التاريخ: ${exp.date}`,
          badge: 'مصروفات',
          badgeColor: 'bg-rose-50 text-rose-700 border border-rose-100',
          onClick: () => {
            setSearchTarget({ tab: 'expenses', searchTerm: exp.description });
            setActiveTab('expenses');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    // 10. Search Accounts
    accounts.forEach(acc => {
      const matchName = acc.nameAr?.toLowerCase()?.includes(query) || acc.nameEn?.toLowerCase()?.includes(query);
      const matchCode = acc.code?.toLowerCase()?.includes(query);
      if (matchName || matchCode) {
        results.push({
          id: `acc-${acc.id}`,
          title: `${acc.code} - ${acc.nameAr}`,
          subtitle: `دليل الحسابات | النوع: ${acc.type} | الرصيد الحالي: ${acc.balance.toLocaleString()} ر.س`,
          badge: 'حسابات',
          badgeColor: 'bg-slate-100 text-slate-700 border border-slate-200',
          onClick: () => {
            setSearchTarget({ tab: 'coa', subTab: 'tree', searchTerm: acc.code });
            setActiveTab('coa');
            setIsGlobalSearchOpen(false);
            setGlobalSearchQuery('');
          }
        });
      }
    });

    return results;
  }, [globalSearchQuery, invoices, purchaseInvoices, customers, suppliers, products, safes, banks, vouchers, expenses, accounts]);

  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  // Recalculate account balances dynamically based on journal entries and sub-ledgers
  const accountsWithBalances = useMemo(() => {
    // 1. Calculate manual adjustments from journal entries (JV)
    const manualBalances: Record<string, number> = {};
    accounts.forEach(acc => {
      manualBalances[acc.id] = 0;
    });

    journalEntries.forEach(entry => {
      if (!entry.isApproved) return;
      if (entry.type !== 'manual') return; // only manual journal entries are added as manual adjustments
      
      entry.items.forEach(item => {
        const acc = accounts.find(a => a.id === item.accountId);
        if (!acc) return;
        
        const isDebitNature = acc.type === 'asset' || acc.type === 'expense';
        if (isDebitNature) {
          manualBalances[item.accountId] = (manualBalances[item.accountId] || 0) + (item.debit || 0) - (item.credit || 0);
        } else {
          manualBalances[item.accountId] = (manualBalances[item.accountId] || 0) + (item.credit || 0) - (item.debit || 0);
        }
      });
    });

    // 2. Fetch balance values from sub-ledgers
    const safeBalances: Record<string, number> = {};
    safes.forEach(s => {
      safeBalances[s.id] = s.balance;
    });

    const bankBalances: Record<string, number> = {};
    banks.forEach(b => {
      bankBalances[b.id] = b.balance;
    });

    const totalCustomerBalance = customers.reduce((sum, c) => sum + (c.balance || 0), 0);
    const totalSupplierBalance = suppliers.reduce((sum, s) => sum + (s.balance || 0), 0);

    const totalSalesSubtotal = invoices.reduce((sum, inv) => sum + (inv.subtotal || 0), 0);
    const totalSalesVat = invoices.reduce((sum, inv) => sum + (inv.vatTotal || 0), 0);
    const totalExpenseVat = expenses.reduce((sum, exp) => sum + (exp.vatAmount || 0), 0);
    const netVatLiability = totalSalesVat - totalExpenseVat;

    const rentExpenses = expenses.filter(e => e.category === 'Rent').reduce((sum, e) => sum + e.amount, 0);
    const salaryExpenses = expenses.filter(e => e.category === 'Salaries').reduce((sum, e) => sum + e.amount, 0);
    const marketingExpenses = expenses.filter(e => e.category === 'Marketing').reduce((sum, e) => sum + e.amount, 0);
    const generalExpenses = expenses.filter(e => e.category !== 'Rent' && e.category !== 'Salaries' && e.category !== 'Marketing').reduce((sum, e) => sum + e.amount, 0);

    // 3. Compute base balance for each leaf account
    const leafComputed: Record<string, number> = {};
    accounts.forEach(acc => {
      const manualEffect = manualBalances[acc.id] || 0;

      if (acc.linkType === 'safe' && acc.linkedId) {
        leafComputed[acc.id] = (safeBalances[acc.linkedId] || 0) + manualEffect;
      } else if (acc.linkType === 'bank' && acc.linkedId) {
        leafComputed[acc.id] = (bankBalances[acc.linkedId] || 0) + manualEffect;
      } else if (acc.code === '1130') { // العملاء
        leafComputed[acc.id] = totalCustomerBalance + manualEffect;
      } else if (acc.code === '2110') { // الموردين
        leafComputed[acc.id] = totalSupplierBalance + manualEffect;
      } else if (acc.code === '2120') { // ضريبة القيمة المضافة
        leafComputed[acc.id] = netVatLiability + manualEffect;
      } else if (acc.code === '4100') { // إيرادات المبيعات
        leafComputed[acc.id] = totalSalesSubtotal + manualEffect;
      } else if (acc.code === '5110') { // الرواتب والأجور
        leafComputed[acc.id] = salaryExpenses + manualEffect;
      } else if (acc.code === '5120') { // الإيجارات
        leafComputed[acc.id] = rentExpenses + manualEffect;
      } else if (acc.code === '5130') { // دعاية وإعلان
        leafComputed[acc.id] = marketingExpenses + manualEffect;
      } else if (acc.code === '5100') { // عمومية وإدارية
        leafComputed[acc.id] = generalExpenses + manualEffect;
      } else {
        leafComputed[acc.id] = (acc.balance || 0) + manualEffect;
      }
    });

    // 4. Roll up recursively
    const getAccountBalanceRecursive = (accId: string): number => {
      const children = accounts.filter(a => a.parentId === accId);
      if (children.length === 0) {
        return leafComputed[accId] || 0;
      }
      const childrenSum = children.reduce((sum, child) => sum + getAccountBalanceRecursive(child.id), 0);
      return childrenSum + (leafComputed[accId] || 0);
    };

    return accounts.map(acc => ({
      ...acc,
      balance: getAccountBalanceRecursive(acc.id)
    }));
  }, [accounts, journalEntries, safes, banks, customers, suppliers, invoices, expenses]);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('ar_acc_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('ar_acc_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('ar_acc_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('ar_acc_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('ar_acc_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('ar_acc_purchase_invoices', JSON.stringify(purchaseInvoices));
  }, [purchaseInvoices]);

  useEffect(() => {
    localStorage.setItem('ar_acc_aimessages', JSON.stringify(aiMessages));
  }, [aiMessages]);

  useEffect(() => {
    localStorage.setItem('ar_acc_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('ar_acc_cost_centers', JSON.stringify(costCenters));
  }, [costCenters]);

  useEffect(() => {
    localStorage.setItem('ar_acc_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('ar_acc_warehouses', JSON.stringify(warehouses));
  }, [warehouses]);

  useEffect(() => {
    localStorage.setItem('ar_acc_transfers', JSON.stringify(transfers));
  }, [transfers]);

  useEffect(() => {
    localStorage.setItem('ar_acc_safes', JSON.stringify(safes));
  }, [safes]);

  useEffect(() => {
    localStorage.setItem('ar_acc_banks', JSON.stringify(banks));
  }, [banks]);

  useEffect(() => {
    localStorage.setItem('ar_acc_journals', JSON.stringify(journalEntries));
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem('ar_acc_cheques', JSON.stringify(cheques));
  }, [cheques]);

  useEffect(() => {
    localStorage.setItem('ar_acc_backups', JSON.stringify(backups));
  }, [backups]);

  useEffect(() => {
    localStorage.setItem('ar_acc_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('ar_acc_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('ar_acc_vouchers', JSON.stringify(vouchers));
  }, [vouchers]);

  // Recalculate customer balances dynamically based on invoices, vouchers and discounts from expenses
  useEffect(() => {
    const updatedCustomers = customers.map(cust => {
      const invoicesSum = invoices
        .filter(inv => inv.customerId === cust.id && inv.status !== 'draft')
        .reduce((sum, inv) => sum + inv.total, 0);

      const receiptsSum = vouchers
        .filter(v => v.contactType === 'customer' && v.contactId === cust.id && v.type === 'receipt')
        .reduce((sum, v) => sum + v.amount, 0);

      const paymentsSum = vouchers
        .filter(v => v.contactType === 'customer' && v.contactId === cust.id && v.type === 'payment')
        .reduce((sum, v) => sum + v.amount, 0);

      const allowedDiscountSum = expenses
        .filter(exp => exp.customerId === cust.id && exp.category === 'AllowedDiscount')
        .reduce((sum, exp) => sum + exp.total, 0);

      // Customer-borne Freight from purchase invoices
      const freightSum = purchaseInvoices
        .filter(inv => inv.freightCustomerId === cust.id && inv.loadingType === 'delivered' && inv.status !== 'draft')
        .reduce((sum, inv) => {
          const totalQty = inv.items.reduce((s, item) => s + (item.quantity || 0), 0);
          return sum + (inv.freightTotal || ((inv.freight || 0) * totalQty));
        }, 0);

      // Customer Investment profits/losses as expenses
      const investmentLossesSum = expenses
        .filter(exp => exp.customerId === cust.id && exp.category === 'InvestmentLosses')
        .reduce((sum, exp) => sum + exp.total, 0);

      const investmentProfitsSum = expenses
        .filter(exp => exp.customerId === cust.id && exp.category === 'InvestmentProfits')
        .reduce((sum, exp) => sum + exp.total, 0);

      // Transfers from Investment to Current reduce the customer debit balance (act like a receipt)
      const transfersToCurrent = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'transfer_to_current')
        .reduce((sum, t) => sum + t.amount, 0);

      // Transfers from Current to Investment increase the customer debit balance (act like a payment/withdrawal)
      const transfersFromCurrent = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'transfer_from_current')
        .reduce((sum, t) => sum + t.amount, 0);

      // Investment balance calculation for customer
      const depositsSum = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
      const profitsSum = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'profit')
        .reduce((sum, t) => sum + t.amount, 0);
      const lossesSum = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'loss')
        .reduce((sum, t) => sum + t.amount, 0);
      const withdrawalsSum = investmentTransactions
        .filter(t => t.contactId === cust.id && t.contactType === 'customer' && t.type === 'withdraw')
        .reduce((sum, t) => sum + t.amount, 0);

      const investmentBalance = (cust.investmentOpeningBalance || 0) + (depositsSum + profitsSum + transfersFromCurrent) - (lossesSum + withdrawalsSum + transfersToCurrent);

      return { 
        ...cust, 
        balance: (cust.openingBalance || 0) + invoicesSum + freightSum + paymentsSum + investmentLossesSum - receiptsSum - allowedDiscountSum - investmentProfitsSum - transfersToCurrent + transfersFromCurrent,
        investmentBalance
      };
    });

    // To prevent infinite loop, check if there's actually a difference before updating
    const hasChanges = JSON.stringify(updatedCustomers) !== JSON.stringify(customers);
    if (hasChanges) {
      setCustomers(updatedCustomers);
    }
  }, [customers, invoices, purchaseInvoices, vouchers, expenses, investmentTransactions]);

  // Recalculate supplier balances dynamically based on expenses, purchase invoices, and vouchers
  useEffect(() => {
    const updatedSuppliers = suppliers.map(supp => {
      const purchasesSum = purchaseInvoices
        .filter(inv => inv.supplierId === supp.id && inv.status !== 'draft')
        .reduce((sum, inv) => sum + inv.total, 0);

      // Deduct paid purchase invoices that do not have separate payment vouchers (immediate payments)
      const immediatePaidSum = purchaseInvoices
        .filter(inv => inv.supplierId === supp.id && inv.status === 'paid' && inv.status !== 'draft')
        .reduce((sum, inv) => sum + inv.total, 0);

      const freightSum = purchaseInvoices
        .filter(inv => inv.loadingType === 'delivered' && inv.contractorId === supp.id && inv.status !== 'draft')
        .reduce((sum, inv) => {
          const totalQty = inv.items.reduce((s, item) => s + (item.quantity || 0), 0);
          return sum + (inv.freightTotal || ((inv.freight || 0) * totalQty));
        }, 0);

      // Sales invoice freight (contractorId === supp.id)
      const salesFreightSum = invoices
        .filter(inv => inv.loadingType === 'delivered' && inv.contractorId === supp.id && inv.status !== 'draft')
        .reduce((sum, inv) => {
          const totalQty = inv.items.reduce((s, item) => s + (item.quantity || 0), 0);
          return sum + (inv.freightTotal || ((inv.freight || 0) * totalQty));
        }, 0);

      const pendingExpensesSum = expenses
        .filter(exp => exp.supplierId === supp.id && exp.status === 'pending' && exp.category !== 'EarnedDiscount')
        .reduce((sum, exp) => sum + exp.total, 0);

      const paymentsSum = vouchers
        .filter(v => v.contactType === 'supplier' && v.contactId === supp.id && v.type === 'payment')
        .reduce((sum, v) => sum + v.amount, 0);

      const receiptsSum = vouchers
        .filter(v => v.contactType === 'supplier' && v.contactId === supp.id && v.type === 'receipt')
        .reduce((sum, v) => sum + v.amount, 0);

      const earnedDiscountSum = expenses
        .filter(exp => exp.supplierId === supp.id && exp.category === 'EarnedDiscount')
        .reduce((sum, exp) => sum + exp.total, 0);

      // Transfers from Investment to Current increase the supplier balance (company owes them more)
      const transfersToCurrent = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'transfer_to_current')
        .reduce((sum, t) => sum + t.amount, 0);

      // Transfers from Current to Investment reduce the supplier balance (pays off our current account liability using investment)
      const transfersFromCurrent = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'transfer_from_current')
        .reduce((sum, t) => sum + t.amount, 0);

      // Investment balance calculation for supplier
      const depositsSum = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'deposit')
        .reduce((sum, t) => sum + t.amount, 0);
      const profitsSum = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'profit')
        .reduce((sum, t) => sum + t.amount, 0);
      const lossesSum = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'loss')
        .reduce((sum, t) => sum + t.amount, 0);
      const withdrawalsSum = investmentTransactions
        .filter(t => t.contactId === supp.id && t.contactType === 'supplier' && t.type === 'withdraw')
        .reduce((sum, t) => sum + t.amount, 0);

      const investmentBalance = (supp.investmentOpeningBalance || 0) + (depositsSum + profitsSum + transfersFromCurrent) - (lossesSum + withdrawalsSum + transfersToCurrent);

      return { 
        ...supp, 
        balance: (supp.openingBalance || 0) + (purchasesSum + freightSum + salesFreightSum + pendingExpensesSum + receiptsSum - immediatePaidSum) - paymentsSum - earnedDiscountSum + transfersToCurrent - transfersFromCurrent,
        investmentBalance
      };
    });

    const hasChanges = JSON.stringify(updatedSuppliers) !== JSON.stringify(suppliers);
    if (hasChanges) {
      setSuppliers(updatedSuppliers);
    }
  }, [suppliers, expenses, purchaseInvoices, invoices, vouchers, investmentTransactions]);

  // 2. State Actions / Ledger updates
  const handleAddInvoice = (newInvoice: Invoice) => {
    setInvoices([newInvoice, ...invoices]);

    // Update product stock on invoice creation (subtract sold items)
    const updatedProducts = products.map(p => {
      const itemsMatching = newInvoice.items.filter(item => item.id === p.id);
      if (itemsMatching.length === 0) return p;
      let currentStock = p.stock;
      itemsMatching.forEach(item => {
        currentStock = currentStock - item.quantity;
      });
      return { ...p, stock: Math.max(0, currentStock) };
    });
    setProducts(updatedProducts);
    localStorage.setItem('ar_acc_products', JSON.stringify(updatedProducts));

    // Auto generate double entry JV
    const subtotal = newInvoice.subtotal || (newInvoice.total - newInvoice.vatTotal);
    const tax = newInvoice.vatTotal || 0;
    
    const items = [
      {
        accountId: "acc-1130", // العملاء (الذمم المدنية)
        debit: newInvoice.total,
        credit: 0
      },
      {
        accountId: "acc-4100", // إيرادات المبيعات والخدمات
        debit: 0,
        credit: subtotal
      }
    ];
    
    if (tax > 0) {
      items.push({
        accountId: "acc-2120", // أمانات ضريبة القيمة المضافة
        debit: 0,
        credit: tax
      });
    }
    
    const autoEntry: JournalEntry = {
      id: `jv-auto-${Date.now()}-inv`,
      entryNo: `JV-AUTO-${newInvoice.number}`,
      date: newInvoice.date,
      description: `قيد فاتورة مبيعات تلقائي رقم ${newInvoice.number}`,
      type: 'auto',
      isApproved: true,
      items: items
    };
    
    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit('قيد تلقائي', `ترحيل قيد فاتورة مبيعات تلقائي: ${autoEntry.entryNo}`);

    // If immediate payment, create voucher, update safe/bank balance, and create payment JV
    if (newInvoice.paymentTerm === 'immediate') {
      const pMethod = newInvoice.paymentMethod || 'safe';
      const pSourceId = newInvoice.paymentSourceId || (pMethod === 'safe' ? safes[0]?.id : banks[0]?.id) || '';

      const autoVoucher: Voucher = {
        id: `vch-auto-${Date.now()}-inv`,
        number: `RCP-AUTO-${newInvoice.number}`,
        type: 'receipt',
        date: newInvoice.date,
        amount: newInvoice.total,
        contactType: 'customer',
        contactId: newInvoice.customerId,
        paymentMethod: pMethod,
        paymentSourceId: pSourceId,
        description: `تحصيل نقدي فوري للفاتورة رقم ${newInvoice.number}`,
        associatedRefId: newInvoice.id
      };
      
      setVouchers(prev => [autoVoucher, ...prev]);
      handleUpdateBalance(pMethod, pSourceId, newInvoice.total);

      const paymentEntry: JournalEntry = {
        id: `jv-pay-auto-${Date.now()}-inv`,
        entryNo: `JV-PAY-${newInvoice.number}`,
        date: newInvoice.date,
        description: `تحصيل فوري لفاتورة مبيعات رقم ${newInvoice.number}`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: pMethod === 'bank' ? 'acc-1120' : 'acc-1110', // البنوك vs الصندوق الرئيسي
            debit: newInvoice.total,
            credit: 0
          },
          {
            accountId: "acc-1130", // العملاء
            debit: 0,
            credit: newInvoice.total
          }
        ]
      };
      setJournalEntries(prev => [paymentEntry, ...prev]);
      logAudit('تحصيل فاتورة', `قيد تحصيل تلقائي للفاتورة ${newInvoice.number} فوري`);
    }
  };

  const handleUpdateInvoice = (updatedInvoice: Invoice) => {
    // 1. Find the old invoice
    const oldInvoice = invoices.find(inv => inv.id === updatedInvoice.id);
    if (!oldInvoice) return;

    // 2. Restore stock for old invoice items
    let tempProducts = products.map(p => {
      const oldItemsMatching = oldInvoice.items.filter(item => item.id === p.id);
      if (oldItemsMatching.length === 0) return p;
      let stock = p.stock;
      oldItemsMatching.forEach(item => {
        stock = stock + item.quantity;
      });
      return { ...p, stock };
    });

    // 3. Deduct stock for new invoice items
    const finalProducts = tempProducts.map(p => {
      const newItemsMatching = updatedInvoice.items.filter(item => item.id === p.id);
      if (newItemsMatching.length === 0) return p;
      let stock = p.stock;
      newItemsMatching.forEach(item => {
        stock = stock - item.quantity;
      });
      return { ...p, stock: Math.max(0, stock) };
    });

    setProducts(finalProducts);
    localStorage.setItem('ar_acc_products', JSON.stringify(finalProducts));

    // 4. Update invoices array
    setInvoices(prev => prev.map(inv => inv.id === updatedInvoice.id ? updatedInvoice : inv));

    // 5. Clean up old automated JVs for this invoice number
    setJournalEntries(prev => prev.filter(entry => 
      entry.entryNo !== `JV-AUTO-${oldInvoice.number}` && 
      entry.entryNo !== `JV-PAY-${oldInvoice.number}`
    ));

    // 6. If immediate payment was used in old, reverse cash/bank balance
    if (oldInvoice.paymentTerm === 'immediate') {
      const oldMethod = oldInvoice.paymentMethod || 'safe';
      const oldSourceId = oldInvoice.paymentSourceId || '';
      if (oldSourceId) {
        handleUpdateBalance(oldMethod, oldSourceId, -oldInvoice.total);
      }
      // Remove old auto-voucher
      setVouchers(prev => prev.filter(v => v.number !== `RCP-AUTO-${oldInvoice.number}`));
    }

    // 7. Add new auto JV for updated invoice
    const subtotal = updatedInvoice.subtotal || (updatedInvoice.total - updatedInvoice.vatTotal);
    const tax = updatedInvoice.vatTotal || 0;
    
    const items = [
      {
        accountId: "acc-1130", // العملاء (الذمم المدنية)
        debit: updatedInvoice.total,
        credit: 0
      },
      {
        accountId: "acc-4100", // إيرادات المبيعات والخدمات
        debit: 0,
        credit: subtotal
      }
    ];
    
    if (tax > 0) {
      items.push({
        accountId: "acc-2120", // أمانات ضريبة القيمة المضافة
        debit: 0,
        credit: tax
      });
    }
    
    const autoEntry: JournalEntry = {
      id: `jv-auto-${Date.now()}-inv`,
      entryNo: `JV-AUTO-${updatedInvoice.number}`,
      date: updatedInvoice.date,
      description: `قيد فاتورة مبيعات تلقائي معدل رقم ${updatedInvoice.number}`,
      type: 'auto',
      isApproved: true,
      items: items
    };

    setJournalEntries(prev => [autoEntry, ...prev]);

    // 8. If new invoice has immediate payment, create voucher and adjust safe/bank
    if (updatedInvoice.paymentTerm === 'immediate') {
      const pMethod = updatedInvoice.paymentMethod || 'safe';
      const pSourceId = updatedInvoice.paymentSourceId || (pMethod === 'safe' ? safes[0]?.id : banks[0]?.id) || '';

      const autoVoucher: Voucher = {
        id: `vch-auto-${Date.now()}-inv`,
        number: `RCP-AUTO-${updatedInvoice.number}`,
        type: 'receipt',
        date: updatedInvoice.date,
        amount: updatedInvoice.total,
        contactType: 'customer',
        contactId: updatedInvoice.customerId,
        paymentMethod: pMethod,
        paymentSourceId: pSourceId,
        description: `تحصيل نقدي فوري للفاتورة رقم ${updatedInvoice.number} (معدلة)`,
        associatedRefId: updatedInvoice.id
      };
      
      setVouchers(prev => [autoVoucher, ...prev]);
      handleUpdateBalance(pMethod, pSourceId, updatedInvoice.total);

      const paymentEntry: JournalEntry = {
        id: `jv-pay-auto-${Date.now()}-inv`,
        entryNo: `JV-PAY-${updatedInvoice.number}`,
        date: updatedInvoice.date,
        description: `تحصيل فوري لفاتورة مبيعات رقم ${updatedInvoice.number} (معدلة)`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: pMethod === 'bank' ? 'acc-1120' : 'acc-1110',
            debit: updatedInvoice.total,
            credit: 0
          },
          {
            accountId: "acc-1130",
            debit: 0,
            credit: updatedInvoice.total
          }
        ]
      };
      setJournalEntries(prev => [paymentEntry, ...prev]);
    }
    logAudit('تعديل فاتورة', `تعديل الفاتورة وإعادة ترحيل القيود والمخازن رقم ${updatedInvoice.number}`);
  };

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status } : inv));

    // If invoice is paid, create a payment JV
    const invoice = invoices.find(inv => inv.id === id);
    if (invoice && status === 'paid') {
      const paymentEntry: JournalEntry = {
        id: `jv-pay-${Date.now()}-${id}`,
        entryNo: `JV-PAY-${invoice.number}`,
        date: new Date().toISOString().split('T')[0],
        description: `تحصيل فاتورة مبيعات رقم ${invoice.number}`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: "acc-1110", // الصندوق الرئيسي (الخزينة)
            debit: invoice.total,
            credit: 0
          },
          {
            accountId: "acc-1130", // العملاء (الذمم المدنية)
            debit: 0,
            credit: invoice.total
          }
        ]
      };
      setJournalEntries(prev => [paymentEntry, ...prev]);
      logAudit('تحصيل فاتورة', `قيد تحصيل تلقائي للفاتورة ${invoice.number}`);
    } else if (invoice && status !== 'paid') {
      // If changed back, remove the payment JV
      setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-PAY-${invoice.number}`));
    }
  };

  const handleDeleteInvoice = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه الفاتورة كلياً؟ لا يمكن التراجع عن هذا الإجراء.")) {
      const inv = invoices.find(i => i.id === id);
      setInvoices(invoices.filter(i => i.id !== id));
      if (inv) {
        setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-AUTO-${inv.number}` && e.entryNo !== `JV-PAY-${inv.number}`));
      }
    }
  };

  const getCashAccountCode = (sourceType: 'safe' | 'bank', sourceId: string) => {
    const acc = accounts.find(a => a.linkType === sourceType && a.linkedId === sourceId);
    return acc ? acc.id : (sourceType === 'safe' ? 'acc-1110' : 'acc-1120');
  };

  const handleAddExpense = (newExpense: Expense) => {
    setExpenses([newExpense, ...expenses]);

    // Update the chosen safe or bank's balance if paid!
    if (newExpense.status === 'paid' && newExpense.paymentSourceType && newExpense.paymentSourceId) {
      handleUpdateBalance(newExpense.paymentSourceType, newExpense.paymentSourceId, -newExpense.total);
    }

    // Auto generate expense JV
    let debitAccount = "acc-5100"; // مصروفات عمومية وإدارية
    if (newExpense.category === 'Rent') debitAccount = "acc-5120"; // إيجار مقر المكاتب
    else if (newExpense.category === 'Salaries') debitAccount = "acc-5110"; // رواتب ومكافآت الموظفين
    else if (newExpense.category === 'Marketing') debitAccount = "acc-5130"; // مصروفات تسويق ودعاية

    // Resolve credit account code dynamically
    let creditAccount = 'acc-2110'; // Default is الموردين (Accounts Payable)
    if (newExpense.status === 'paid') {
      if (newExpense.paymentSourceType && newExpense.paymentSourceId) {
        creditAccount = getCashAccountCode(newExpense.paymentSourceType, newExpense.paymentSourceId);
      } else {
        creditAccount = 'acc-1110'; // Default Main Safe
      }
    }

    const items = [
      {
        accountId: debitAccount,
        debit: newExpense.amount,
        credit: 0
      }
    ];

    if (newExpense.vatAmount > 0) {
      items.push({
        accountId: "acc-2120", // ضريبة القيمة المضافة (مدخلات قابلة للاسترداد)
        debit: newExpense.vatAmount,
        credit: 0
      });
    }

    items.push({
      accountId: creditAccount,
      debit: 0,
      credit: newExpense.total
    });

    const autoEntry: JournalEntry = {
      id: `jv-auto-${Date.now()}-exp`,
      entryNo: `JV-AUTO-${newExpense.number}`,
      date: newExpense.date || new Date().toISOString().split('T')[0],
      description: `قيد مصروفات تلقائي: ${newExpense.description}`,
      type: 'auto',
      isApproved: true,
      items: items
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit('قيد تلقائي', `ترحيل قيد مصروفات تلقائي: ${autoEntry.entryNo}`);
  };

  const handleDeleteExpense = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المصروف؟")) {
      const exp = expenses.find(e => e.id === id);
      setExpenses(expenses.filter(e => e.id !== id));
      if (exp) {
        setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-AUTO-${exp.number}` && e.entryNo !== `JV-PAY-${exp.number}`));
        
        // Reverse cash balance update if paid from a safe/bank!
        if (exp.status === 'paid' && exp.paymentSourceType && exp.paymentSourceId) {
          handleUpdateBalance(exp.paymentSourceType, exp.paymentSourceId, exp.total);
        }
      }
    }
  };

  const handleUpdateExpenseStatus = (id: string, status: 'paid' | 'pending') => {
    setExpenses(expenses.map(exp => exp.id === id ? { ...exp, status } : exp));

    const exp = expenses.find(e => e.id === id);
    if (exp && status === 'paid') {
      // For payments on pending expenses, default to the HQ safe or custom
      const defaultSafeId = safes[0]?.id || 'safe-1';
      const cashAccountCode = getCashAccountCode('safe', defaultSafeId);

      // Deduct from HQ safe
      handleUpdateBalance('safe', defaultSafeId, -exp.total);

      const paymentEntry: JournalEntry = {
        id: `jv-exp-pay-${Date.now()}-${id}`,
        entryNo: `JV-PAY-${exp.number}`,
        date: new Date().toISOString().split('T')[0],
        description: `سداد مصروف مستحق رقم ${exp.number}`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: "acc-2110", // الموردين (الذمم الدائنة)
            debit: exp.total,
            credit: 0
          },
          {
            accountId: cashAccountCode,
            debit: 0,
            credit: exp.total
          }
        ]
      };
      setJournalEntries(prev => [paymentEntry, ...prev]);
      logAudit('سداد مصروف', `قيد سداد تلقائي للمصروف ${exp.number}`);
    } else if (exp && status !== 'paid') {
      setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-PAY-${exp.number}`));
      const defaultSafeId = safes[0]?.id || 'safe-1';
      handleUpdateBalance('safe', defaultSafeId, exp.total);
    }
  };

  const handleAddPurchaseInvoice = (newInvoice: PurchaseInvoice) => {
    setPurchaseInvoices([newInvoice, ...purchaseInvoices]);

    // Update product stock and calculate average cost
    const updatedProducts = products.map(p => {
      const itemsMatching = newInvoice.items.filter(item => item.id === p.id);
      if (itemsMatching.length === 0) return p;

      let currentStock = p.stock;
      let currentAvgCost = p.averageCost || p.purchasePrice || 0;

      itemsMatching.forEach(item => {
        const oldStock = Math.max(0, currentStock);
        const newQty = item.quantity;
        const newPrice = item.price;
        const finalStock = currentStock + newQty;

        const oldTotalVal = oldStock * currentAvgCost;
        const newTotalVal = newQty * newPrice;
        const finalAvgCost = finalStock > 0 ? (oldTotalVal + newTotalVal) / finalStock : newPrice;

        currentStock = finalStock;
        currentAvgCost = finalAvgCost;
      });

      return {
        ...p,
        stock: currentStock,
        averageCost: currentAvgCost,
        purchasePrice: itemsMatching[itemsMatching.length - 1].price
      };
    });
    setProducts(updatedProducts);
    localStorage.setItem('ar_acc_products', JSON.stringify(updatedProducts));

    // Deduct from chosen safe or bank's balance if paid!
    if (newInvoice.status === 'paid' && newInvoice.paymentMethod && newInvoice.paymentSourceId) {
      handleUpdateBalance(newInvoice.paymentMethod, newInvoice.paymentSourceId, -newInvoice.total);
    }

    // Auto generate purchase JV
    const debitAccount = "acc-1150"; // مخزون بضاعة المستودع
    const creditAccount = newInvoice.status === 'paid' && newInvoice.paymentMethod && newInvoice.paymentSourceId
      ? getCashAccountCode(newInvoice.paymentMethod, newInvoice.paymentSourceId)
      : "acc-2110"; // الموردين (الذمم الدائنة)

    const jvItems = [
      {
        accountId: debitAccount,
        debit: newInvoice.subtotal,
        credit: 0
      }
    ];

    if (newInvoice.vatTotal > 0) {
      jvItems.push({
        accountId: "acc-2120", // ضريبة القيمة المضافة
        debit: newInvoice.vatTotal,
        credit: 0
      });
    }

    jvItems.push({
      accountId: creditAccount,
      debit: 0,
      credit: newInvoice.total
    });

    // Add freight JV if loading type is delivered (وصال)
    if (newInvoice.loadingType === 'delivered' && newInvoice.freight && newInvoice.freight > 0) {
      jvItems.push({
        accountId: "acc-1150", // زيادة تكلفة البضاعة بالنولون
        debit: newInvoice.freight,
        credit: 0
      });
      jvItems.push({
        accountId: "acc-2110", // الموردين (المقاول)
        debit: 0,
        credit: newInvoice.freight
      });
    }

    const autoEntry: JournalEntry = {
      id: `jv-auto-${Date.now()}-pur`,
      entryNo: `JV-AUTO-${newInvoice.number}`,
      date: newInvoice.date,
      description: `قيد مشتريات بضاعة تلقائي للفاتورة رقم ${newInvoice.number}` + (newInvoice.loadingType === 'delivered' && newInvoice.freight ? ` (شامل نولون المقاول: ${newInvoice.freight})` : ''),
      type: 'auto',
      isApproved: true,
      items: jvItems
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit('قيد تلقائي', `ترحيل قيد فاتورة مشتريات تلقائي: ${autoEntry.entryNo}`);
  };

  const handleUpdatePurchaseInvoice = (updatedInvoice: PurchaseInvoice) => {
    const oldInvoice = purchaseInvoices.find(inv => inv.id === updatedInvoice.id);
    if (!oldInvoice) return;

    // 1. Subtract old invoice items from stock
    let tempProducts = products.map(p => {
      const oldItemsMatching = oldInvoice.items.filter(item => item.id === p.id);
      if (oldItemsMatching.length === 0) return p;
      let stock = p.stock;
      oldItemsMatching.forEach(item => {
        stock = stock - item.quantity;
      });
      return { ...p, stock: Math.max(0, stock) };
    });

    // 2. Add new invoice items to stock and calculate average cost
    const finalProducts = tempProducts.map(p => {
      const newItemsMatching = updatedInvoice.items.filter(item => item.id === p.id);
      if (newItemsMatching.length === 0) return p;

      let currentStock = p.stock;
      let currentAvgCost = p.averageCost || p.purchasePrice || 0;

      newItemsMatching.forEach(item => {
        const oldStock = Math.max(0, currentStock);
        const newQty = item.quantity;
        const newPrice = item.price;
        const finalStock = currentStock + newQty;

        const oldTotalVal = oldStock * currentAvgCost;
        const newTotalVal = newQty * newPrice;
        const finalAvgCost = finalStock > 0 ? (oldTotalVal + newTotalVal) / finalStock : newPrice;

        currentStock = finalStock;
        currentAvgCost = finalAvgCost;
      });

      return {
        ...p,
        stock: currentStock,
        averageCost: currentAvgCost,
        purchasePrice: newItemsMatching[newItemsMatching.length - 1].price
      };
    });

    setProducts(finalProducts);
    localStorage.setItem('ar_acc_products', JSON.stringify(finalProducts));

    // 3. Update purchaseInvoices list
    setPurchaseInvoices(prev => prev.map(inv => inv.id === updatedInvoice.id ? updatedInvoice : inv));

    // 4. Clean up old auto journal entries for this invoice
    setJournalEntries(prev => prev.filter(entry => 
      entry.entryNo !== `JV-AUTO-${oldInvoice.number}` && 
      entry.entryNo !== `JV-PAY-${oldInvoice.number}`
    ));

    // 5. If immediate payment was used in old, restore bank/safe balance
    if (oldInvoice.status === 'paid' && oldInvoice.paymentMethod && oldInvoice.paymentSourceId) {
      handleUpdateBalance(oldInvoice.paymentMethod, oldInvoice.paymentSourceId, oldInvoice.total);
    }

    // 6. If new invoice is paid, deduct from balance
    if (updatedInvoice.status === 'paid' && updatedInvoice.paymentMethod && updatedInvoice.paymentSourceId) {
      handleUpdateBalance(updatedInvoice.paymentMethod, updatedInvoice.paymentSourceId, -updatedInvoice.total);
    }

    // 7. Auto generate purchase JV
    const debitAccount = "acc-1150"; // مخزون بضاعة المستودع
    const creditAccount = updatedInvoice.status === 'paid' && updatedInvoice.paymentMethod && updatedInvoice.paymentSourceId
      ? getCashAccountCode(updatedInvoice.paymentMethod, updatedInvoice.paymentSourceId)
      : "acc-2110"; // الموردين (الذمم الدائنة)

    const subtotal = updatedInvoice.subtotal;
    const tax = updatedInvoice.vatTotal;

    const jvItems = [
      {
        accountId: debitAccount, // مخزون
        debit: subtotal,
        credit: 0
      }
    ];

    if (tax > 0) {
      jvItems.push({
        accountId: "acc-1140", // ضريبة مدخلات مستحقة الاسترداد
        debit: tax,
        credit: 0
      });
    }

    jvItems.push({
      accountId: creditAccount, // صندوق/بنك أو موردين
      debit: 0,
      credit: updatedInvoice.total
    });

    // Add freight JV if loading type is delivered (وصال)
    if (updatedInvoice.loadingType === 'delivered' && updatedInvoice.freight && updatedInvoice.freight > 0) {
      jvItems.push({
        accountId: "acc-1150", // زيادة تكلفة البضاعة بالنولون
        debit: updatedInvoice.freight,
        credit: 0
      });
      jvItems.push({
        accountId: "acc-2110", // الموردين (المقاول)
        debit: 0,
        credit: updatedInvoice.freight
      });
    }

    const autoEntry: JournalEntry = {
      id: `jv-pur-${Date.now()}-inv`,
      entryNo: `JV-AUTO-${updatedInvoice.number}`,
      date: updatedInvoice.date,
      description: `قيد فاتورة مشتريات تلقائي معدل رقم ${updatedInvoice.number}` + (updatedInvoice.loadingType === 'delivered' && updatedInvoice.freight ? ` (شامل نولون المقاول: ${updatedInvoice.freight})` : ''),
      type: 'auto',
      isApproved: true,
      items: jvItems
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit('قيد تلقائي', `تحديث قيد فاتورة مشتريات تلقائي: ${autoEntry.entryNo}`);
  };

  const handleUpdatePurchaseInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setPurchaseInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status } : inv));

    const invoice = purchaseInvoices.find(inv => inv.id === id);
    if (invoice && status === 'paid') {
      const defaultSafeId = safes[0]?.id || 'safe-1';
      const cashAccountCode = getCashAccountCode('safe', defaultSafeId);

      // Deduct from main safe
      handleUpdateBalance('safe', defaultSafeId, -invoice.total);

      const paymentEntry: JournalEntry = {
        id: `jv-pay-auto-${Date.now()}-pur-${id}`,
        entryNo: `JV-PAY-${invoice.number}`,
        date: new Date().toISOString().split('T')[0],
        description: `سداد قيمة فاتورة مشتريات آجل رقم ${invoice.number}`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: "acc-2110", // الموردين (الذمم الدائنة)
            debit: invoice.total,
            credit: 0
          },
          {
            accountId: cashAccountCode,
            debit: 0,
            credit: invoice.total
          }
        ]
      };
      setJournalEntries(prev => [paymentEntry, ...prev]);
      logAudit('سداد فاتورة', `قيد سداد تلقائي لفاتورة مشتريات رقم ${invoice.number}`);
    } else if (invoice && status !== 'paid') {
      setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-PAY-${invoice.number}`));
      const defaultSafeId = safes[0]?.id || 'safe-1';
      handleUpdateBalance('safe', defaultSafeId, invoice.total);
    }
  };

  const handleDeletePurchaseInvoice = (id: string) => {
    if (confirm("هل أنت متأكد من حذف فاتورة المشتريات هذه؟ سيتم إزالة الفاتورة والقيود التلقائية التابعة لها وإرجاع رصيد البضائع.")) {
      const invoice = purchaseInvoices.find(inv => inv.id === id);
      setPurchaseInvoices(prev => prev.filter(inv => inv.id !== id));
      if (invoice) {
        setJournalEntries(prev => prev.filter(e => e.entryNo !== `JV-AUTO-${invoice.number}` && e.entryNo !== `JV-PAY-${invoice.number}`));
        
        // Reverse cash balance update if paid!
        if (invoice.status === 'paid' && invoice.paymentMethod && invoice.paymentSourceId) {
          handleUpdateBalance(invoice.paymentMethod, invoice.paymentSourceId, invoice.total);
        }

        // Reverse stock updates
        const updatedProducts = products.map(p => {
          const itemsMatching = invoice.items.filter(item => item.id === p.id);
          if (itemsMatching.length === 0) return p;

          let currentStock = p.stock;
          itemsMatching.forEach(item => {
            currentStock = currentStock - item.quantity;
          });

          return { ...p, stock: currentStock };
        });
        setProducts(updatedProducts);
        localStorage.setItem('ar_acc_products', JSON.stringify(updatedProducts));

        logAudit('حذف فاتورة', `إلغاء وحذف فاتورة مشتريات رقم ${invoice.number}`);
      }
    }
  };

  const handleAddVoucher = (voucher: Voucher) => {
    setVouchers(prev => [voucher, ...prev]);

    // Update bank or safe balance
    const amountChange = voucher.type === 'receipt' ? voucher.amount : -voucher.amount;
    handleUpdateBalance(voucher.paymentMethod, voucher.paymentSourceId, amountChange);

    // Dynamic auto-deduction/allocation to newest unpaid/partially paid invoices
    const allocations: { invoiceId: string; amount: number }[] = [];
    if (voucher.contactType === 'customer' && voucher.type === 'receipt') {
      let remainingAmount = voucher.amount;
      
      setInvoices(prev => {
        const list = prev.map(inv => ({ ...inv }));
        const eligible = list
          .filter(inv => inv.customerId === voucher.contactId && inv.status !== 'paid')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id));

        for (const targetInv of eligible) {
          if (remainingAmount <= 0) break;
          const currentPaid = targetInv.paidAmount || 0;
          const remainingToPay = targetInv.total - currentPaid;
          if (remainingToPay > 0) {
            const toPay = Math.min(remainingToPay, remainingAmount);
            targetInv.paidAmount = currentPaid + toPay;
            if (targetInv.paidAmount >= targetInv.total) {
              targetInv.status = 'paid';
            } else {
              targetInv.status = 'unpaid';
            }
            allocations.push({ invoiceId: targetInv.id, amount: toPay });
            remainingAmount -= toPay;
          }
        }
        
        return list.map(original => {
          const updated = eligible.find(e => e.id === original.id);
          return updated ? updated : original;
        });
      });
      
      voucher.allocations = allocations;
    } else if (voucher.contactType === 'supplier' && voucher.type === 'payment') {
      let remainingAmount = voucher.amount;
      
      setPurchaseInvoices(prev => {
        const list = prev.map(inv => ({ ...inv }));
        const eligible = list
          .filter(inv => inv.supplierId === voucher.contactId && inv.status !== 'paid')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id));

        for (const targetInv of eligible) {
          if (remainingAmount <= 0) break;
          const currentPaid = targetInv.paidAmount || 0;
          const remainingToPay = targetInv.total - currentPaid;
          if (remainingToPay > 0) {
            const toPay = Math.min(remainingToPay, remainingAmount);
            targetInv.paidAmount = currentPaid + toPay;
            if (targetInv.paidAmount >= targetInv.total) {
              targetInv.status = 'paid';
            } else {
              targetInv.status = 'unpaid';
            }
            allocations.push({ invoiceId: targetInv.id, amount: toPay });
            remainingAmount -= toPay;
          }
        }
        
        return list.map(original => {
          const updated = eligible.find(e => e.id === original.id);
          return updated ? updated : original;
        });
      });
      
      voucher.allocations = allocations;
    }

    // Update linked invoice or expense if applicable
    if (voucher.associatedRefId) {
      if (voucher.type === 'receipt') {
        setInvoices(prev => prev.map(inv => inv.id === voucher.associatedRefId ? { ...inv, status: 'paid' as const, paidAmount: inv.total } : inv));
      } else {
        setExpenses(prev => prev.map(exp => exp.id === voucher.associatedRefId ? { ...exp, status: 'paid' as const } : exp));
      }
    }

    // Generate Double Entry JV
    const cashAccountCode = getCashAccountCode(voucher.paymentMethod, voucher.paymentSourceId);
    
    // Receipt voucher: Debit cash account, Credit customer account receivable (acc-1130) or supplier account payable (acc-2110)
    // Payment voucher: Debit supplier account payable (acc-2110) or customer account receivable (acc-1130), Credit cash account
    const isReceipt = voucher.type === 'receipt';
    let firstAcc = '';
    let secondAcc = '';
    
    if (isReceipt) {
      firstAcc = cashAccountCode;
      secondAcc = voucher.contactType === 'supplier' ? 'acc-2110' : 'acc-1130';
    } else {
      firstAcc = voucher.contactType === 'customer' ? 'acc-1130' : 'acc-2110';
      secondAcc = cashAccountCode;
    }

    const autoEntry: JournalEntry = {
      id: `jv-voucher-${Date.now()}`,
      entryNo: voucher.number.replace('VCH', 'JV-V'),
      date: voucher.date,
      description: `${voucher.type === 'receipt' ? 'ترحيل سند قبض' : 'ترحيل سند دفع'} رقم ${voucher.number}: ${voucher.description}`,
      type: 'auto',
      isApproved: true,
      items: [
        {
          accountId: firstAcc,
          debit: voucher.amount,
          credit: 0
        },
        {
          accountId: secondAcc,
          debit: 0,
          credit: voucher.amount
        }
      ]
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit(voucher.type === 'receipt' ? 'سند قبض تلقائي' : 'سند دفع تلقائي', `تم ترحيل قيد يومية تلقائي للسند ${voucher.number}`);
  };

  const handleDeleteVoucher = (voucherId: string) => {
    const voucher = vouchers.find(v => v.id === voucherId);
    if (!voucher) return;

    if (confirm("هل أنت متأكد من حذف هذا السند؟ سيؤدي ذلك لإلغاء تأثيره المالي بالكامل.")) {
      setVouchers(prev => prev.filter(v => v.id !== voucherId));

      // Reverse cash balance update
      const reverseAmount = voucher.type === 'receipt' ? -voucher.amount : voucher.amount;
      handleUpdateBalance(voucher.paymentMethod, voucher.paymentSourceId, reverseAmount);

      // Reverse auto-allocations
      if (voucher.allocations && voucher.allocations.length > 0) {
        if (voucher.contactType === 'customer' && voucher.type === 'receipt') {
          setInvoices(prev => prev.map(inv => {
            const allocation = voucher.allocations?.find(a => a.invoiceId === inv.id);
            if (allocation) {
              const newPaidAmount = Math.max(0, (inv.paidAmount || 0) - allocation.amount);
              return {
                ...inv,
                paidAmount: newPaidAmount,
                status: newPaidAmount < inv.total ? 'unpaid' as const : inv.status
              };
            }
            return inv;
          }));
        } else if (voucher.contactType === 'supplier' && voucher.type === 'payment') {
          setPurchaseInvoices(prev => prev.map(inv => {
            const allocation = voucher.allocations?.find(a => a.invoiceId === inv.id);
            if (allocation) {
              const newPaidAmount = Math.max(0, (inv.paidAmount || 0) - allocation.amount);
              return {
                ...inv,
                paidAmount: newPaidAmount,
                status: newPaidAmount < inv.total ? 'unpaid' as const : inv.status
              };
            }
            return inv;
          }));
        }
      }

      // Reset invoice/expense status to unpaid/pending if it was linked
      if (voucher.associatedRefId) {
        if (voucher.type === 'receipt') {
          setInvoices(prev => prev.map(inv => inv.id === voucher.associatedRefId ? { ...inv, status: 'unpaid' as const, paidAmount: 0 } : inv));
        } else {
          setExpenses(prev => prev.map(exp => exp.id === voucher.associatedRefId ? { ...exp, status: 'pending' as const } : exp));
        }
      }

      // Remove the corresponding auto-journal entry
      const autoJvNo = voucher.number.replace('VCH', 'JV-V');
      setJournalEntries(prev => prev.filter(e => e.entryNo !== autoJvNo));

      logAudit('حذف سند', `تم إلغاء وحذف السند المالي رقم ${voucher.number}`);
    }
  };

  const handleEditVoucher = (oldVoucherId: string, updatedVoucher: Voucher) => {
    const oldVoucher = vouchers.find(v => v.id === oldVoucherId);
    if (!oldVoucher) return;

    // Reverse old cash balance
    const reverseAmount = oldVoucher.type === 'receipt' ? -oldVoucher.amount : oldVoucher.amount;
    handleUpdateBalance(oldVoucher.paymentMethod, oldVoucher.paymentSourceId, reverseAmount);

    // Reverse old allocations
    if (oldVoucher.allocations && oldVoucher.allocations.length > 0) {
      if (oldVoucher.contactType === 'customer' && oldVoucher.type === 'receipt') {
        setInvoices(prev => prev.map(inv => {
          const allocation = oldVoucher.allocations?.find(a => a.invoiceId === inv.id);
          if (allocation) {
            const newPaidAmount = Math.max(0, (inv.paidAmount || 0) - allocation.amount);
            return {
              ...inv,
              paidAmount: newPaidAmount,
              status: newPaidAmount < inv.total ? 'unpaid' as const : inv.status
            };
          }
          return inv;
        }));
      } else if (oldVoucher.contactType === 'supplier' && oldVoucher.type === 'payment') {
        setPurchaseInvoices(prev => prev.map(inv => {
          const allocation = oldVoucher.allocations?.find(a => a.invoiceId === inv.id);
          if (allocation) {
            const newPaidAmount = Math.max(0, (inv.paidAmount || 0) - allocation.amount);
            return {
              ...inv,
              paidAmount: newPaidAmount,
              status: newPaidAmount < inv.total ? 'unpaid' as const : inv.status
            };
          }
          return inv;
        }));
      }
    }

    // Reset linked invoice/expense
    if (oldVoucher.associatedRefId) {
      if (oldVoucher.type === 'receipt') {
        setInvoices(prev => prev.map(inv => inv.id === oldVoucher.associatedRefId ? { ...inv, status: 'unpaid' as const, paidAmount: 0 } : inv));
      } else {
        setExpenses(prev => prev.map(exp => exp.id === oldVoucher.associatedRefId ? { ...exp, status: 'pending' as const } : exp));
      }
    }

    // Remove old journal entry
    const oldJvNo = oldVoucher.number.replace('VCH', 'JV-V');
    setJournalEntries(prev => prev.filter(e => e.entryNo !== oldJvNo));

    // 2. Now process updatedVoucher
    const amountChange = updatedVoucher.type === 'receipt' ? updatedVoucher.amount : -updatedVoucher.amount;
    handleUpdateBalance(updatedVoucher.paymentMethod, updatedVoucher.paymentSourceId, amountChange);

    const allocations: { invoiceId: string; amount: number }[] = [];
    if (updatedVoucher.contactType === 'customer' && updatedVoucher.type === 'receipt') {
      let remainingAmount = updatedVoucher.amount;
      
      setInvoices(prev => {
        const list = prev.map(inv => ({ ...inv }));
        const eligible = list
          .filter(inv => inv.customerId === updatedVoucher.contactId && inv.status !== 'paid')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id));

        for (const targetInv of eligible) {
          if (remainingAmount <= 0) break;
          const currentPaid = targetInv.paidAmount || 0;
          const remainingToPay = targetInv.total - currentPaid;
          if (remainingToPay > 0) {
            const toPay = Math.min(remainingToPay, remainingAmount);
            targetInv.paidAmount = currentPaid + toPay;
            if (targetInv.paidAmount >= targetInv.total) {
              targetInv.status = 'paid';
            } else {
              targetInv.status = 'unpaid';
            }
            allocations.push({ invoiceId: targetInv.id, amount: toPay });
            remainingAmount -= toPay;
          }
        }
        
        return list.map(original => {
          const updated = eligible.find(e => e.id === original.id);
          return updated ? updated : original;
        });
      });
      
      updatedVoucher.allocations = allocations;
    } else if (updatedVoucher.contactType === 'supplier' && updatedVoucher.type === 'payment') {
      let remainingAmount = updatedVoucher.amount;
      
      setPurchaseInvoices(prev => {
        const list = prev.map(inv => ({ ...inv }));
        const eligible = list
          .filter(inv => inv.supplierId === updatedVoucher.contactId && inv.status !== 'paid')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id));

        for (const targetInv of eligible) {
          if (remainingAmount <= 0) break;
          const currentPaid = targetInv.paidAmount || 0;
          const remainingToPay = targetInv.total - currentPaid;
          if (remainingToPay > 0) {
            const toPay = Math.min(remainingToPay, remainingAmount);
            targetInv.paidAmount = currentPaid + toPay;
            if (targetInv.paidAmount >= targetInv.total) {
              targetInv.status = 'paid';
            } else {
              targetInv.status = 'unpaid';
            }
            allocations.push({ invoiceId: targetInv.id, amount: toPay });
            remainingAmount -= toPay;
          }
        }
        
        return list.map(original => {
          const updated = eligible.find(e => e.id === original.id);
          return updated ? updated : original;
        });
      });
      
      updatedVoucher.allocations = allocations;
    }

    if (updatedVoucher.associatedRefId) {
      if (updatedVoucher.type === 'receipt') {
        setInvoices(prev => prev.map(inv => inv.id === updatedVoucher.associatedRefId ? { ...inv, status: 'paid' as const, paidAmount: inv.total } : inv));
      } else {
        setExpenses(prev => prev.map(exp => exp.id === updatedVoucher.associatedRefId ? { ...exp, status: 'paid' as const } : exp));
      }
    }

    const cashAccountCode = getCashAccountCode(updatedVoucher.paymentMethod, updatedVoucher.paymentSourceId);
    const isReceipt = updatedVoucher.type === 'receipt';
    let firstAcc = '';
    let secondAcc = '';
    
    if (isReceipt) {
      firstAcc = cashAccountCode;
      secondAcc = updatedVoucher.contactType === 'supplier' ? 'acc-2110' : 'acc-1130';
    } else {
      firstAcc = updatedVoucher.contactType === 'customer' ? 'acc-1130' : 'acc-2110';
      secondAcc = cashAccountCode;
    }

    const autoEntry: JournalEntry = {
      id: `jv-voucher-${Date.now()}`,
      entryNo: updatedVoucher.number.replace('VCH', 'JV-V'),
      date: updatedVoucher.date,
      description: `${updatedVoucher.type === 'receipt' ? 'ترحيل سند قبض (معدّل)' : 'ترحيل سند دفع (معدّل)'} رقم ${updatedVoucher.number}: ${updatedVoucher.description}`,
      type: 'auto',
      isApproved: true,
      items: [
        {
          accountId: firstAcc,
          debit: updatedVoucher.amount,
          credit: 0
        },
        {
          accountId: secondAcc,
          debit: 0,
          credit: updatedVoucher.amount
        }
      ]
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    setVouchers(prev => prev.map(v => v.id === oldVoucherId ? updatedVoucher : v));

    logAudit('تعديل سند', `تم تعديل وإعادة ترحيل السند المالي رقم ${updatedVoucher.number}`);
  };

  const handleProcessTreasuryOp = (
    opType: 'transfer' | 'deposit' | 'withdraw',
    opSourceType: 'safe' | 'bank',
    opSourceId: string,
    opDestType: 'safe' | 'bank',
    opDestId: string,
    opAmount: number
  ) => {
    if (opAmount <= 0) return;

    if (opType === 'transfer') {
      if (!opSourceId || !opDestId) return;
      handleUpdateBalance(opSourceType, opSourceId, -opAmount);
      handleUpdateBalance(opDestType, opDestId, opAmount);

      const sourceAccCode = getCashAccountCode(opSourceType, opSourceId);
      const destAccCode = getCashAccountCode(opDestType, opDestId);

      const autoEntry: JournalEntry = {
        id: `jv-transfer-${Date.now()}`,
        entryNo: `JV-TRF-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().split('T')[0],
        description: `تحويل داخلي نقدية بقيمة ${opAmount} ر.س`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: destAccCode,
            debit: opAmount,
            credit: 0
          },
          {
            accountId: sourceAccCode,
            debit: 0,
            credit: opAmount
          }
        ]
      };
      setJournalEntries(prev => [autoEntry, ...prev]);
      logAudit('تحويل نقدية تلقائي', `تحويل مالي تلقائي بقيمة ${opAmount} من الحساب ${sourceAccCode} إلى ${destAccCode}`);

    } else if (opType === 'deposit') {
      if (!opDestId) return;
      handleUpdateBalance(opDestType, opDestId, opAmount);

      const destAccCode = getCashAccountCode(opDestType, opDestId);
      const autoEntry: JournalEntry = {
        id: `jv-deposit-${Date.now()}`,
        entryNo: `JV-DEP-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().split('T')[0],
        description: `إيداع نقدية مباشر بقيمة ${opAmount} ر.س`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: destAccCode,
            debit: opAmount,
            credit: 0
          },
          {
            accountId: 'acc-3100', // رأس المال المدفوع
            debit: 0,
            credit: opAmount
          }
        ]
      };
      setJournalEntries(prev => [autoEntry, ...prev]);
      logAudit('إيداع نقدية تلقائي', `إيداع نقدية مباشر بقيمة ${opAmount} في الحساب ${destAccCode}`);

    } else if (opType === 'withdraw') {
      if (!opSourceId) return;
      handleUpdateBalance(opSourceType, opSourceId, -opAmount);

      const sourceAccCode = getCashAccountCode(opSourceType, opSourceId);
      const autoEntry: JournalEntry = {
        id: `jv-withdraw-${Date.now()}`,
        entryNo: `JV-WTH-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().split('T')[0],
        description: `سحب نقدي مباشر بقيمة ${opAmount} ر.س`,
        type: 'auto',
        isApproved: true,
        items: [
          {
            accountId: 'acc-5100', // مصروفات عمومية وإدارية
            debit: opAmount,
            credit: 0
          },
          {
            accountId: sourceAccCode,
            debit: 0,
            credit: opAmount
          }
        ]
      };
      setJournalEntries(prev => [autoEntry, ...prev]);
      logAudit('سحب نقدية تلقائي', `سحب نقدية مباشر بقيمة ${opAmount} من الحساب ${sourceAccCode}`);
    }
  };

  const handleAddCustomer = (newCustomer: Customer) => {
    setCustomers([...customers, newCustomer]);
  };

  const handleAddSupplier = (newSupplier: Supplier) => {
    setSuppliers([...suppliers, newSupplier]);
  };

  const handleDeleteCustomer = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا العميل؟")) {
      setCustomers(customers.filter(c => c.id !== id));
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المورد؟")) {
      setSuppliers(suppliers.filter(s => s.id !== id));
    }
  };

  const handleUpdateCustomer = (updatedCust: Customer) => {
    setCustomers(customers.map(c => c.id === updatedCust.id ? updatedCust : c));
    logAudit('تعديل عميل', `تعديل بيانات العميل: ${updatedCust.nameAr}`);
  };

  const handleUpdateSupplier = (updatedSupp: Supplier) => {
    setSuppliers(suppliers.map(s => s.id === updatedSupp.id ? updatedSupp : s));
    logAudit('تعديل مورد', `تعديل بيانات المورد: ${updatedSupp.nameAr}`);
  };

  const handleAddQuickContact = (name: string, phone: string, email: string, type: 'customer' | 'supplier') => {
    const id = `contact-auto-${Date.now()}`;
    if (type === 'customer') {
      const newCustomer: Customer = {
        id,
        nameAr: name,
        nameEn: name,
        phone,
        email,
        balance: 0,
        isInvestor: true,
        investmentStatus: 'active',
        investmentBalance: 0
      };
      setCustomers(prev => [newCustomer, ...prev]);
    } else {
      const newSupplier: Supplier = {
        id,
        nameAr: name,
        nameEn: name,
        phone,
        email,
        companyAr: name,
        companyEn: name,
        balance: 0,
        isInvestor: true,
        investmentStatus: 'active',
        investmentBalance: 0
      };
      setSuppliers(prev => [newSupplier, ...prev]);
    }
    return id;
  };

  const handleUpdateContactInvestorStatus = (
    contactId: string,
    contactType: 'customer' | 'supplier',
    isInvestor: boolean,
    status?: 'active' | 'suspended' | 'inactive',
    investmentOpeningBalance?: number
  ) => {
    if (contactType === 'customer') {
      setCustomers(prev => prev.map(c => c.id === contactId ? {
        ...c,
        isInvestor,
        investmentStatus: status || c.investmentStatus || 'active',
        investmentOpeningBalance: typeof investmentOpeningBalance === 'number' ? investmentOpeningBalance : c.investmentOpeningBalance
      } : c));
    } else {
      setSuppliers(prev => prev.map(s => s.id === contactId ? {
        ...s,
        isInvestor,
        investmentStatus: status || s.investmentStatus || 'active',
        investmentOpeningBalance: typeof investmentOpeningBalance === 'number' ? investmentOpeningBalance : s.investmentOpeningBalance
      } : s));
    }
    logAudit('تعديل حالة مستثمر', `تم تحديث حالة الشراكة للملف المالي رقم ${contactId} وتعيين رصيد أول المدة للاستثمار`);
  };

  const handleAddInvestmentTransaction = (txData: Omit<InvestmentTransaction, 'id'>) => {
    const id = `tx-inv-${Date.now()}`;
    const newTx: InvestmentTransaction = { ...txData, id };
    
    // Add transaction
    setInvestmentTransactions(prev => [newTx, ...prev]);

    // Update Cash Balance if it affects Safe/Bank
    if (newTx.type === 'deposit' && newTx.paymentMethod && newTx.paymentSourceId) {
      handleUpdateBalance(newTx.paymentMethod, newTx.paymentSourceId, newTx.amount);
    } else if (newTx.type === 'withdraw' && newTx.paymentMethod && newTx.paymentSourceId) {
      handleUpdateBalance(newTx.paymentMethod, newTx.paymentSourceId, -newTx.amount);
    }

    // Auto generate double entry JV!
    let cashAccount = 'acc-1110'; // default cash
    if (newTx.paymentMethod && newTx.paymentSourceId) {
      cashAccount = getCashAccountCode(newTx.paymentMethod, newTx.paymentSourceId);
    }

    const equityAccount = "acc-3100"; // رأس المال المدفوع

    let jvItems: any[] = [];
    let title = '';

    if (newTx.type === 'deposit') {
      title = `إيداع رأس مال الشريك رقم ${newTx.id.substring(0,6)}`;
      jvItems = [
        {
          accountId: cashAccount,
          debit: newTx.amount,
          credit: 0
        },
        {
          accountId: equityAccount,
          debit: 0,
          credit: newTx.amount
        }
      ];
    } else if (newTx.type === 'withdraw') {
      title = `سحب من استثمار الشريك رقم ${newTx.id.substring(0,6)}`;
      jvItems = [
        {
          accountId: equityAccount,
          debit: newTx.amount,
          credit: 0
        },
        {
          accountId: cashAccount,
          debit: 0,
          credit: newTx.amount
        }
      ];
    } else if (newTx.type === 'profit') {
      title = `توزيع أرباح استثمارية للشريك رقم ${newTx.id.substring(0,6)}`;
      jvItems = [
        {
          accountId: "acc-5100", // مصروفات عمومية وإدارية
          debit: newTx.amount,
          credit: 0
        },
        {
          accountId: equityAccount,
          debit: 0,
          credit: newTx.amount
        }
      ];
    } else if (newTx.type === 'loss') {
      title = `تحميل خسائر استثمارية على الشريك رقم ${newTx.id.substring(0,6)}`;
      jvItems = [
        {
          accountId: equityAccount,
          debit: newTx.amount,
          credit: 0
        },
        {
          accountId: "acc-5100",
          debit: 0,
          credit: newTx.amount
        }
      ];
    } else if (newTx.type === 'transfer_to_current') {
      title = `تحويل من حساب الاستثمار للجاري للشريك رقم ${newTx.id.substring(0,6)}`;
      if (newTx.contactType === 'customer') {
        jvItems = [
          {
            accountId: equityAccount,
            debit: newTx.amount,
            credit: 0
          },
          {
            accountId: "acc-1130", // العملاء
            debit: 0,
            credit: newTx.amount
          }
        ];
      } else {
        jvItems = [
          {
            accountId: equityAccount,
            debit: newTx.amount,
            credit: 0
          },
          {
            accountId: "acc-2110", // الموردين
            debit: 0,
            credit: newTx.amount
          }
        ];
      }
    } else if (newTx.type === 'transfer_from_current') {
      title = `تحويل من الحساب الجاري للاستثمار للشريك رقم ${newTx.id.substring(0,6)}`;
      if (newTx.contactType === 'customer') {
        jvItems = [
          {
            accountId: "acc-1130",
            debit: newTx.amount,
            credit: 0
          },
          {
            accountId: equityAccount,
            debit: 0,
            credit: newTx.amount
          }
        ];
      } else {
        jvItems = [
          {
            accountId: "acc-2110",
            debit: newTx.amount,
            credit: 0
          },
          {
            accountId: equityAccount,
            debit: 0,
            credit: newTx.amount
          }
        ];
      }
    }

    const autoEntry: JournalEntry = {
      id: `jv-inv-auto-${Date.now()}`,
      entryNo: `JV-INV-${newTx.id.substring(0, 8).toUpperCase()}`,
      date: newTx.date,
      description: `${title}: ${newTx.description}`,
      type: 'auto',
      isApproved: true,
      items: jvItems
    };

    setJournalEntries(prev => [autoEntry, ...prev]);
    logAudit('قيد تلقائي', `ترحيل قيد استثمارات تلقائي: ${autoEntry.entryNo}`);
  };

  const handleUpdateSettings = (newSettings: SettingsType) => {
    setSettings(newSettings);
  };

  const logAudit = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: 'usr-admin',
      username: 'admin',
      action,
      details,
      timestamp: new Date().toLocaleString('ar-EG')
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleAddAccount = (acc: Account) => {
    setAccounts(prev => [...prev, acc]);
    logAudit('إضافة حساب دليل', `تم إنشاء حساب دليل جديد: ${acc.code} - ${acc.nameAr}`);
  };

  const handleAddCostCenter = (cc: CostCenter) => {
    setCostCenters(prev => [...prev, cc]);
    logAudit('إضافة مركز تكلفة', `تم إنشاء مركز تكلفة جديد: ${cc.code} - ${cc.nameAr}`);
  };

  const handleAddProduct = (prod: Product) => {
    setProducts(prev => [...prev, prod]);
    logAudit('إضافة صنف مخزني', `تم تسجيل صنف مخزني جديد: ${prod.internalCode} - ${prod.nameAr}`);
  };

  const handleAddWarehouse = (wh: Warehouse) => {
    setWarehouses(prev => [...prev, wh]);
    logAudit('إضافة مستودع', `تم تفعيل مستودع جديد: ${wh.nameAr}`);
  };

  const handleAddTransfer = (tr: WarehouseTransfer) => {
    setTransfers(prev => [tr, ...prev]);
    logAudit('تحويل مخزني', `تم تحويل ${tr.items.length} أصناف من مستودع ${tr.fromWarehouseId} إلى ${tr.toWarehouseId}`);
  };

  const handleUpdateStock = (prodId: string, newStock: number) => {
    setProducts(prev => prev.map(p => p.id === prodId ? { ...p, stock: newStock } : p));
  };

  const handleUpdateProduct = (prodId: string, updatedFields: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === prodId ? { ...p, ...updatedFields } : p));
    logAudit('تعديل صنف مخزني', `تم تعديل بيانات الصنف المخزني: ${updatedFields.nameAr || prodId}`);
  };

  const handleDeleteProduct = (prodId: string) => {
    setProducts(prev => prev.filter(p => p.id !== prodId));
    logAudit('حذف صنف مخزني', `تم حذف الصنف المخزني رقم: ${prodId}`);
  };

  const handleAddSafe = (sf: Safe) => {
    setSafes(prev => [...prev, sf]);
    logAudit('إضافة خزينة', `تم تفعيل خزينة نقدية جديدة بالعنوان: ${sf.nameAr}`);
  };

  const handleUpdateSafe = (id: string, updatedFields: Partial<Safe>) => {
    setSafes(prev => prev.map(s => s.id === id ? { ...s, ...updatedFields } : s));
    logAudit('تعديل خزينة', `تم تعديل بيانات الخزينة: ${updatedFields.nameAr || id}`);
  };

  const handleDeleteSafe = (id: string) => {
    setSafes(prev => prev.filter(s => s.id !== id));
    logAudit('حذف خزينة', `تم حذف الخزينة رقم: ${id}`);
  };

  const handleAddBank = (bk: BankAccount) => {
    setBanks(prev => [...prev, bk]);
    logAudit('إضافة حساب بنكي', `تم ربط حساب بنكي جديد: ${bk.bankName}`);
  };

  const handleUpdateBank = (id: string, updatedFields: Partial<BankAccount>) => {
    setBanks(prev => prev.map(b => b.id === id ? { ...b, ...updatedFields } : b));
    logAudit('تعديل حساب بنكي', `تم تعديل الحساب البنكي: ${updatedFields.bankName || id}`);
  };

  const handleDeleteBank = (id: string) => {
    setBanks(prev => prev.filter(b => b.id !== id));
    logAudit('حذف حساب بنكي', `تم حذف الحساب البنكي رقم: ${id}`);
  };

  const handleAddCheque = (chq: Cheque) => {
    setCheques(prev => [chq, ...prev]);
    logAudit('إثبات ورقة شيك', `تم تسجيل شيك بقيمة ${chq.amount} ر.س مستحق بتاريخ ${chq.dueDate}`);
  };

  const handleUpdateChequeStatus = (chqId: string, status: 'collected' | 'returned' | 'pending') => {
    setCheques(prev => prev.map(c => c.id === chqId ? { ...c, status } : c));
    const chq = cheques.find(c => c.id === chqId);
    if (chq) {
      logAudit('تحصيل/رفض شيك', `تم تعديل حالة ورقة الشيك رقم ${chq.chequeNo} إلى: ${status}`);
    }
  };

  const handleUpdateBalance = (targetType: 'safe' | 'bank', targetId: string, amountChange: number) => {
    if (targetType === 'safe') {
      setSafes(prev => prev.map(s => s.id === targetId ? { ...s, balance: s.balance + amountChange } : s));
    } else {
      setBanks(prev => prev.map(b => b.id === targetId ? { ...b, balance: b.balance + amountChange } : b));
    }
    logAudit('تسوية رصيد نقدية', `تعديل رصيد الحساب المالي بمقدار ${amountChange} ر.س`);
  };

  const handleAddEntry = (entry: JournalEntry) => {
    setJournalEntries(prev => [entry, ...prev]);
    logAudit('ترحيل قيد يومية', `تم ترحيل قيد يومية يدوي: ${entry.entryNo} - ${entry.description}`);
  };

  const handleApproveEntry = (entryId: string) => {
    setJournalEntries(prev => prev.map(e => e.id === entryId ? { ...e, isApproved: true } : e));
  };

  const handleAddBackup = (bak: BackupRecord) => {
    setBackups(prev => [bak, ...prev]);
    logAudit('نسخ احتياطي', `تم حفظ أرشيف قاعدة البيانات: ${bak.filename}`);
  };

  const handleDeleteBackup = (bakId: string) => {
    setBackups(prev => prev.filter(b => b.id !== bakId));
    logAudit('حذف أرشيف نسخ', 'تم حذف ملف نسخ احتياطي من التخزين السحابي');
  };

  const handleRestoreBackup = (bak: BackupRecord) => {
    logAudit('استعادة البيانات', `استعادة كاملة لقاعدة البيانات من ملف: ${bak.filename}`);
  };

  const handleAddUser = (u: AppUser) => {
    setUsers(prev => [...prev, u]);
    logAudit('إنشاء مستخدم', `تم إضافة الموظف الجديد: ${u.name} بدور ${u.role}`);
  };

  const handleUpdateUserStatus = (userId: string, status: 'active' | 'suspended') => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
    const u = users.find(usr => usr.id === userId);
    if (u) {
      logAudit('حظر/تفعيل موظف', `تم تعديل حالة حساب الموظف ${u.name} إلى: ${status}`);
    }
  };

  const handleUpdateUserPassword = (userId: string, newPass: string) => {
    logAudit('تغيير كلمة مرور', `تم تحديث كلمة المرور للموظف بنجاح`);
  };

  const handleUpdatePermissions = (userId: string, permissions: AppUser['permissions']) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, permissions } : u));
    logAudit('تعديل مصفوفة صلاحيات', 'تم تعديل صلاحيات الموظف على مستوى الشاشات');
  };

  const handleResetData = () => {
    localStorage.removeItem('ar_acc_settings');
    localStorage.removeItem('ar_acc_customers');
    localStorage.removeItem('ar_acc_suppliers');
    localStorage.removeItem('ar_acc_invoices');
    localStorage.removeItem('ar_acc_expenses');
    localStorage.removeItem('ar_acc_aimessages');
    localStorage.removeItem('ar_acc_accounts');
    localStorage.removeItem('ar_acc_cost_centers');
    localStorage.removeItem('ar_acc_products');
    localStorage.removeItem('ar_acc_warehouses');
    localStorage.removeItem('ar_acc_transfers');
    localStorage.removeItem('ar_acc_safes');
    localStorage.removeItem('ar_acc_banks');
    localStorage.removeItem('ar_acc_journals');
    localStorage.removeItem('ar_acc_cheques');
    localStorage.removeItem('ar_acc_backups');
    localStorage.removeItem('ar_acc_users');
    localStorage.removeItem('ar_acc_audit_logs');
    window.location.reload();
  };

  // 3. AI Assistant Integration Handler
  const handleSendMessage = async (text: string) => {
    const userMessage: AIMessage = {
      id: 'msg_user_' + Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...aiMessages, userMessage];
    setAiMessages(updatedMessages);

    // Context summary computation
    const totalRev = invoices
      .filter(i => i.status !== 'draft')
      .reduce((sum, i) => sum + i.total, 0);
    const totalExp = expenses.reduce((sum, e) => sum + e.total, 0);
    
    const financialContext = {
      settings: settings,
      summary: {
        totalRevenue: totalRev,
        totalExpenses: totalExp,
        netProfit: totalRev - totalExp,
        vatLiability: invoices.filter(i => i.status !== 'draft').reduce((sum, i) => sum + i.vatTotal, 0) - expenses.reduce((sum, e) => sum + e.vatAmount, 0),
        unpaidInvoicesSum: invoices.filter(i => i.status === 'unpaid' || i.status === 'overdue').reduce((sum, i) => sum + i.total, 0)
      },
      customers: customers.map(c => ({ name: c.nameAr, balance: c.balance })),
      suppliers: suppliers.map(s => ({ name: s.nameAr, company: s.companyAr, balance: s.balance })),
      recentInvoices: invoices.slice(0, 5).map(i => ({ number: i.number, date: i.date, total: i.total, status: i.status })),
      recentExpenses: expenses.slice(0, 5).map(e => ({ description: e.description, total: e.total, status: e.status }))
    };

    const customApiKey = localStorage.getItem('ar_acc_custom_gemini_key') || '';

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: updatedMessages,
          financialContext: financialContext,
          customApiKey: customApiKey
        })
      });

      const data = await response.json();
      
      if (response.ok && data.content) {
        const assistantMessage: AIMessage = {
          id: 'msg_ai_' + Date.now().toString(),
          role: 'assistant',
          content: data.content,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        };
        setAiMessages([...updatedMessages, assistantMessage]);
      } else {
        throw new Error(data.error || "خطأ أثناء توليد الرد");
      }
    } catch (error) {
      console.error("AI Communication Error:", error);
      const errorMessage: AIMessage = {
        id: 'msg_err_' + Date.now().toString(),
        role: 'assistant',
        content: "عذراً! يبدو أن هناك مشكلة حالياً في الاتصال بخوادم المساعد الذكي. الرجاء التأكد من تهيئة مفتاح الـ API الخاص بـ Gemini في إعدادات النظام وإعادة المحاولة.",
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages([...updatedMessages, errorMessage]);
    }
  };

  const handleClearChat = () => {
    setAiMessages(initialAIMessages);
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    sessionStorage.setItem('ar_acc_logged_in', 'true');
  };

  const handleLogOut = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('ar_acc_logged_in');
  };

  if (!isLoggedIn) {
    return <Login settings={settings} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50/50 flex text-right font-sans antialiased overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* SIDEBAR NAVIGATION (RTL / RIGHT SIDE) */}
      <aside className={`fixed inset-y-0 right-0 z-40 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-300 border-l border-slate-800 flex flex-col justify-between print:hidden lg:translate-x-0 ${
        isSidebarMobileOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        
        {/* Brand Logo & Profile */}
        <div className="flex flex-col flex-1 min-h-0">
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 text-white p-2 rounded-xl font-black text-center shadow-md">
                <span className="text-sm font-sans tracking-tight block">{settings.logoText.slice(0, 5)}</span>
              </div>
              <div>
                <h1 className="text-xs font-black text-white tracking-wide font-sans">{settings.appTitleAr || 'ERP SANABEL'}</h1>
                {settings.appSubtitleAr && settings.appSubtitleAr !== 'نظام إدارة الموارد المتكامل' && (
                  <p className="text-[9px] text-slate-500 font-sans mt-0.5 font-bold">{settings.appSubtitleAr}</p>
                )}
              </div>
            </div>
            {/* Mobile close sidebar */}
            <button 
              onClick={() => setIsSidebarMobileOpen(false)}
              className="lg:hidden p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 text-xs overflow-y-auto flex-1 scrollbar-thin">
            <button 
              onClick={() => { setActiveTab('dashboard'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>الرئيسية (Dashboard)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('invoices'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'invoices' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <FileText className="w-4.5 h-4.5" />
              <span>الفواتير والمبيعات (Sales)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('purchase_invoices'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'purchase_invoices' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Receipt className="w-4.5 h-4.5" />
              <span>الفواتير والمشتريات (Purchases)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('expenses'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'expenses' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <ArrowDownRight className="w-4.5 h-4.5" />
              <span>المصروفات التشغيلية (Expenses)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('vouchers'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'vouchers' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <FileCheck2 className="w-4.5 h-4.5" />
              <span>سندات القبض والدفع (Vouchers)</span>
            </button>

            {/* Inventory Module */}
            <button 
              onClick={() => { setActiveTab('inventory'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'inventory' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Boxes className="w-4.5 h-4.5" />
              <span>دليل الأصناف والمخازن (Inventory)</span>
            </button>

            {/* Treasury Module */}
            <button 
              onClick={() => { setActiveTab('treasury'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'treasury' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Coins className="w-4.5 h-4.5" />
              <span>الخزائن والحسابات البنكية (Treasury)</span>
            </button>

            {/* Chart of Accounts */}
            <button 
              onClick={() => { setActiveTab('coa'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'coa' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <FolderTree className="w-4.5 h-4.5" />
              <span>شجرة الحسابات (Accounts)</span>
            </button>

            {/* General Ledger */}
            <button 
              onClick={() => { setActiveTab('ledger'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'ledger' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <BookOpen className="w-4.5 h-4.5" />
              <span>المحاسبة والقيود العامة (GL)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('contacts'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'contacts' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              <span>العملاء والموردين (Contacts)</span>
            </button>

            <button 
              onClick={() => { setActiveTab('investments'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'investments' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5" />
              <span>إدارة الاستثمارات (Investments)</span>
            </button>

            {/* Users & Permissions */}
            <button 
              onClick={() => { setActiveTab('users'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'users' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4.5 h-4.5" />
              <span>المستخدمون والصلاحيات (Users)</span>
            </button>

            {/* Backups Module */}
            <button 
              onClick={() => { setActiveTab('backups'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'backups' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Database className="w-4.5 h-4.5" />
              <span>الأرشفة والنسخ الاحتياطي</span>
            </button>

            <button 
              onClick={() => { setActiveTab('reports'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all cursor-pointer ${
                activeTab === 'reports' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4.5 h-4.5" />
              <span>التقارير المالية والضريبة</span>
            </button>

            <button 
              onClick={() => { setActiveTab('ai'); setIsSidebarMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold font-sans transition-all relative overflow-hidden cursor-pointer ${
                activeTab === 'ai' 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/10' 
                  : 'hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Bot className="w-4.5 h-4.5" />
              <span>المساعد المالي بالذكاء الاصطناعي</span>
              <span className="absolute left-2.5 top-3.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
            </button>
          </nav>
        </div>

        {/* Corporate Profile Info and Settings Button */}
        <div className="p-4 border-t border-slate-800/80">
          <button 
            onClick={() => { setActiveTab('settings'); setIsSidebarMobileOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold font-sans transition-all mb-4 cursor-pointer ${
              activeTab === 'settings' 
                ? 'bg-slate-800 text-white' 
                : 'hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
            }`}
          >
            <SettingsIcon className="w-4.5 h-4.5" />
            <span>إعدادات النظام (Settings)</span>
          </button>
          
          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800 flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-300 font-sans text-xs">
              AD
            </div>
            <div className="truncate flex-1">
              <span className="text-[10px] font-bold text-white font-sans block truncate">{settings.companyNameAr}</span>
              <span className="text-[8px] text-slate-500 font-mono block truncate">الرقم الضريبي: {settings.vatNumber}</span>
            </div>
          </div>

          <button 
            onClick={handleLogOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold font-sans transition-all text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج (Log Out)</span>
          </button>
        </div>

      </aside>

      {/* Backdrop overlay for Mobile Sidebar */}
      {isSidebarMobileOpen && (
        <div 
          onClick={() => setIsSidebarMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        ></div>
      )}

      {/* MAIN VIEWPORT FRAME */}
      <main className="flex-1 lg:margin-right lg:mr-64 p-6 min-h-screen flex flex-col justify-between print:mr-0 print:p-0">
        
        <div className="space-y-6">
          
          {/* Top Bar for Desktop and Mobile */}
          <header className="flex justify-between items-center bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-xs print:hidden">
            <div className="flex items-center gap-3">
              {/* Mobile Sidebar Trigger button */}
              <button 
                onClick={() => setIsSidebarMobileOpen(true)}
                className="lg:hidden p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => setIsGlobalSearchOpen(true)}
                className="md:hidden p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer"
                title="البحث العام"
              >
                <Search className="w-4.5 h-4.5" />
              </button>

              <h2 className="text-xs font-bold text-slate-500 font-mono tracking-tight hidden lg:block">Business Management System v 1.0</h2>
            </div>

            {/* Premium Global Search Bar for Desktop */}
            <div className="flex-1 max-w-md mx-6 relative hidden md:block">
              <div className="relative">
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="بحث ذكي وسريع في كل شيء... (⌘K)"
                  onClick={() => setIsGlobalSearchOpen(true)}
                  readOnly
                  className="w-full bg-slate-50 hover:bg-slate-100/80 text-slate-800 text-xs font-bold pr-10 pl-16 py-2.5 rounded-xl border border-slate-100 focus:outline-none transition-all cursor-pointer text-right"
                />
                <span className="absolute left-3 top-2 bg-slate-200/80 text-[10px] text-slate-500 font-extrabold px-1.5 py-1 rounded-md font-mono">⌘K</span>
              </div>
            </div>

            {/* Quick Financial Position summary */}
            <div className="flex items-center gap-3 text-xs font-bold font-sans">
              {/* أدوات تكبير وتصغير البرنامج */}
              <div className="flex items-center gap-1 bg-[var(--color-bg-sidebar)] border border-[var(--color-border)] rounded-xl p-1" dir="ltr">
                <button
                  onClick={() => setZoom(prev => Math.max(70, prev - 10))}
                  className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-title)] hover:bg-[var(--color-row-hover-bg)] rounded-lg cursor-pointer flex items-center justify-center border-none bg-transparent"
                  title="تصغير البرنامج (Zoom Out)"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span 
                  onClick={() => setZoom(100)}
                  className="text-[9px] px-1 font-bold font-mono text-[var(--color-text-muted)] hover:text-[var(--color-text-title)] cursor-pointer select-none"
                  title="إعادة التعيين إلى 100% (Reset)"
                >
                  {zoom}%
                </span>
                <button
                  onClick={() => setZoom(prev => Math.min(150, prev + 10))}
                  className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-title)] hover:bg-[var(--color-row-hover-bg)] rounded-lg cursor-pointer flex items-center justify-center border-none bg-transparent"
                  title="تكبير البرنامج (Zoom In)"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button 
                onClick={() => {
                  const newTheme = settings.themeId === 'light' ? 'gold' : 'light';
                  const updated = { ...settings, themeId: newTheme };
                  setSettings(updated);
                  localStorage.setItem('ar_acc_settings', JSON.stringify(updated));
                }}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 border border-slate-100"
                title={settings.themeId === 'light' ? 'تفعيل المظهر الداكن' : 'تفعيل المظهر الفاتح'}
              >
                {settings.themeId === 'light' ? <Moon className="w-4 h-4 text-indigo-600" /> : <Sun className="w-4 h-4 text-amber-500 animate-pulse" />}
                <span className="text-[10px] font-black">{settings.themeId === 'light' ? 'المظهر الداكن' : 'المظهر الفاتح'}</span>
              </button>

              <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-100">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                <span>النظام متصل وآمن</span>
              </div>
              <div className="text-slate-400 font-mono hidden md:block">
                {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
          </header>

          {/* DYNAMIC COMPONENT INJECTION BASED ON TAB SELECT */}
          <div className="min-h-[70vh]">
            {activeTab === 'dashboard' && (
              <Dashboard 
                invoices={invoices} 
                expenses={expenses} 
                customers={customers} 
                suppliers={suppliers}
                products={products}
                safes={safes}
                banks={banks}
                settings={settings}
                onNavigate={(tab, searchTerm) => {
                  if (searchTerm) {
                    setSearchTarget({ tab, searchTerm });
                  } else {
                    setSearchTarget(null);
                  }
                  setActiveTab(tab);
                }}
                onOpenCreateInvoice={() => setActiveTab('invoices')}
                onOpenCreateExpense={() => setActiveTab('expenses')}
              />
            )}
            
            {activeTab === 'invoices' && (
              <Invoices 
                invoices={invoices} 
                customers={customers} 
                settings={settings} 
                safes={safes}
                banks={banks}
                products={products}
                onAddInvoice={handleAddInvoice}
                onUpdateInvoice={handleUpdateInvoice}
                onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
                onDeleteInvoice={handleDeleteInvoice}
                onAddCustomer={handleAddCustomer}
                initialSelectedId={searchTarget?.tab === 'invoices' ? searchTarget.selectedId : undefined}
                initialSearchTerm={searchTarget?.tab === 'invoices' ? searchTarget.searchTerm : undefined}
                suppliers={suppliers}
                purchaseInvoices={purchaseInvoices}
                onAddPurchaseInvoice={handleAddPurchaseInvoice}
              />
            )}

            {activeTab === 'purchase_invoices' && (
              <PurchaseInvoices 
                purchaseInvoices={purchaseInvoices}
                suppliers={suppliers}
                customers={customers}
                settings={settings}
                safes={safes}
                banks={banks}
                products={products}
                onAddPurchaseInvoice={handleAddPurchaseInvoice}
                onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}
                onUpdatePurchaseInvoiceStatus={handleUpdatePurchaseInvoiceStatus}
                onDeletePurchaseInvoice={handleDeletePurchaseInvoice}
                onAddSupplier={handleAddSupplier}
                initialSelectedId={searchTarget?.tab === 'purchase_invoices' ? searchTarget.selectedId : undefined}
              />
            )}

            {activeTab === 'expenses' && (
              <Expenses 
                expenses={expenses} 
                suppliers={suppliers} 
                customers={customers}
                settings={settings} 
                safes={safes}
                banks={banks}
                products={products}
                onAddExpense={handleAddExpense}
                onDeleteExpense={handleDeleteExpense}
                onUpdateExpenseStatus={handleUpdateExpenseStatus}
                initialSearchTerm={searchTarget?.tab === 'expenses' ? searchTarget.searchTerm : undefined}
                onNavigate={(tab, contactId, contactType) => {
                  if (contactId && contactType) {
                    setSearchTarget({ tab, contactId, contactType });
                  } else {
                    setSearchTarget(null);
                  }
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'inventory' && (
              <Inventory 
                products={products}
                warehouses={warehouses}
                transfers={transfers}
                settings={settings}
                invoices={invoices}
                purchaseInvoices={purchaseInvoices}
                onAddProduct={handleAddProduct}
                onAddWarehouse={handleAddWarehouse}
                onAddTransfer={handleAddTransfer}
                onUpdateStock={handleUpdateStock}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
                initialSearchTerm={searchTarget?.tab === 'inventory' ? searchTarget.searchTerm : undefined}
                initialSubTab={searchTarget?.tab === 'inventory' ? (searchTarget.subTab as any) : undefined}
              />
            )}

             {activeTab === 'treasury' && (
              <Treasury 
                safes={safes}
                banks={banks}
                cheques={cheques}
                settings={settings}
                onAddSafe={handleAddSafe}
                onUpdateSafe={handleUpdateSafe}
                onDeleteSafe={handleDeleteSafe}
                onAddBank={handleAddBank}
                onUpdateBank={handleUpdateBank}
                onDeleteBank={handleDeleteBank}
                onAddCheque={handleAddCheque}
                onUpdateChequeStatus={handleUpdateChequeStatus}
                onUpdateBalance={handleUpdateBalance}
                vouchers={vouchers}
                customers={customers}
                suppliers={suppliers}
                invoices={invoices}
                expenses={expenses}
                onAddVoucher={handleAddVoucher}
                onDeleteVoucher={handleDeleteVoucher}
                onUpdateVoucher={handleEditVoucher}
                onProcessTreasuryOp={handleProcessTreasuryOp}
                initialSearchTerm={searchTarget?.tab === 'treasury' ? searchTarget.searchTerm : undefined}
                initialSubTab={searchTarget?.tab === 'treasury' ? (searchTarget.subTab as any) : undefined}
              />
            )}

            {activeTab === 'vouchers' && (
              <Treasury 
                safes={safes}
                banks={banks}
                cheques={cheques}
                settings={settings}
                onAddSafe={handleAddSafe}
                onUpdateSafe={handleUpdateSafe}
                onDeleteSafe={handleDeleteSafe}
                onAddBank={handleAddBank}
                onUpdateBank={handleUpdateBank}
                onDeleteBank={handleDeleteBank}
                onAddCheque={handleAddCheque}
                onUpdateChequeStatus={handleUpdateChequeStatus}
                onUpdateBalance={handleUpdateBalance}
                vouchers={vouchers}
                customers={customers}
                suppliers={suppliers}
                invoices={invoices}
                expenses={expenses}
                onAddVoucher={handleAddVoucher}
                onDeleteVoucher={handleDeleteVoucher}
                onUpdateVoucher={handleEditVoucher}
                onProcessTreasuryOp={handleProcessTreasuryOp}
                initialSubTab="vouchers"
                initialSearchTerm={searchTarget?.tab === 'vouchers' ? searchTarget.searchTerm : undefined}
              />
            )}

            {activeTab === 'coa' && (
              <ChartOfAccounts 
                accounts={accountsWithBalances}
                costCenters={costCenters}
                settings={settings}
                onAddAccount={handleAddAccount}
                onAddCostCenter={handleAddCostCenter}
                initialSearchTerm={searchTarget?.tab === 'coa' ? searchTarget.searchTerm : undefined}
                initialSubTab={searchTarget?.tab === 'coa' ? (searchTarget.subTab as any) : undefined}
              />
            )}

            {activeTab === 'ledger' && (
              <GeneralLedger 
                entries={journalEntries}
                accounts={accountsWithBalances}
                costCenters={costCenters}
                settings={settings}
                onAddEntry={handleAddEntry}
                onApproveEntry={handleApproveEntry}
                onNavigate={(tab, contactId, contactType) => {
                  if (contactId && contactType) {
                    setSearchTarget({ tab, contactId, contactType });
                  } else {
                    setSearchTarget(null);
                  }
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'contacts' && (
              <Contacts 
                customers={customers} 
                suppliers={suppliers} 
                invoices={invoices}
                expenses={expenses}
                vouchers={vouchers}
                purchaseInvoices={purchaseInvoices}
                settings={settings} 
                safes={safes}
                banks={banks}
                investmentTransactions={investmentTransactions}
                onAddVoucher={handleAddVoucher}
                onAddCustomer={handleAddCustomer}
                onAddSupplier={handleAddSupplier}
                onUpdateCustomer={handleUpdateCustomer}
                onUpdateSupplier={handleUpdateSupplier}
                onDeleteCustomer={handleDeleteCustomer}
                onDeleteSupplier={handleDeleteSupplier}
                initialContactId={searchTarget?.tab === 'contacts' ? searchTarget.contactId : undefined}
                initialContactType={searchTarget?.tab === 'contacts' ? searchTarget.contactType : undefined}
              />
            )}

            {activeTab === 'investments' && (
              <Investments 
                customers={customers}
                suppliers={suppliers}
                safes={safes}
                banks={banks}
                investmentTransactions={investmentTransactions}
                settings={settings}
                onAddInvestmentTransaction={handleAddInvestmentTransaction}
                onUpdateContactInvestorStatus={handleUpdateContactInvestorStatus}
                onAddQuickContact={handleAddQuickContact}
              />
            )}

            {activeTab === 'users' && (
              <UsersPermissions 
                users={users}
                auditLogs={auditLogs}
                settings={settings}
                onAddUser={handleAddUser}
                onUpdateUserStatus={handleUpdateUserStatus}
                onUpdateUserPassword={handleUpdateUserPassword}
                onUpdatePermissions={handleUpdatePermissions}
              />
            )}

            {activeTab === 'backups' && (
              <BackupModule 
                backups={backups}
                settings={settings}
                onAddBackup={handleAddBackup}
                onDeleteBackup={handleDeleteBackup}
                onRestoreBackup={handleRestoreBackup}
              />
            )}

            {activeTab === 'reports' && (
              <Reports 
                invoices={invoices} 
                expenses={expenses} 
                settings={settings} 
                transfers={transfers}
                journalEntries={journalEntries}
                customers={customers}
                purchaseInvoices={purchaseInvoices}
                suppliers={suppliers}
                banks={banks}
                safes={safes}
              />
            )}

            {activeTab === 'settings' && (
              <Settings 
                settings={settings} 
                onUpdateSettings={handleUpdateSettings} 
                onResetData={handleResetData}
              />
            )}

            {activeTab === 'ai' && (
              <AIAssistant 
                messages={aiMessages} 
                onSendMessage={handleSendMessage}
                onClearChat={handleClearChat}
                invoices={invoices}
                expenses={expenses}
                customers={customers}
                settings={settings}
              />
            )}
          </div>

        </div>

        {/* Global Footer */}
        <footer className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between text-4xs font-sans text-slate-400 gap-2 print:hidden">
          <span>حقوق الطبع والنشر © 2026 {settings.companyNameAr}. جميع الحقوق محفوظة.</span>
          <span>برمجه وتطوير اشرف محمد</span>
        </footer>

      </main>

      {/* GLOBAL SPOTLIGHT SEARCH MODAL */}
      {isGlobalSearchOpen && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-start justify-center p-4 md:p-12 z-[100] transition-all overflow-y-auto">
          {/* Backdrop closer */}
          <div className="fixed inset-0" onClick={() => setIsGlobalSearchOpen(false)}></div>

          <div className="bg-slate-900 rounded-2xl border border-slate-800/80 max-w-2xl w-full shadow-2xl flex flex-col relative z-10 my-8">
            {/* Search Input Container */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/60">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="ابحث عن فاتورة، عميل، صنف مخزني، مصروف، سند، خزينة..."
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                className="w-full bg-transparent text-white text-xs font-bold font-sans focus:outline-none text-right"
              />
              <button 
                onClick={() => setIsGlobalSearchOpen(false)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-all cursor-pointer"
                title="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results or Helper Container */}
            <div className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
              {globalSearchQuery.trim() === "" ? (
                <div className="p-4 space-y-4">
                  <div className="text-[10px] font-black text-[#c5a880] font-sans tracking-wider text-right uppercase">أدلة البحث المتاحة</div>
                  <div className="grid grid-cols-2 gap-2 text-right">
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 hover:border-[#c5a880]/40 transition-all cursor-pointer group" onClick={() => { setGlobalSearchQuery('فاتورة'); }}>
                      <div className="text-xs font-bold text-slate-200 font-sans group-hover:text-[#c5a880]">البحث في الفواتير</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">اكتب رقم الفاتورة أو اسم العميل/المورد</div>
                    </div>
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 hover:border-[#c5a880]/40 transition-all cursor-pointer group" onClick={() => { setGlobalSearchQuery('عميل'); }}>
                      <div className="text-xs font-bold text-slate-200 font-sans group-hover:text-[#c5a880]">البحث في العملاء والموردين</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">اكتب اسم الشركة، العميل أو المورد</div>
                    </div>
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 hover:border-[#c5a880]/40 transition-all cursor-pointer group" onClick={() => { setGlobalSearchQuery('صنف'); }}>
                      <div className="text-xs font-bold text-slate-200 font-sans group-hover:text-[#c5a880]">البحث في المخزن والأصناف</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">ابحث عن السلع، الأكواد، الباركودات</div>
                    </div>
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 hover:border-[#c5a880]/40 transition-all cursor-pointer group" onClick={() => { setGlobalSearchQuery('حساب'); }}>
                      <div className="text-xs font-bold text-slate-200 font-sans group-hover:text-[#c5a880]">البحث في الحسابات والخزائن</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">ابحث في الحسابات والقيود ودفتر الأستاذ</div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 font-sans text-center mt-3 bg-slate-950/40 py-2 rounded-lg border border-slate-800/40">
                    تلميح: اضغط على <kbd className="bg-slate-850 px-1.5 py-0.5 border border-slate-800 rounded-sm font-mono text-slate-400">⌘K</kbd> أو <kbd className="bg-slate-850 px-1.5 py-0.5 border border-slate-800 rounded-sm font-mono text-slate-400">Ctrl+K</kbd> لفتح هذا المحرك فوراً
                  </div>
                </div>
              ) : globalSearchResults.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-sans text-xs">
                  لا توجد نتائج مطابقة لـ "{globalSearchQuery}" في أي قسم من النظام.
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="px-3 py-1.5 text-3xs font-extrabold text-[#c5a880] font-sans tracking-wider text-right uppercase">
                    نتائج البحث المباشرة ({globalSearchResults.length} نتيجة)
                  </div>
                  {globalSearchResults.slice(0, 25).map((result) => (
                    <button
                      key={result.id}
                      onClick={result.onClick}
                      className="w-full text-right flex items-center justify-between p-3 rounded-xl hover:bg-slate-950/60 transition-all cursor-pointer group border border-transparent hover:border-slate-800/60"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-sans ${result.badgeColor}`}>
                          {result.badge}
                        </span>
                      </div>
                      <div className="flex-1 mr-4">
                        <div className="text-xs font-bold text-slate-200 font-sans group-hover:text-[#c5a880] transition-colors">
                          {result.title}
                        </div>
                        <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                          {result.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                  {globalSearchResults.length > 25 && (
                    <div className="text-center text-[10px] text-slate-500 font-sans py-2">
                      تم عرض أول 25 نتيجة فقط من أصل {globalSearchResults.length} نتيجة. يرجى تخصيص البحث أكثر.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
