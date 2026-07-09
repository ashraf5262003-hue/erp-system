export interface Settings {
  companyNameAr: string;
  companyNameEn: string;
  vatNumber: string;
  commercialRegistration: string;
  addressAr: string;
  addressEn: string;
  logoText: string;
  currency: string; // e.g. "SAR" | "AED" | "EGP" | "USD"
  username?: string;
  password?: string;
  
  // Company details additions
  logoImage?: string;
  companyStamp?: string;
  businessActivity?: string;
  phone?: string;
  phone2?: string;
  email?: string;
  website?: string;
  country?: string;
  city?: string;
  mainBranch?: string;

  // General Settings additions
  otherCurrencies?: string[];
  exchangeRates?: Record<string, number>;
  decimalPlaces?: number;
  language?: string;
  dateFormat?: string;
  timezone?: string;
  fiscalYear?: string;
  fiscalYearStart?: string;
  fiscalYearEnd?: string;

  // Invoices Settings additions
  firstInvoiceNumber?: string;
  invoicePrefix?: string;
  paperSize?: 'A4' | 'Receipt';
  showLogoOnInvoice?: boolean;
  showQrOnInvoice?: boolean;
  showBarcodeOnInvoice?: boolean;
  invoiceFooterMsg?: string;
  invoiceColor?: string;
  directPrintEnabled?: boolean;

  // Taxes Settings additions
  taxRate?: number;
  taxTypes?: string[];
  salesTax?: number;
  purchaseTax?: number;
  taxExemptions?: string;

  // Backup Settings additions
  autoBackupEnabled?: boolean;
  backupPath?: string;
  keepLastXBackups?: number;
  compressBackups?: boolean;

  // Custom additions
  appTitleAr?: string;
  appSubtitleAr?: string;
  numberLocale?: 'ar' | 'en';
  themeId?: 'gold' | 'sapphire' | 'emerald' | 'purple' | 'carbon';
  themePrimaryColor?: string;
  themeSecondaryColor?: string;
}

export interface Customer {
  id: string;
  nameAr: string;
  nameEn: string;
  phone: string;
  email: string;
  vatNumber?: string;
  commercialRegistration?: string;
  balance: number; // current balance
  openingBalance?: number;
  isInvestor?: boolean;
  investmentStatus?: 'active' | 'suspended' | 'inactive';
  investmentBalance?: number;
  investmentOpeningBalance?: number;
}

export interface Supplier {
  id: string;
  nameAr: string;
  nameEn: string;
  phone: string;
  email: string;
  companyAr: string;
  companyEn: string;
  vatNumber?: string;
  balance: number;
  openingBalance?: number;
  isInvestor?: boolean;
  investmentStatus?: 'active' | 'suspended' | 'inactive';
  investmentBalance?: number;
  investmentOpeningBalance?: number;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  vatRate: number; // e.g. 0.15 (15%)
  vatAmount: number;
  total: number;
  unit?: string;
}

export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue' | 'draft';
export type InvoiceType = 'simplified' | 'tax';

export interface Invoice {
  id: string;
  number: string;
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  customerId: string;
  type: InvoiceType;
  items: InvoiceItem[];
  subtotal: number; // Sum of price * quantity
  vatTotal: number; // Sum of vatAmount
  discount: number; // Discount amount if any
  discountPercent?: number; // Discount percentage if any
  total: number; // subtotal + vatTotal - discount
  status: InvoiceStatus;
  notes?: string;
  paymentTerm?: 'immediate' | 'credit';
  paymentMethod?: 'safe' | 'bank';
  paymentSourceId?: string;
  paidAmount?: number;
  loadingType?: 'site' | 'delivered'; // أرضه أو وصال
  freight?: number;
  freightTotal?: number;
  contractorId?: string;
  destination?: string;
  supplierId?: string;
  isDeliveredDirect?: boolean;
  deliveredDirectNote?: string;
}

export interface PurchaseInvoice {
  id: string;
  number: string;
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  supplierId: string;
  type: InvoiceType;
  items: InvoiceItem[];
  subtotal: number;
  vatTotal: number;
  discount: number;
  discountPercent?: number;
  total: number;
  status: InvoiceStatus;
  notes?: string;
  paymentTerm?: 'immediate' | 'credit';
  paymentMethod?: 'safe' | 'bank';
  paymentSourceId?: string;
  paidAmount?: number;
  loadingType?: 'site' | 'delivered'; // أرضه أو وصال
  freight?: number;
  freightTotal?: number;
  contractorId?: string;
  freightCustomerId?: string;
  destination?: string;
  isDeliveredDirect?: boolean;
  deliveredDirectNote?: string;
}

