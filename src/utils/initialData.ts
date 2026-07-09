import { Settings, Customer, Supplier, Invoice, Expense, AIMessage } from '../types';

export const initialSettings: Settings = {
  companyNameAr: "المتجر المصري للتجارة والمحاسبة",
  companyNameEn: "Egypt Trading & Accounting Co.",
  vatNumber: "123-456-789",
  commercialRegistration: "55443",
  addressAr: "القاهرة، جمهورية مصر العربية",
  addressEn: "Cairo, Arab Republic of Egypt",
  logoText: "ERP",
  currency: "EGP",
  username: "admin",
  password: "admin123",
  appTitleAr: "ERP SANABEL",
  appSubtitleAr: "",
  
  // Company Details
  logoImage: "",
  companyStamp: "",
  businessActivity: "التجارة العامة والاستيراد والتوزيع",
  phone: "+201000000000",
  phone2: "+201100000000",
  email: "info@egypt-trade.eg",
  website: "www.egypt-trade.eg",
  country: "جمهورية مصر العربية",
  city: "القاهرة",
  mainBranch: "الفرع الرئيسي - القاهرة",

  // General Settings
  otherCurrencies: ["USD", "SAR", "AED"],
  exchangeRates: { "USD": 48.5, "SAR": 12.9, "AED": 13.2 },
  decimalPlaces: 2,
  language: "ar",
  dateFormat: "YYYY-MM-DD",
  timezone: "Africa/Cairo",
  fiscalYear: "2026",
  fiscalYearStart: "2026-01-01",
  fiscalYearEnd: "2026-12-31",

  // Invoices Settings
  firstInvoiceNumber: "1001",
  invoicePrefix: "INV-2026",
  paperSize: "A4",
  showLogoOnInvoice: true,
  showQrOnInvoice: true,
  showBarcodeOnInvoice: true,
  invoiceFooterMsg: "نشكركم لتعاملكم معنا. الفاتورة خاضعة لضريبة القيمة المضافة وممتثلة للشروط والأحكام بجمهورية مصر العربية.",
  invoiceColor: "#0d9488",
  directPrintEnabled: false,

  // Taxes Settings
  taxRate: 14,
  taxTypes: ["ضريبة القيمة المضافة (VAT)", "ضريبة المبيعات", "ضريبة خصم وتحصيل"],
  salesTax: 14,
  purchaseTax: 14,
  taxExemptions: "السلع والخدمات المعفاة بموجب قانون القيمة المضافة المصري",

  // Backup Settings
  autoBackupEnabled: true,
  backupPath: "التخزين السحابي الآمن (Google Cloud Storage)",
  keepLastXBackups: 30,
  compressBackups: true,

  // Appearance Defaults
  themeId: "gold",
  themePrimaryColor: "#c5a880",
  themeSecondaryColor: "#a4865d"
};

export const initialCustomers: Customer[] = [
  {
    id: "cust-1",
    nameAr: "عميل نقدي عام",
    nameEn: "General Cash Customer",
    phone: "01000000000",
    email: "cash@egypt-trade.eg",
    vatNumber: "",
    commercialRegistration: "",
    balance: 0.00
  }
];

export const initialSuppliers: Supplier[] = [
  {
    id: "supp-1",
    nameAr: "مورد محلي عام",
    nameEn: "General Local Supplier",
    phone: "01100000000",
    email: "supplier@egypt-trade.eg",
    companyAr: "الشركة المصرية العامة للتوريدات",
    companyEn: "Egyptian Supplies Co.",
    vatNumber: "111-222-333",
    balance: 0.00
  }
];

export const initialInvoices: Invoice[] = [];

export const initialExpenses: Expense[] = [];

export const initialAIMessages: AIMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    content: "مرحباً بك! أنا **المساعد الذكي المدمج في نظام ERP System**. أستطيع مساعدتك في مراجعة أرقامك المالية وتحليل الأرباح ومتابعة ضريبة القيمة المضافة (14% VAT) وإعداد التقارير، وصياغة خطابات المطالبة المالية، وتقديم نصائح مخصصة بناءً على المعايير المحاسبية المعتمدة.\n\n**كيف يمكنني مساعدتك اليوم؟**",
    timestamp: "12:00 م"
  }
];

import { 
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
  BackupRecord 
} from '../types';

export const initialUsers: AppUser[] = [
  {
    id: "usr-1",
    username: "admin",
    name: "أشرف محمد (المدير العام)",
    role: "admin",
    status: "active",
    lastLogin: "2026-06-29 09:30 ص",
    permissions: {}
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: "log-1",
    userId: "usr-1",
    username: "admin",
    action: "تهيئة النظام المحاسبي",
    timestamp: "2026-06-29 09:30 ص",
    details: "تم تهيئة النظام وبدء العمل بالعملة الرسمية: الجنيه المصري EGP"
  }
];

