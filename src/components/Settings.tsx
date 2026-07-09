import React, { useState, useEffect } from 'react';
import { Settings as SettingsType } from '../types';
import { 
  Building, 
  ShieldCheck, 
  RefreshCw, 
  Save, 
  Check, 
  Globe, 
  Printer, 
  Database, 
  Key, 
  Upload, 
  Trash2, 
  Camera, 
  Calendar, 
  DollarSign, 
  Languages, 
  Landmark, 
  FileText,
  Percent,
  Lock,
  Compass,
  Palette
} from 'lucide-react';

interface SettingsProps {
  settings: SettingsType;
  onUpdateSettings: (newSettings: SettingsType) => void;
  onResetData: () => void;
}

export default function Settings({ settings, onUpdateSettings, onResetData }: SettingsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'company' | 'general' | 'invoice' | 'tax' | 'backup' | 'security' | 'appearance'>('company');
  const [isSaved, setIsSaved] = useState(false);

  // --- Tab 1: Company Details States ---
  const [companyNameAr, setCompanyNameAr] = useState(settings.companyNameAr);
  const [companyNameEn, setCompanyNameEn] = useState(settings.companyNameEn);
  const [vatNumber, setVatNumber] = useState(settings.vatNumber);
  const [commercialRegistration, setCommercialRegistration] = useState(settings.commercialRegistration || '');
  const [businessActivity, setBusinessActivity] = useState(settings.businessActivity || 'تقنية المعلومات والحلول البرمجية المتكاملة');
  const [phone, setPhone] = useState(settings.phone || '');
  const [phone2, setPhone2] = useState(settings.phone2 || '');
  const [email, setEmail] = useState(settings.email || '');
  const [website, setWebsite] = useState(settings.website || '');
  const [addressAr, setAddressAr] = useState(settings.addressAr);
  const [addressEn, setAddressEn] = useState(settings.addressEn);
  const [country, setCountry] = useState(settings.country || 'المملكة العربية السعودية');
  const [city, setCity] = useState(settings.city || 'الرياض');
  const [mainBranch, setMainBranch] = useState(settings.mainBranch || 'الفرع الرئيسي - الرياض');
  const [logoImage, setLogoImage] = useState(settings.logoImage || '');
  const [companyStamp, setCompanyStamp] = useState(settings.companyStamp || '');
  const [logoText, setLogoText] = useState(settings.logoText);

  // --- Tab 2: General & Localization States ---
  const [currency, setCurrency] = useState(settings.currency);
  const [otherCurrencies, setOtherCurrencies] = useState<string[]>(settings.otherCurrencies || ['USD', 'AED']);
  const [exchangeRateUSD, setExchangeRateUSD] = useState(settings.exchangeRates?.['USD'] || 3.75);
  const [exchangeRateAED, setExchangeRateAED] = useState(settings.exchangeRates?.['AED'] || 1.02);
  const [exchangeRateEGP, setExchangeRateEGP] = useState(settings.exchangeRates?.['EGP'] || 0.08);
  const [decimalPlaces, setDecimalPlaces] = useState(settings.decimalPlaces || 2);
  const [language, setLanguage] = useState(settings.language || 'ar');
  const [dateFormat, setDateFormat] = useState(settings.dateFormat || 'YYYY-MM-DD');
  const [timezone, setTimezone] = useState(settings.timezone || 'Asia/Riyadh');
  const [fiscalYear, setFiscalYear] = useState(settings.fiscalYear || '2026');
  const [fiscalYearStart, setFiscalYearStart] = useState(settings.fiscalYearStart || '2026-01-01');
  const [fiscalYearEnd, setFiscalYearEnd] = useState(settings.fiscalYearEnd || '2026-12-31');

  // --- Tab 3: Invoices Settings States ---
  const [firstInvoiceNumber, setFirstInvoiceNumber] = useState(settings.firstInvoiceNumber || '1001');
  const [invoicePrefix, setInvoicePrefix] = useState(settings.invoicePrefix || 'INV-2026');
  const [paperSize, setPaperSize] = useState<'A4' | 'Receipt'>(settings.paperSize || 'A4');
  const [showLogoOnInvoice, setShowLogoOnInvoice] = useState(settings.showLogoOnInvoice ?? true);
  const [showQrOnInvoice, setShowQrOnInvoice] = useState(settings.showQrOnInvoice ?? true);
  const [showBarcodeOnInvoice, setShowBarcodeOnInvoice] = useState(settings.showBarcodeOnInvoice ?? true);
  const [invoiceFooterMsg, setInvoiceFooterMsg] = useState(settings.invoiceFooterMsg || 'نشكركم لتعاملكم معنا.');
  const [invoiceColor, setInvoiceColor] = useState(settings.invoiceColor || '#0d9488');
  const [directPrintEnabled, setDirectPrintEnabled] = useState(settings.directPrintEnabled ?? false);

  // --- Tab 4: Taxes Settings States ---
  const [taxRate, setTaxRate] = useState(settings.taxRate ?? 15);
  const [taxTypes, setTaxTypes] = useState<string[]>(settings.taxTypes || ['ضريبة القيمة المضافة (VAT)']);
  const [salesTax, setSalesTax] = useState(settings.salesTax ?? 15);
  const [purchaseTax, setPurchaseTax] = useState(settings.purchaseTax ?? 15);
  const [taxExemptions, setTaxExemptions] = useState(settings.taxExemptions || '');

  // --- Tab 5: Backup Settings States ---
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(settings.autoBackupEnabled ?? true);
  const [backupPath, setBackupPath] = useState(settings.backupPath || 'التخزين السحابي الآمن (Google Cloud Storage)');
  const [keepLastXBackups, setKeepLastXBackups] = useState(settings.keepLastXBackups || 30);
  const [compressBackups, setCompressBackups] = useState(settings.compressBackups ?? true);

  // --- Tab 6: Security States ---
  const [username, setUsername] = useState(settings.username || 'admin');
  const [password, setPassword] = useState(settings.password || 'admin123');

  // --- Tab 7: Branding & Localization Additions ---
  const [appTitleAr, setAppTitleAr] = useState(settings.appTitleAr || 'ERP SANABEL');
  const [appSubtitleAr, setAppSubtitleAr] = useState(settings.appSubtitleAr || '');
  const [numberLocale, setNumberLocale] = useState<'ar' | 'en'>(settings.numberLocale || 'en');

  // --- Theme / Appearance States ---
  const [themeId, setThemeId] = useState<Required<SettingsType>['themeId']>(settings.themeId || 'gold');
  const [themePrimaryColor, setThemePrimaryColor] = useState(settings.themePrimaryColor || '#c5a880');
  const [themeSecondaryColor, setThemeSecondaryColor] = useState(settings.themeSecondaryColor || '#a4865d');

  // Keep local states in sync with props when settings changes
  useEffect(() => {
    setCompanyNameAr(settings.companyNameAr);
    setCompanyNameEn(settings.companyNameEn);
    setVatNumber(settings.vatNumber);
    setCommercialRegistration(settings.commercialRegistration || '');
    setBusinessActivity(settings.businessActivity || 'تقنية المعلومات والحلول البرمجية المتكاملة');
    setPhone(settings.phone || '');
    setPhone2(settings.phone2 || '');
    setEmail(settings.email || '');
    setWebsite(settings.website || '');
    setAddressAr(settings.addressAr);
    setAddressEn(settings.addressEn);
    setCountry(settings.country || 'المملكة العربية السعودية');
    setCity(settings.city || 'الرياض');
    setMainBranch(settings.mainBranch || 'الفرع الرئيسي - الرياض');
    setLogoImage(settings.logoImage || '');
    setCompanyStamp(settings.companyStamp || '');
    setLogoText(settings.logoText);
    setCurrency(settings.currency);
    setOtherCurrencies(settings.otherCurrencies || ['USD', 'AED']);
    setExchangeRateUSD(settings.exchangeRates?.['USD'] || 3.75);
    setExchangeRateAED(settings.exchangeRates?.['AED'] || 1.02);
    setExchangeRateEGP(settings.exchangeRates?.['EGP'] || 0.08);
    setDecimalPlaces(settings.decimalPlaces || 2);
    setLanguage(settings.language || 'ar');
    setDateFormat(settings.dateFormat || 'YYYY-MM-DD');
    setTimezone(settings.timezone || 'Asia/Riyadh');
    setFiscalYear(settings.fiscalYear || '2026');
    setFiscalYearStart(settings.fiscalYearStart || '2026-01-01');
    setFiscalYearEnd(settings.fiscalYearEnd || '2026-12-31');
    setFirstInvoiceNumber(settings.firstInvoiceNumber || '1001');
    setInvoicePrefix(settings.invoicePrefix || 'INV-2026');
    setPaperSize(settings.paperSize || 'A4');
    setShowLogoOnInvoice(settings.showLogoOnInvoice ?? true);
    setShowQrOnInvoice(settings.showQrOnInvoice ?? true);
    setShowBarcodeOnInvoice(settings.showBarcodeOnInvoice ?? true);
    setInvoiceFooterMsg(settings.invoiceFooterMsg || 'نشكركم لتعاملكم معنا.');
    setInvoiceColor(settings.invoiceColor || '#0d9488');
    setDirectPrintEnabled(settings.directPrintEnabled ?? false);
    setTaxRate(settings.taxRate ?? 15);
    setTaxTypes(settings.taxTypes || ['ضريبة القيمة المضافة (VAT)']);
    setSalesTax(settings.salesTax ?? 15);
    setPurchaseTax(settings.purchaseTax ?? 15);
    setTaxExemptions(settings.taxExemptions || '');
    setAutoBackupEnabled(settings.autoBackupEnabled ?? true);
    setBackupPath(settings.backupPath || 'التخزين السحابي الآمن (Google Cloud Storage)');
    setKeepLastXBackups(settings.keepLastXBackups || 30);
    setCompressBackups(settings.compressBackups ?? true);
    setUsername(settings.username || 'admin');
    setPassword(settings.password || 'admin123');
    setAppTitleAr(settings.appTitleAr || 'ERP SANABEL');
    setAppSubtitleAr(settings.appSubtitleAr || '');
    setNumberLocale(settings.numberLocale || 'en');
    setThemeId(settings.themeId || 'gold');
    setThemePrimaryColor(settings.themePrimaryColor || '#c5a880');
    setThemeSecondaryColor(settings.themeSecondaryColor || '#a4865d');
  }, [settings]);

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Stamp Upload
  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCompanyStamp(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedSettings: SettingsType = {
      companyNameAr,
      companyNameEn,
      vatNumber,
      commercialRegistration,
      addressAr,
      addressEn,
      logoText,
      currency,
      username,
      password,
      appTitleAr,
      appSubtitleAr,
      numberLocale,
      
      logoImage,
      companyStamp,
      businessActivity,
      phone,
      phone2,
      email,
      website,
      country,
      city,
      mainBranch,

      otherCurrencies,
      exchangeRates: {
        'USD': Number(exchangeRateUSD),
        'AED': Number(exchangeRateAED),
        'EGP': Number(exchangeRateEGP)
      },
      decimalPlaces: Number(decimalPlaces),
      language,
      dateFormat,
      timezone,
      fiscalYear,
      fiscalYearStart,
      fiscalYearEnd,

      firstInvoiceNumber,
      invoicePrefix,
      paperSize,
      showLogoOnInvoice,
      showQrOnInvoice,
      showBarcodeOnInvoice,
      invoiceFooterMsg,
      invoiceColor,
      directPrintEnabled,

      taxRate: Number(taxRate),
      taxTypes,
      salesTax: Number(salesTax),
      purchaseTax: Number(purchaseTax),
      taxExemptions,

      autoBackupEnabled,
      backupPath,
      keepLastXBackups: Number(keepLastXBackups),
      compressBackups,

      themeId,
      themePrimaryColor,
      themeSecondaryColor
    };

    onUpdateSettings(updatedSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleResetClick = () => {
    if (confirm("هل أنت متأكد من رغبتك في إعادة ضبط كامل بيانات النظام المالي والمحاسبي؟ سيتم حذف جميع الفواتير والمصروفات والأصناف والقيود الجديدة التي أدخلتها واستعادة البيانات الافتراضية للبرنامج.")) {
      onResetData();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950 font-sans">إعدادات نظام سنابل المحاسبي</h1>
          <p className="text-xs text-slate-500 font-sans mt-1">تهيئة البيانات الأساسية للمنشأة، الفوترة الإلكترونية (ZATCA)، الضرائب، والنسخ الاحتياطي التلقائي</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>حفظ جميع الإعدادات</span>
          </button>
        </div>
      </div>

      {/* Main Settings Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-px print:hidden">
        <button
          onClick={() => setActiveSubTab('company')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'company'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>بيانات المنشأة</span>
        </button>
        <button
          onClick={() => setActiveSubTab('general')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'general'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>الإعدادات العامة والعملات</span>
        </button>
        <button
          onClick={() => setActiveSubTab('invoice')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'invoice'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>تخصيص الفواتير والطباعة</span>
        </button>
        <button
          onClick={() => setActiveSubTab('tax')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'tax'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>الضرائب والإعفاءات</span>
        </button>
        <button
          onClick={() => setActiveSubTab('backup')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'backup'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>النسخ الاحتياطي والأرشفة</span>
        </button>
        <button
          onClick={() => setActiveSubTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'security'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>الأمان وصيانة البيانات</span>
        </button>
        <button
          onClick={() => setActiveSubTab('appearance')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold font-sans transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'appearance'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>مظهر النظام والواجهات</span>
        </button>
      </div>

      {isSaved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-2 animate-fade-in text-xs font-bold font-sans">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>تم ترحيل وحفظ جميع الإعدادات المحدثة بنجاح وتطبيقها على مستوى النظام!</span>
        </div>
      )}

      {/* Tab Contents Frame */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
        <form onSubmit={(e) => { e.preventDefault(); handleSave(e); }}>
          
          {/* TAB 1: Company Profile Info */}
          {activeSubTab === 'company' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>ملف تعريف المنشأة القانوني والتجاري</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">اسم الشركة الرسمي (عربي) *</label>
                  <input 
                    type="text" 
                    required 
                    value={companyNameAr} 
                    onChange={(e) => setCompanyNameAr(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">Company Name (English) *</label>
                  <input 
                    type="text" 
                    required 
                    value={companyNameEn} 
                    onChange={(e) => setCompanyNameEn(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الرقم الضريبي (VAT) - 15 رقمًا *</label>
                  <input 
                    type="text" 
                    required 
                    maxLength={15}
                    value={vatNumber} 
                    onChange={(e) => setVatNumber(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">رقم السجل التجاري (CR) *</label>
                  <input 
                    type="text" 
                    required 
                    maxLength={12}
                    value={commercialRegistration} 
                    onChange={(e) => setCommercialRegistration(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">النشاط التجاري الرئيسي *</label>
                  <input 
                    type="text" 
                    required 
                    value={businessActivity} 
                    onChange={(e) => setBusinessActivity(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الهاتف الأرضي</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+966 11 444 5555"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الجوال / هاتف ثانٍ</label>
                  <input 
                    type="text" 
                    value={phone2} 
                    onChange={(e) => setPhone2(e.target.value)}
                    placeholder="+966 50 111 2222"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@company.com"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الموقع الإلكتروني</label>
                  <input 
                    type="text" 
                    value={website} 
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="www.company.com"
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">العنوان الوطني والفرعي (عربي) *</label>
                  <input 
                    type="text" 
                    required 
                    value={addressAr} 
                    onChange={(e) => setAddressAr(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">National Address (English) *</label>
                  <input 
                    type="text" 
                    required 
                    value={addressEn} 
                    onChange={(e) => setAddressEn(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">الدولة</label>
                  <input 
                    type="text" 
                    value={country} 
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">المدينة</label>
                  <input 
                    type="text" 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">اسم الفرع الحالي</label>
                  <input 
                    type="text" 
                    value={mainBranch} 
                    onChange={(e) => setMainBranch(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              {/* Logo and Stamp Upload Simulation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                
                {/* Logo upload */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-800 font-sans">شعار الشركة (Logo Image)</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {logoImage ? (
                      <div className="relative w-20 h-20 bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-1 group">
                        <img src={logoImage} alt="Logo" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                        <button 
                          type="button"
                          onClick={() => setLogoImage('')}
                          className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-slate-200/50 border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400">
                        <Building className="w-6 h-6" />
                        <span className="text-[9px] font-sans mt-1">لا يوجد شعار</span>
                      </div>
                    )}
                    <div className="flex-1 space-y-1.5">
                      <label className="block text-3xs font-bold text-slate-500 font-sans">نص الشعار البديل</label>
                      <input 
                        type="text" 
                        value={logoText} 
                        onChange={(e) => setLogoText(e.target.value)}
                        className="w-full text-3xs text-slate-800 bg-white rounded-lg px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-emerald-500 transition-all font-sans"
                      />
                      <label className="inline-flex items-center gap-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-3xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all">
                        <Upload className="w-3.5 h-3.5" />
                        <span>تحميل شعار المنشأة</span>
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Stamp upload */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-800 font-sans">ختم الشركة (Company Stamp)</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {companyStamp ? (
                      <div className="relative w-20 h-20 bg-white border border-slate-200 rounded-full overflow-hidden flex items-center justify-center p-1 group">
                        <img src={companyStamp} alt="Stamp" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                        <button 
                          type="button"
                          onClick={() => setCompanyStamp('')}
                          className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-slate-200/50 border border-dashed border-slate-300 rounded-full flex flex-col items-center justify-center text-slate-400">
                        <Check className="w-6 h-6" />
                        <span className="text-[9px] font-sans mt-1">لا يوجد ختم</span>
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <p className="text-[10px] text-slate-500 font-sans">تحميل صورة ختم المنشأة المعتمد، يفضل بصيغة شفافة PNG لتظهر مدمجة أسفل فواتير المبيعات وعروض الأسعار.</p>
                      <label className="inline-flex items-center gap-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-3xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all">
                        <Upload className="w-3.5 h-3.5" />
                        <span>تحميل صورة الختم</span>
                        <input type="file" accept="image/*" onChange={handleStampUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: General & Localization */}
          {activeSubTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>الإعدادات العامة والعملات والمنطقة الزمنية</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">العملة الافتراضية للتقارير *</label>
                  <select 
                    value={currency} 
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="SAR">ريال سعودي (SAR)</option>
                    <option value="AED">درهم إماراتي (AED)</option>
                    <option value="EGP">جنيه مصري (EGP)</option>
                    <option value="KWD">دينار كويتي (KWD)</option>
                    <option value="OMR">ريال عماني (OMR)</option>
                    <option value="USD">دولار أمريكي (USD)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">عدد الخانات العشرية *</label>
                  <select 
                    value={decimalPlaces} 
                    onChange={(e) => setDecimalPlaces(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value={2}>خانتين عشريتين (0.00)</option>
                    <option value={3}>3 خانات عشرية (0.000)</option>
                    <option value={4}>4 خانات عشرية (0.0000)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">لغة واجهة النظام الافتراضية</label>
                  <select 
                    value={language} 
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="ar">اللغة العربية (Arabic)</option>
                    <option value="en">English (الإنجليزية)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">تنسيق عرض التاريخ</label>
                  <select 
                    value={dateFormat} 
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="YYYY-MM-DD">السنة-الشهر-اليوم (2026-06-29)</option>
                    <option value="DD/MM/YYYY">اليوم/الشهر/السنة (29/06/2026)</option>
                    <option value="MM/DD/YYYY">الشهر/اليوم/السنة (06/29/2026)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">المنطقة الزمنية (Timezone) *</label>
                  <select 
                    value={timezone} 
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono cursor-pointer"
                  >
                    <option value="Asia/Riyadh">توقيت الرياض - السعودية (GMT+3)</option>
                    <option value="Asia/Dubai">توقيت دبي - الإمارات (GMT+4)</option>
                    <option value="Africa/Cairo">توقيت القاهرة - مصر (GMT+2)</option>
                    <option value="Asia/Kuwait">توقيت الكويت - الكويت (GMT+3)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">السنة المالية الحالية</label>
                  <input 
                    type="text" 
                    value={fiscalYear} 
                    onChange={(e) => setFiscalYear(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">بداية السنة المالية *</label>
                  <input 
                    type="date" 
                    value={fiscalYearStart} 
                    onChange={(e) => setFiscalYearStart(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">نهاية السنة المالية *</label>
                  <input 
                    type="date" 
                    value={fiscalYearEnd} 
                    onChange={(e) => setFiscalYearEnd(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              {/* Custom Application Branding & Number Locale */}
              <div className="bg-amber-50/20 p-5 rounded-2xl border border-amber-200/60 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
                  <span className="text-xs font-black text-amber-800 font-sans">تخصيص هوية التطبيق وتنسيق الأرقام (App Title & Number Locale)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">اسم التطبيق الرئيسي</label>
                    <input 
                      type="text" 
                      value={appTitleAr} 
                      onChange={(e) => setAppTitleAr(e.target.value)}
                      placeholder="ERP SANABEL"
                      className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-amber-500 transition-all font-sans font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">الوصف والنظام الفرعي</label>
                    <input 
                      type="text" 
                      value={appSubtitleAr} 
                      onChange={(e) => setAppSubtitleAr(e.target.value)}
                      placeholder="أدخل تخصص أو وصف فرعي للشركة..."
                      className="w-full text-xs text-slate-800 bg-white rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-amber-500 transition-all font-sans font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-3xs font-bold text-slate-500 font-sans">لغة كتابة وتنسيق الأرقام</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNumberLocale('en')}
                        className={`py-2 text-3xs font-bold rounded-lg transition-all cursor-pointer ${
                          numberLocale === 'en' 
                            ? 'bg-slate-800 text-white shadow-xs' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        English Digits (123)
                      </button>
                      <button
                        type="button"
                        onClick={() => setNumberLocale('ar')}
                        className={`py-2 text-3xs font-bold rounded-lg transition-all cursor-pointer ${
                          numberLocale === 'ar' 
                            ? 'bg-amber-600 text-white shadow-xs' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        الأرقام العربية (١٢٣)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exchange Rates Grid */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-bold text-slate-800 font-sans">جدول العملات الإضافية وأسعار الصرف (إلى {currency})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-sans">الدولار الأمريكي (USD)</span>
                    <input 
                      type="number" 
                      step="0.0001"
                      value={exchangeRateUSD} 
                      onChange={(e) => setExchangeRateUSD(Number(e.target.value))}
                      className="w-24 text-xs text-slate-800 bg-slate-50 border border-slate-100 rounded-md px-2 py-1 text-center font-mono"
                    />
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-sans">الدرهم الإماراتي (AED)</span>
                    <input 
                      type="number" 
                      step="0.0001"
                      value={exchangeRateAED} 
                      onChange={(e) => setExchangeRateAED(Number(e.target.value))}
                      className="w-24 text-xs text-slate-800 bg-slate-50 border border-slate-100 rounded-md px-2 py-1 text-center font-mono"
                    />
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-sans">الجنيه المصري (EGP)</span>
                    <input 
                      type="number" 
                      step="0.0001"
                      value={exchangeRateEGP} 
                      onChange={(e) => setExchangeRateEGP(Number(e.target.value))}
                      className="w-24 text-xs text-slate-800 bg-slate-50 border border-slate-100 rounded-md px-2 py-1 text-center font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Invoice Settings */}
          {activeSubTab === 'invoice' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>تخصيص الفواتير، بادئة الترقيم والطباعة</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">أول رقم للفواتير الجديدة *</label>
                  <input 
                    type="text" 
                    value={firstInvoiceNumber} 
                    onChange={(e) => setFirstInvoiceNumber(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">بادئة الفواتير (Prefix) *</label>
                  <input 
                    type="text" 
                    value={invoicePrefix} 
                    onChange={(e) => setInvoicePrefix(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">حجم ورق الطباعة الافتراضي *</label>
                  <select 
                    value={paperSize} 
                    onChange={(e) => setPaperSize(e.target.value as 'A4' | 'Receipt')}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="A4">حجم كبير A4 (فواتير ضريبية مفصلة)</option>
                    <option value="Receipt">حجم إيصال الكاشير 80mm (فواتير مبسطة)</option>
                  </select>
                </div>
              </div>

              {/* Display checkboxes */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-all">
                  <input 
                    type="checkbox" 
                    checked={showLogoOnInvoice} 
                    onChange={(e) => setShowLogoOnInvoice(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-700 font-sans">إظهار شعار المنشأة بالفاتورة</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-all">
                  <input 
                    type="checkbox" 
                    checked={showQrOnInvoice} 
                    onChange={(e) => setShowQrOnInvoice(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-700 font-sans">توليد وإظهار QR Code (ZATCA)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-all">
                  <input 
                    type="checkbox" 
                    checked={showBarcodeOnInvoice} 
                    onChange={(e) => setShowBarcodeOnInvoice(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-700 font-sans">إظهار الباركود التسلسلي (Barcode)</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">لون سمة الفاتورة المميز (Invoice Theme Color)</label>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="color" 
                      value={invoiceColor} 
                      onChange={(e) => setInvoiceColor(e.target.value)}
                      className="w-12 h-10 border border-slate-200 rounded-xl cursor-pointer p-1"
                    />
                    <input 
                      type="text" 
                      value={invoiceColor} 
                      onChange={(e) => setInvoiceColor(e.target.value)}
                      className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 transition-all font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">تفعيل الطباعة المباشرة بالفاتورة</label>
                  <select 
                    value={directPrintEnabled ? "yes" : "no"} 
                    onChange={(e) => setDirectPrintEnabled(e.target.value === "yes")}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value="no">تعطيل (عرض نافذة الطباعة بعد مراجعة الفاتورة)</option>
                    <option value="yes">تمكين الطباعة السريعة بمجرد الحفظ والترحيل</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">رسالة تسويقية / ترحيبية أسفل الفاتورة</label>
                <textarea 
                  rows={3}
                  value={invoiceFooterMsg} 
                  onChange={(e) => setInvoiceFooterMsg(e.target.value)}
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl p-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans resize-none"
                />
              </div>

            </div>
          )}

          {/* TAB 4: Taxes Settings */}
          {activeSubTab === 'tax' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>إعدادات معدلات ونسب الضرائب المعتمدة</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">نسبة ضريبة القيمة المضافة الافتراضية (%) *</label>
                  <input 
                    type="number" 
                    value={taxRate} 
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">معدل ضريبة المبيعات الافتراضي (%) *</label>
                  <input 
                    type="number" 
                    value={salesTax} 
                    onChange={(e) => setSalesTax(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">معدل ضريبة المشتريات الافتراضي (%) *</label>
                  <input 
                    type="number" 
                    value={purchaseTax} 
                    onChange={(e) => setPurchaseTax(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-3xs font-bold text-slate-500 font-sans">حالات الإعفاء الضريبي والاستثناءات المعتمدة</label>
                <textarea 
                  rows={3}
                  value={taxExemptions} 
                  onChange={(e) => setTaxExemptions(e.target.value)}
                  placeholder="مثال: مبيعات التصدير الدولي، توريد الخدمات الطبية الحكومية، الخدمات التعليمية الأهلية للمواطنين..."
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl p-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans resize-none"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <h3 className="text-xs font-bold text-slate-800 font-sans">أنواع الضرائب النشطة بالنظام</h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {taxTypes.map((type, idx) => (
                    <span key={idx} className="bg-white border border-slate-200 text-slate-700 text-3xs font-bold px-2.5 py-1 rounded-lg">
                      {type}
                    </span>
                  ))}
                  <button 
                    type="button" 
                    onClick={() => {
                      const newType = prompt("أدخل اسم نوع الضريبة الجديد:");
                      if (newType) {
                        setTaxTypes([...taxTypes, newType]);
                      }
                    }}
                    className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-3xs font-bold px-2.5 py-1 rounded-lg transition-all"
                  >
                    + إضافة نوع ضريبة
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: Backup & Archiving */}
          {activeSubTab === 'backup' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>إعدادات النسخ الاحتياطي التلقائي والأرشفة السحابية</span>
              </h2>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-all">
                  <input 
                    type="checkbox" 
                    checked={autoBackupEnabled} 
                    onChange={(e) => setAutoBackupEnabled(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <div className="font-sans">
                    <span className="text-xs font-bold text-slate-800 block">تفعيل النسخ الاحتياطي التلقائي المبرمج</span>
                    <span className="text-[10px] text-slate-500 block">أخذ نسخة احتياطية مشفرة لقاعدة البيانات والقيود كل 12 ساعة تلقائياً</span>
                  </div>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-all">
                  <input 
                    type="checkbox" 
                    checked={compressBackups} 
                    onChange={(e) => setCompressBackups(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <div className="font-sans">
                    <span className="text-xs font-bold text-slate-800 block">ضغط ملفات النسخ الاحتياطي (ZIP compression)</span>
                    <span className="text-[10px] text-slate-500 block">ضغط البيانات لتوفير مساحة الاستضافة وتسريع الرفع السحابي</span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">مسار الحفظ الافتراضي (Backup Path)</label>
                  <input 
                    type="text" 
                    value={backupPath} 
                    onChange={(e) => setBackupPath(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">عدد النسخ المطلوب الاحتفاظ بها قبل الاستبدال</label>
                  <select 
                    value={keepLastXBackups} 
                    onChange={(e) => setKeepLastXBackups(Number(e.target.value))}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans cursor-pointer"
                  >
                    <option value={10}>الاحتفاظ بآخر 10 نسخ احتياطية فقط</option>
                    <option value={20}>الاحتفاظ بآخر 20 نسخة احتياطية</option>
                    <option value={30}>الاحتفاظ بآخر 30 نسخة احتياطية (موصى به)</option>
                    <option value={50}>الاحتفاظ بآخر 50 نسخة احتياطية</option>
                  </select>
                </div>
              </div>

              <div className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200/50 p-4 rounded-xl font-sans leading-relaxed">
                <strong>تنويه أمان البيانات:</strong> يتم تجميع وتشفير ملفات النسخ الاحتياطي بصيغة AES-256 قبل ترحيلها إلى التخزين السحابي المختار، لضمان أعلى مستويات الأمان والخصوصية لقيد حسابات وسجلات شركتكم.
              </div>

            </div>
          )}

          {/* TAB 6: Security & Maintenance */}
          {activeSubTab === 'security' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-600 rounded-full"></span>
                <span>الحماية وأوراق حوكمة البيانات</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">اسم مستخدم الحساب الرئيسي للبرنامج *</label>
                  <input 
                    type="text" 
                    required 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-3xs font-bold text-slate-500 font-sans">كلمة مرور النظام الرئيسية الجديدة *</label>
                  <input 
                    type="password" 
                    required 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-rose-800 font-sans">المنطقة الخطرة (Danger Zone)</h3>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5">العمليات التالية لا يمكن التراجع عنها وتؤثر بشكل فوري على كامل قاعدة البيانات المكتوبة في المتصفح.</p>
                </div>
                
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-rose-950 font-sans block">إعادة ضبط المصنع وتهيئة النظام كلياً</span>
                    <span className="text-[10px] text-rose-700 font-sans block">سيتم التخلص فوراً من جميع الفواتير والمصروفات والأرصدة المضافة واسترجاع عينة البيانات المحاسبية الأصلية.</span>
                  </div>
                  <button 
                    type="button"
                    onClick={handleResetClick}
                    className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs self-start sm:self-center"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>إعادة تهيئة قاعدة البيانات</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 7: Appearance & Styling Customization */}
          {activeSubTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-slate-900 font-sans border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                <span>المظهر الخارجي وتخصيص هوية ألوان النظام</span>
              </h2>

              <div>
                <p className="text-xs text-slate-500 font-sans">اختر أحد الواجهات المحضرة مسبقاً، أو خصص الألوان الأساسية يدوياً لتعكس طابع وهوية منشأتك على البرنامج بالكامل.</p>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { id: 'gold', name: 'الذهبي الملكي', desc: 'الافتراضي الفخم', primary: '#c5a880', secondary: '#a4865d', bg: '#08090e' },
                  { id: 'sapphire', name: 'الأزرق الكوني', desc: 'تقنية مذهلة', primary: '#3b82f6', secondary: '#1d4ed8', bg: '#030712' },
                  { id: 'emerald', name: 'الزمردي النقي', desc: 'راحة وجمال', primary: '#10b981', secondary: '#047857', bg: '#040807' },
                  { id: 'purple', name: 'الأرجواني الملكي', desc: 'فخامة مطلقة', primary: '#8b5cf6', secondary: '#6d28d9', bg: '#090514' },
                  { id: 'carbon', name: 'الرمادي المعدني', desc: 'بساطة وعملية', primary: '#94a3b8', secondary: '#475569', bg: '#0b0c10' },
                  { id: 'light', name: 'المظهر الفاتح المشرق', desc: 'وضوح فائق ومريح', primary: '#10b981', secondary: '#059669', bg: '#f8fafc' }
                ].map((preset) => {
                  const isSelected = themeId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setThemeId(preset.id as any);
                        setThemePrimaryColor(preset.primary);
                        setThemeSecondaryColor(preset.secondary);
                      }}
                      className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between h-[120px] ${
                        isSelected 
                          ? 'border-emerald-500 bg-emerald-950/20 shadow-md scale-[1.02]' 
                          : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-start w-full">
                        <span className="text-xs font-black font-sans text-slate-900 block">{preset.name}</span>
                        <div className="flex gap-1">
                          <span className="w-2.5 h-2.5 rounded-full block" style={{ backgroundColor: preset.primary }}></span>
                          <span className="w-2.5 h-2.5 rounded-full block" style={{ backgroundColor: preset.secondary }}></span>
                        </div>
                      </div>
                      <div className="w-full">
                        <span className="text-[10px] text-slate-400 font-sans block mt-1">{preset.desc}</span>
                        <div className="mt-2 w-full h-2 rounded-sm flex overflow-hidden border border-slate-200/20" style={{ backgroundColor: preset.bg }}>
                          <span className="h-full w-1/3 block" style={{ backgroundColor: preset.primary }}></span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Color Editor */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-800 font-sans mb-3 flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-amber-500" />
                  <span>محرر الألوان المخصص (تعديل وتصميم القالب)</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-sans mb-4">اضغط على مربعات الألوان لتحديد درجة اللون الدقيقة التي ترغب في تطبيقها على الواجهة.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-900 block font-sans">اللون الأساسي للأزرار والرموز</span>
                      <span className="text-[10px] text-slate-400 block font-sans">يستخدم للنصوص الهامة والأيقونات والحدود</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={themePrimaryColor} 
                        onChange={(e) => {
                          setThemePrimaryColor(e.target.value);
                        }}
                        className="w-10 h-10 p-0 rounded-lg cursor-pointer border border-slate-200/50 bg-transparent block"
                      />
                      <input 
                        type="text" 
                        value={themePrimaryColor} 
                        onChange={(e) => {
                          setThemePrimaryColor(e.target.value);
                        }}
                        className="w-20 text-center text-3xs font-mono bg-white border border-slate-100 rounded px-1.5 py-1 text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-900 block font-sans">اللون الثانوي وتدرجات القوائم</span>
                      <span className="text-[10px] text-slate-400 block font-sans">يتحكم في الطرف الآخر لتدرج أزرار القائمة الجانبية</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={themeSecondaryColor} 
                        onChange={(e) => {
                          setThemeSecondaryColor(e.target.value);
                        }}
                        className="w-10 h-10 p-0 rounded-lg cursor-pointer border border-slate-200/50 bg-transparent block"
                      />
                      <input 
                        type="text" 
                        value={themeSecondaryColor} 
                        onChange={(e) => {
                          setThemeSecondaryColor(e.target.value);
                        }}
                        className="w-20 text-center text-3xs font-mono bg-white border border-slate-100 rounded px-1.5 py-1 text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-emerald-50/50 border border-emerald-100/50 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-sans font-bold" style={{ background: `linear-gradient(135deg, ${themePrimaryColor} 0%, ${themeSecondaryColor} 100%)`, color: '#08090e' }}>
                    Aa
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 font-sans block">معاينة حية للمزيج اللوني المختار</span>
                    <span className="text-[10px] text-slate-400 font-sans block">سيتم تطبيق هذا التدرج الرائع فور ضغطك على زر حفظ الإعدادات بالأسفل أو بالأعلى.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Save Button Footer */}
          <div className="flex items-center gap-3 pt-6 border-t border-slate-100 mt-6 justify-end">
            <button 
              type="submit"
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer shadow-xs font-sans"
            >
              <Save className="w-4 h-4" />
              <span>حفظ التعديلات والتغييرات</span>
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