export interface Expense {
  id: string;
  number: string;
  description: string;
  category: string; // "Rent" | "Salaries" | "Marketing" | "Utilities" | "Raw Materials" | "Taxes" | "Other"
  amount: number; // before tax
  vatRate: number; // e.g. 0.15
  vatAmount: number;
  total: number; // amount + vatAmount
  date: string; // YYYY-MM-DD
  supplierId?: string;
  customerId?: string;
  status: 'paid' | 'pending';
  paymentSourceType?: 'safe' | 'bank';
  paymentSourceId?: string;
  type?: 'expense' | 'purchase';
  productId?: string;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  vatLiability: number;
  unpaidReceivables: number;
  pendingPayables: number;
}

export interface AppUser {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'manager' | 'accountant' | 'cashier';
  status: 'active' | 'suspended';
  lastLogin?: string;
  permissions: {
    [screen: string]: {
      view: boolean;
      add: boolean;
      edit: boolean;
      delete: boolean;
      print: boolean;
      export: boolean;
      approve: boolean;
    };
  };
}

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  timestamp: string;
  details: string;
}

export interface Account {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId?: string;
  balance: number;
  linkType: 'none' | 'customer' | 'supplier' | 'safe' | 'bank';
  linkedId?: string;
}

export interface CostCenter {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  balance: number;
}

export interface Product {
  id: string;
  barcode: string;
  qrCode?: string;
  internalCode: string;
  nameAr: string;
  nameEn: string;
  baseUnit: string;
  category: string;
  manufacturer?: string;
  countryOfOrigin?: string;
  taxRate: number; // e.g. 0.15
  purchasePrice: number;
  averageCost: number;
  lastCost: number;
  salePrice1: number; // wholesale
  salePrice2: number; // retail
  reorderLevel: number;
  stock: number;
  serial?: string;
  expiryDate?: string;
  batchNo?: string;
}

export interface Warehouse {
  id: string;
  nameAr: string;
  nameEn: string;
  location?: string;
  manager?: string;
}

export interface WarehouseTransfer {
  id: string;
  transferNo: string;
  date: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
  }[];
  status: 'draft' | 'completed';
}

export interface Safe {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  balance: number;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  iban: string;
  balance: number;
}

export interface JournalEntry {
  id: string;
  entryNo: string;
  date: string;
  description: string;
  type: 'manual' | 'auto';
  isApproved: boolean;
  items: {
    accountId: string;
    debit: number;
    credit: number;
    costCenterId?: string;
  }[];
}

export interface Cheque {
  id: string;
  chequeNo: string;
  bankName: string;
  dueDate: string;
  amount: number;
  type: 'incoming' | 'outgoing';
  status: 'pending' | 'collected' | 'returned';
}

export interface BackupRecord {
  id: string;
  filename: string;
  date: string;
  size: string;
  type: 'auto' | 'manual';
  isEncrypted: boolean;
}

export interface VoucherAllocation {
  invoiceId: string;
  amount: number;
}

export interface Voucher {
  id: string;
  number: string;
  type: 'receipt' | 'payment'; // receipt = سند قبض (from customer), payment = سند دفع (to supplier)
  date: string;
  amount: number;
  contactType: 'customer' | 'supplier';
  contactId: string;
  paymentMethod: 'safe' | 'bank';
  paymentSourceId: string;
  description: string;
  associatedRefId?: string; // Optional linked invoice or expense id
  depositorName?: string;
  allocations?: VoucherAllocation[];
}

export interface InvestmentTransaction {
  id: string;
  type: 'deposit' | 'profit' | 'loss' | 'withdraw' | 'transfer_to_current' | 'transfer_from_current';
  date: string;
  contactId: string;
  contactType: 'customer' | 'supplier';
  amount: number;
  paymentMethod?: 'safe' | 'bank';
  paymentSourceId?: string;
  description: string;
  reason?: string; // Cause for withdraw
}