export const initialAccounts: Account[] = [
  // 1. Assets
  { id: "acc-1000", code: "1000", nameAr: "الأصول", nameEn: "Assets", type: "asset", balance: 0.00, linkType: "none" },
  { id: "acc-1100", code: "1100", nameAr: "الأصول المتداولة", nameEn: "Current Assets", type: "asset", parentId: "acc-1000", balance: 0.00, linkType: "none" },
  { id: "acc-1110", code: "1110", nameAr: "الصندوق الرئيسي (الخزينة)", nameEn: "Main Safe Cash", type: "asset", parentId: "acc-1100", balance: 0.00, linkType: "safe", linkedId: "safe-1" },
  { id: "acc-1120", code: "1120", nameAr: "البنك الأهلي المصري", nameEn: "National Bank of Egypt", type: "asset", parentId: "acc-1100", balance: 0.00, linkType: "bank", linkedId: "bank-1" },
  { id: "acc-1130", code: "1130", nameAr: "العملاء (الذمم المدنية)", nameEn: "Accounts Receivable", type: "asset", parentId: "acc-1100", balance: 0.00, linkType: "none" },
  { id: "acc-1200", code: "1200", nameAr: "الأصول غير المتداولة", nameEn: "Non-Current Assets", type: "asset", parentId: "acc-1000", balance: 0.00, linkType: "none" },
  { id: "acc-1210", code: "1210", nameAr: "الأجهزة والمعدات المكتبية", nameEn: "Office Equipment & Hardwares", type: "asset", parentId: "acc-1200", balance: 0.00, linkType: "none" },

  // 2. Liabilities
  { id: "acc-2000", code: "2000", nameAr: "الخصوم (الالتزامات)", nameEn: "Liabilities", type: "liability", balance: 0.00, linkType: "none" },
  { id: "acc-2100", code: "2100", nameAr: "الخصوم المتداولة", nameEn: "Current Liabilities", type: "liability", parentId: "acc-2000", balance: 0.00, linkType: "none" },
  { id: "acc-2110", code: "2110", nameAr: "الموردين (الذمم الدائنة)", nameEn: "Accounts Payable", type: "liability", parentId: "acc-2100", balance: 0.00, linkType: "none" },
  { id: "acc-2120", code: "2120", nameAr: "أمانات ضريبة القيمة المضافة", nameEn: "VAT Liability Account", type: "liability", parentId: "acc-2100", balance: 0.00, linkType: "none" },

  // 3. Equity
  { id: "acc-3000", code: "3000", nameAr: "حقوق الملكية", nameEn: "Equity", type: "equity", balance: 0.00, linkType: "none" },
  { id: "acc-3100", code: "3100", nameAr: "رأس المال المدفوع", nameEn: "Paid-in Capital", type: "equity", parentId: "acc-3000", balance: 0.00, linkType: "none" },

  // 4. Revenues
  { id: "acc-4000", code: "4000", nameAr: "الإيرادات", nameEn: "Revenues", type: "revenue", balance: 0.00, linkType: "none" },
  { id: "acc-4100", code: "4100", nameAr: "إيرادات المبيعات والخدمات", nameEn: "Sales & Services Revenues", type: "revenue", parentId: "acc-4000", balance: 0.00, linkType: "none" },

  // 5. Expenses
  { id: "acc-5000", code: "5000", nameAr: "المصروفات", nameEn: "Expenses", type: "expense", balance: 0.00, linkType: "none" },
  { id: "acc-5100", code: "5100", nameAr: "المصروفات العمومية والإدارية", nameEn: "General & Admin Expenses", type: "expense", parentId: "acc-5000", balance: 0.00, linkType: "none" },
  { id: "acc-5110", code: "5110", nameAr: "رواتب ومكافآت الموظفين", nameEn: "Salaries & Benefits", type: "expense", parentId: "acc-5100", balance: 0.00, linkType: "none" },
  { id: "acc-5120", code: "5120", nameAr: "إيجار مقر المكاتب", nameEn: "Office Rents", type: "expense", parentId: "acc-5100", balance: 0.00, linkType: "none" },
  { id: "acc-5130", code: "5130", nameAr: "مصروفات تسويق ودعاية", nameEn: "Marketing & Ads Expenses", type: "expense", parentId: "acc-5100", balance: 0.00, linkType: "none" }
];

export const initialCostCenters: CostCenter[] = [
  { id: "cc-1", code: "CC-CAI", nameAr: "فرع القاهرة الرئيسي", nameEn: "Cairo Main Branch", balance: 0.00 },
  { id: "cc-2", code: "CC-ALX", nameAr: "فرع الإسكندرية", nameEn: "Alexandria Branch", balance: 0.00 }
];

export const initialProducts: Product[] = [];

export const initialWarehouses: Warehouse[] = [
  { id: "wh-1", nameAr: "مستودع القاهرة الرئيسي", nameEn: "Cairo Main Warehouse", location: "القاهرة، مصر", manager: "م. أحمد علي" }
];

export const initialWarehouseTransfers: WarehouseTransfer[] = [];

export const initialSafes: Safe[] = [
  { id: "safe-1", code: "SAFE-MAIN", nameAr: "الخزينة الرئيسية للمركز", nameEn: "Headquarters Main Safe", balance: 0.00 }
];

export const initialBankAccounts: BankAccount[] = [
  { id: "bank-1", bankName: "البنك الأهلي المصري", accountNumber: "123456789012345", iban: "EG8000030012345678901234", balance: 0.00 }
];

export const initialJournalEntries: JournalEntry[] = [];

export const initialCheques: Cheque[] = [];

export const initialBackups: BackupRecord[] = [];
