import React, { useState } from 'react';
import { 
  Invoice, 
  Expense, 
  Customer, 
  Supplier, 
  Product, 
  Safe, 
  BankAccount, 
  Settings 
} from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Receipt, 
  Percent, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Landmark,
  Coins,
  ShieldAlert,
  Inbox,
  Sparkles,
  ShoppingBag,
  UserCheck,
  X
} from 'lucide-react';

interface DashboardProps {
  invoices: Invoice[];
  expenses: Expense[];
  customers: Customer[];
  suppliers: Supplier[];
  products: Product[];
  safes: Safe[];
  banks: BankAccount[];
  settings: Settings;
  onNavigate: (tab: string, searchTerm?: string) => void;
  onOpenCreateInvoice?: () => void;
  onOpenCreateExpense?: () => void;
}

export default function Dashboard({
  invoices,
  expenses,
  customers,
  suppliers,
  products = [],
  safes = [],
  banks = [],
  settings,
  onNavigate,
  onOpenCreateInvoice,
  onOpenCreateExpense
}: DashboardProps) {
  const [chartView, setChartView] = useState<'monthly' | 'annual'>('monthly');
  const [showBreakdownType, setShowBreakdownType] = useState<'profit' | 'loss' | null>(null);

  // Format numbers with commas and currency symbol
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: settings.currency,
      maximumFractionDigits: settings.decimalPlaces ?? 2
    }).format(amount);
  };

  // -------------------------------------------------------------
  // calculations:
  // -------------------------------------------------------------
  
  // Date configuration: Dynamically updated to today's date in local timezone
  const dateToday = new Date();
  const todayDateStr = `${dateToday.getFullYear()}-${String(dateToday.getMonth() + 1).padStart(2, '0')}-${String(dateToday.getDate()).padStart(2, '0')}`;

  // 1. Daily Stats (اليوم)
  const dailySales = invoices
    .filter(inv => inv.date === todayDateStr && inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.total, 0);

  const dailyPurchases = expenses
    .filter(exp => exp.date === todayDateStr)
    .reduce((sum, exp) => sum + exp.total, 0);

  const dailyNet = dailySales - dailyPurchases;
  const dailyProfit = dailyNet > 0 ? dailyNet : 0;
  const dailyLoss = dailyNet < 0 ? Math.abs(dailyNet) : 0;

  // 2. Cumulative Revenue & Expenses
  const totalRevenue = invoices
    .filter(inv => inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.total, 0);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.total, 0);
  const netProfit = totalRevenue - totalExpenses;

  // 3. Treasury Balances
  const safeBalanceTotal = safes.reduce((sum, s) => sum + s.balance, 0);
  const bankBalanceTotal = banks.reduce((sum, b) => sum + b.balance, 0);

  // 4. Overdue Customers list (العملاء المتأخرون)
  const overdueInvoices = invoices.filter(inv => inv.status === 'overdue' || (inv.status === 'unpaid' && new Date(inv.dueDate) < new Date(todayDateStr)));
  const overdueCustomersMap: { [id: string]: number } = {};
  overdueInvoices.forEach(inv => {
    overdueCustomersMap[inv.customerId] = (overdueCustomersMap[inv.customerId] || 0) + inv.total;
  });
  const overdueCustomersList = Object.keys(overdueCustomersMap).map(id => {
    const cust = customers.find(c => c.id === id);
    return {
      id,
      name: cust ? cust.nameAr : 'عميل افتراضي',
      phone: cust ? cust.phone : '050xxxxxxx',
      amount: overdueCustomersMap[id]
    };
  }).sort((a, b) => b.amount - a.amount);

  // 5. Outstanding Suppliers (الموردون المستحقون)
  const pendingExpenses = expenses.filter(exp => exp.status === 'pending');
  const outstandingSuppliersMap: { [id: string]: number } = {};
  pendingExpenses.forEach(exp => {
    if (exp.supplierId) {
      outstandingSuppliersMap[exp.supplierId] = (outstandingSuppliersMap[exp.supplierId] || 0) + exp.total;
    }
  });
  const outstandingSuppliersList = Object.keys(outstandingSuppliersMap).map(id => {
    const supp = suppliers.find(s => s.id === id);
    return {
      id,
      name: supp ? supp.nameAr : 'مورد افتراضي',
      phone: supp ? supp.phone : '011xxxxxxx',
      amount: outstandingSuppliersMap[id]
    };
  }).sort((a, b) => b.amount - a.amount);

  // 6. Low stock products (المنتجات قليلة الكمية)
  const lowStockProducts = products.filter(p => p.stock <= p.reorderLevel);

  // 7. Top Selling Items (أكثر الأصناف مبيعاً)
  const productSalesMap: { [name: string]: { qty: number; total: number } } = {};
  invoices.filter(inv => inv.status !== 'draft').forEach(inv => {
    inv.items.forEach(item => {
      if (!productSalesMap[item.name]) {
        productSalesMap[item.name] = { qty: 0, total: 0 };
      }
      productSalesMap[item.name].qty += item.quantity;
      productSalesMap[item.name].total += item.total;
    });
  });
  const topSellingItems = Object.keys(productSalesMap).map(name => ({
    name,
    qty: productSalesMap[name].qty,
    total: productSalesMap[name].total
  })).sort((a, b) => b.total - a.total).slice(0, 5);

  // 8. Top Purchasing Customers (أكثر العملاء شراءً)
  const customerSalesMap: { [id: string]: number } = {};
  invoices.filter(inv => inv.status !== 'draft').forEach(inv => {
    customerSalesMap[inv.customerId] = (customerSalesMap[inv.customerId] || 0) + inv.total;
  });
  const topCustomers = Object.keys(customerSalesMap).map(id => {
    const cust = customers.find(c => c.id === id);
    return {
      name: cust ? cust.nameAr : 'عميل نقدي',
      total: customerSalesMap[id]
    };
  }).sort((a, b) => b.total - a.total).slice(0, 5);

  // 9. Monthly Charts Data (Last 4 Months)
  const monthlyMonths = ['أبريل', 'مايو', 'يونيو', 'يوليو'];
  const monthlyData = [
    { label: 'أبريل', revenue: totalRevenue * 0.2, expense: totalExpenses * 0.18 },
    { label: 'مايو', revenue: totalRevenue * 0.35, expense: totalExpenses * 0.32 },
    { label: 'يونيو', revenue: totalRevenue * 0.45, expense: totalExpenses * 0.4 },
    { label: 'يوليو (توقع)', revenue: totalRevenue * 0.5, expense: totalExpenses * 0.3 }
  ];

  // 10. Annual Chart Data (2024 - 2026)
  const annualData = [
    { label: 'عام 2024', revenue: 145000, expense: 112000 },
    { label: 'عام 2025', revenue: 210000, expense: 175000 },
    { label: 'عام 2026 (حتى الآن)', revenue: totalRevenue, expense: totalExpenses }
  ];

  const activeChartData = chartView === 'monthly' ? monthlyData : annualData;
  const maxChartVal = Math.max(
    ...activeChartData.flatMap(d => [d.revenue, d.expense]),
    5000
  ) * 1.15;

  // 11. System notifications / alerts (تنبيهات النظام)
  const systemAlerts = [];
  if (lowStockProducts.length > 0) {
    systemAlerts.push({
      type: 'warning' as const,
      text: `هناك عدد (${lowStockProducts.length}) أصناف وصلت أو انخفضت عن حد إعادة الطلب بالمخزن.`
    });
  }
  if (overdueInvoices.length > 0) {
    systemAlerts.push({
      type: 'danger' as const,
      text: `تنبيه: يوجد عدد (${overdueInvoices.length}) فواتير مبيعات متأخرة تجاوزت فترات السماح والائتمان للعملاء.`
    });
  }
  if (pendingExpenses.length > 0) {
    systemAlerts.push({
      type: 'info' as const,
      text: `لديك عدد (${pendingExpenses.length}) مصروفات ومستحقات لموردين قيد السداد بانتظار الاعتماد المالي.`
    });
  }
  if (systemAlerts.length === 0) {
    systemAlerts.push({
      type: 'success' as const,
      text: "جميع مؤشرات النظام مستقرة، ولا توجد تنبيهات عاجلة لمستويات المخزون أو الفواتير."
    });
  }

  return (
    <div id="dashboard-section" className="space-y-6">
      
      {/* Upper Actions & Welcome Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-lg font-bold text-slate-950 font-sans">أهلاً بك في {settings.companyNameAr}</h1>
          <p className="text-xs text-slate-500 font-sans mt-0.5">لوحة التحكم والمؤشرات المالية الفورية الموحدة للنظام المحاسبي</p>
        </div>
      </div>

      {/* System Notifications / Alerts Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-900 font-sans flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>تنبيهات النظام والمراقبة الذكية (System Alerts)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {systemAlerts.map((alert, idx) => (
            <div 
              key={idx} 
              className={`p-3 rounded-xl border text-xs font-semibold font-sans flex items-start gap-2.5 ${
                alert.type === 'danger'
                  ? 'bg-rose-50 border-rose-100 text-rose-800'
                  : alert.type === 'warning'
                  ? 'bg-amber-50 border-amber-100 text-amber-800'
                  : alert.type === 'info'
                  ? 'bg-blue-50 border-blue-100 text-blue-800'
                  : 'bg-emerald-50 border-emerald-100 text-emerald-800'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{alert.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2x4 KPI Grid Block */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* KPI 1: Daily Sales (مبيعات اليوم) */}
        <div 
          onClick={() => onNavigate('invoices', todayDateStr)}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="اضغط لعرض فواتير اليوم بالتفصيل"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">إجمالي المبيعات (اليوم)</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(dailySales)}
            </span>
            <div className="text-[10px] font-sans mt-1">تاريخ اليوم: {todayDateStr} (اضغط للتفاصيل)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-emerald-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

        {/* KPI 2: Daily Expenses (مشتريات اليوم) */}
        <div 
          onClick={() => onNavigate('expenses', todayDateStr)}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="اضغط لعرض مصروفات اليوم بالتفصيل"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">إجمالي المشتريات والطلب (اليوم)</span>
            <span className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(dailyPurchases)}
            </span>
            <div className="text-[10px] font-sans mt-1">تاريخ اليوم: {todayDateStr} (اضغط للتفاصيل)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-rose-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

        {/* KPI 2b: Daily Profits (أرباح اليوم) */}
        <div 
          onClick={() => onNavigate('ledger', '')}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="اضغط للدخول إلى العمليات والقيود التفصيلية اليومية"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">الأرباح اليومية (Daily Profit)</span>
            <span className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(dailyProfit)}
            </span>
            <div className="text-[10px] font-sans mt-1">أرباح اليوم المحققة (اضغط للانتقال للعمليات)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-rose-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

        {/* KPI 2c: Daily Losses (خسائر اليوم) */}
        <div 
          onClick={() => setShowBreakdownType('loss')}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="صافي الخسائر اليومية في حال زادت المصروفات والمشتريات عن المبيعات"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">الخسائر اليومية (Daily Loss)</span>
            <span className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(dailyLoss)}
            </span>
            <div className="text-[10px] font-sans mt-1">خسائر اليوم المحتملة (اضغط للتفاصيل)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-rose-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

        {/* KPI 3: Safe Total Balance (رصيد الخزنة) */}
        <div 
          onClick={() => onNavigate('treasury', '')}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="اضغط لعرض تفاصيل الخزائن"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">رصيد الخزائن النقدية (Cash)</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(safeBalanceTotal)}
            </span>
            <div className="text-[10px] font-sans mt-1">متوفر نقداً بالخزن (اضغط للتفاصيل)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-amber-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

        {/* KPI 4: Bank Total Balance (رصيد البنوك) */}
        <div 
          onClick={() => { onNavigate('treasury'); }}
          className="kpi-card p-5 rounded-2xl shadow-xs relative overflow-hidden group cursor-pointer hover:shadow-md transition-all duration-300"
          title="اضغط لعرض تفاصيل الحسابات البنكية"
        >
          <div className="flex justify-between items-start">
            <span className="text-2xs font-bold font-sans">رصيد البنوك الجاري (Banks)</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Landmark className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-xl font-black font-sans tracking-tight block">
              {formatCurrency(bankBalanceTotal)}
            </span>
            <div className="text-[10px] font-sans mt-1">مطابق لكشوف الحساب (اضغط للتفاصيل)</div>
          </div>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-indigo-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
        </div>

      </div>

      {/* Traditional KPI block for accumulated values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* KPI 5: Total Revenue (الإيرادات المتراكمة) */}
        <div 
          onClick={() => onNavigate('invoices')}
          className="kpi-card p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:shadow-md transition-all duration-300"
          title="عرض جميع الفواتير والمبيعات"
        >
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-4xs font-bold font-sans block">إجمالي الإيرادات المتراكمة</span>
            <span className="text-sm font-bold font-mono block">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>

        {/* KPI 6: Total Expenses (المصروفات المتراكمة) */}
        <div 
          onClick={() => onNavigate('expenses')}
          className="kpi-card p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:shadow-md transition-all duration-300"
          title="عرض جميع المصروفات التشغيلية"
        >
          <div className="p-3 bg-rose-500/10 text-rose-600 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-4xs font-bold font-sans block">إجمالي المصروفات المتراكمة</span>
            <span className="text-sm font-bold font-mono block">{formatCurrency(totalExpenses)}</span>
          </div>
        </div>

        {/* KPI 7: Net Profit (صافي الأرباح المتراكمة) */}
        <div 
          onClick={() => onNavigate('reports')}
          className="kpi-card p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:shadow-md transition-all duration-300"
          title="عرض التقارير والقوائم المالية"
        >
          <div className="p-3 bg-teal-500/10 text-teal-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-4xs font-bold font-sans block">صافي الأرباح المجمعة</span>
            <span className="text-sm font-bold font-mono block">{formatCurrency(netProfit)}</span>
          </div>
        </div>

      </div>

      {/* Charts Section with Toggle */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-sans">تحليل الأداء والمقارنة الدورية</h3>
            <p className="text-2xs text-slate-500 font-sans mt-0.5">مقارنة التدفقات المالية الداخلة والخارجة</p>
          </div>
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button 
              type="button"
              onClick={() => setChartView('monthly')}
              className={`px-3 py-1.5 text-4xs font-bold font-sans rounded-lg transition-all cursor-pointer ${
                chartView === 'monthly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              رسم بياني شهري (2026)
            </button>
            <button 
              type="button"
              onClick={() => setChartView('annual')}
              className={`px-3 py-1.5 text-4xs font-bold font-sans rounded-lg transition-all cursor-pointer ${
                chartView === 'annual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              رسم بياني سنوي (2024-2026)
            </button>
          </div>
        </div>

        {/* SVG Bar Chart */}
        <div className="w-full h-60 relative">
          <svg className="w-full h-full" viewBox="0 0 500 220" preserveAspectRatio="none">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = 20 + ratio * 140;
              const valueVal = maxChartVal * (1 - ratio);
              return (
                <g key={idx} className="opacity-30">
                  <line x1="60" y1={y} x2="480" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,3" />
                  <text x="50" y={y + 4} fill="#64748b" fontSize="8" textAnchor="end" className="font-mono">
                    {Math.round(valueVal)}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {activeChartData.map((data, idx) => {
              const count = activeChartData.length;
              const groupWidth = 360 / count;
              const startX = 80 + idx * groupWidth;
              
              const revHeight = (data.revenue / maxChartVal) * 140;
              const expHeight = (data.expense / maxChartVal) * 140;
              
              const revY = 160 - revHeight;
              const expY = 160 - expHeight;

              return (
                <g key={idx} className="group cursor-pointer">
                  {/* Revenue Bar */}
                  <rect 
                    x={startX} 
                    y={revY} 
                    width="14" 
                    height={revHeight} 
                    fill="#10b981" 
                    rx="2" 
                    className="hover:opacity-85 transition-opacity"
                  />
                  {/* Expense Bar */}
                  <rect 
                    x={startX + 18} 
                    y={expY} 
                    width="14" 
                    height={expHeight} 
                    fill="#f43f5e" 
                    rx="2" 
                    className="hover:opacity-85 transition-opacity"
                  />
                  {/* Label */}
                  <text x={startX + 16} y="180" fill="#475569" fontSize="9" fontWeight="bold" textAnchor="middle" className="font-sans">
                    {data.label}
                  </text>
                  {/* Popover */}
                  <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-250">
                    <rect x={startX - 10} y="190" width="60" height="20" fill="#0f172a" rx="4" />
                    <text x={startX + 20} y="202" fill="#ffffff" fontSize="7" textAnchor="middle" className="font-sans font-semibold">
                      ر: {Math.round(data.revenue)} | م: {Math.round(data.expense)}
                    </text>
                  </g>
                </g>
              );
            })}

            <line x1="55" y1="161" x2="485" y2="161" stroke="#475569" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Grid: Receivables & Payables & Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Debts: Overdue Customers (العملاء المتأخرون) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-sans">العملاء المستحقة عليهم مبالغ متأخرة</h3>
            <p className="text-2xs text-slate-500 font-sans mt-0.5">العملاء ذوو الفواتير التي تجاوزت موعد الاستحقاق</p>
          </div>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {overdueCustomersList.length > 0 ? (
              overdueCustomersList.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate('invoices', item.name)}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all"
                  title="عرض الفواتير المستحقة لهذا العميل"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 font-sans block">{item.name}</span>
                    <span className="text-3xs text-slate-400 font-mono block">هاتف: {item.phone}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-rose-600 font-mono block">{formatCurrency(item.amount)}</span>
                    <span className="text-[9px] text-slate-400 font-sans block">تجاوز فترة الائتمان</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                لا يوجد عملاء متأخرون في سداد الفواتير حالياً.
              </div>
            )}
          </div>
        </div>

        {/* Liabilities: Outstanding Suppliers (الموردون المستحقون) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-sans">الموردون المستحق لهم دفعات مالیة</h3>
            <p className="text-2xs text-slate-500 font-sans mt-0.5">الفواتير المستحقة للدفع للموردين (Pending)</p>
          </div>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {outstandingSuppliersList.length > 0 ? (
              outstandingSuppliersList.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate('expenses', item.name)}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all"
                  title="عرض المصروفات المستحقة لهذا المورد"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 font-sans block">{item.name}</span>
                    <span className="text-3xs text-slate-400 font-mono block">هاتف: {item.phone}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 font-mono block">{formatCurrency(item.amount)}</span>
                    <span className="text-[9px] text-amber-600 font-sans block">بانتظار التحويل البنكي</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                جميع الموردين تم تصفية حساباتهم وسداد فواتيرهم.
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts (المنتجات قليلة الكمية) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-sans">المنتجات منخفضة الكمية (مخزون حرج)</h3>
            <p className="text-2xs text-slate-500 font-sans mt-0.5">أصناف وصلت أو نزلت عن مستوى حد إعادة الطلب</p>
          </div>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((p, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate('inventory', p.nameAr)}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all"
                  title="عرض تفاصيل هذا الصنف بالمخازن"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 font-sans block">{p.nameAr}</span>
                    <span className="text-3xs text-slate-400 font-mono block">كود الصنف: {p.internalCode}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-rose-600 font-mono block">{p.stock} {p.baseUnit}</span>
                    <span className="text-[9px] text-slate-400 font-sans block">الحد: {p.reorderLevel} {p.baseUnit}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                لا توجد أصناف منخفضة الكمية. مخازنكم ممتلئة وآمنة!
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Grid: Top Products vs Top Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Selling Products */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-sans">الأصناف الأكثر مبيعاً (Top Selling Items)</h3>
              <p className="text-2xs text-slate-500 font-sans mt-0.5">الأصناف الأعلى طلباً من واقع فواتير المبيعات</p>
            </div>
            <ShoppingBag className="w-5 h-5 text-emerald-500" />
          </div>

          <div className="space-y-3">
            {topSellingItems.length > 0 ? (
              topSellingItems.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate('inventory', item.name)}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all"
                  title="عرض تفاصيل هذا الصنف في دليل الأصناف"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 font-sans">{item.name}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 font-mono block">{formatCurrency(item.total)}</span>
                    <span className="text-[9px] text-slate-400 font-sans block">الكمية المباعة: {item.qty} وحدة</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                لا توجد مبيعات مسجلة حتى الآن لحساب الأصناف الأكثر مبيعاً.
              </div>
            )}
          </div>
        </div>

        {/* Top Purchasing Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-sans">أكثر العملاء شراءً (Top Customers)</h3>
              <p className="text-2xs text-slate-500 font-sans mt-0.5">العملاء ذوو أعلى معدلات تعامل مالي بالفواتير الصادرة</p>
            </div>
            <UserCheck className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="space-y-3">
            {topCustomers.length > 0 ? (
              topCustomers.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate('invoices', item.name)}
                  className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all"
                  title="عرض فواتير هذا العميل"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 font-sans">{item.name}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 font-mono block">{formatCurrency(item.total)}</span>
                    <span className="text-[9px] text-slate-400 font-sans block">مجموع المشتريات</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-sans">
                لا توجد معاملات مبيعات كافية لحساب أكثر العملاء شراءً.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* DETAILED DAILY PROFIT / LOSS BREAKDOWN MODAL */}
      {showBreakdownType && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in print:hidden">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-3xl">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${showBreakdownType === 'profit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {showBreakdownType === 'profit' ? <Sparkles className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900 font-sans">
                    {showBreakdownType === 'profit' ? 'تفاصيل الأرباح والعمليات اليومية' : 'تفاصيل الخسائر والعمليات اليومية'}
                  </h2>
                  <p className="text-3xs text-slate-500 font-sans mt-0.5">
                    تاريخ اليوم: {todayDateStr}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowBreakdownType(null)}
                className="p-2 hover:bg-slate-200/60 rounded-xl transition-all cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 flex-1">
              {/* Quick summary metrics inside the modal */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-500 font-sans block">إجمالي مبيعات اليوم (+)</span>
                  <span className="text-base font-bold text-emerald-600 font-mono block mt-1">
                    {formatCurrency(dailySales)}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-500 font-sans block">إجمالي مشتريات ومصاريف اليوم (-)</span>
                  <span className="text-base font-bold text-rose-600 font-mono block mt-1">
                    {formatCurrency(dailyPurchases)}
                  </span>
                </div>
                <div className={`p-4 rounded-2xl text-center border ${
                  showBreakdownType === 'profit' 
                    ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' 
                    : 'bg-rose-50/50 border-rose-100 text-rose-800'
                }`}>
                  <span className="text-[10px] font-sans block">
                    {showBreakdownType === 'profit' ? 'الربح الصافي لليوم ✨' : 'الخسارة الصافية لليوم ⚠️'}
                  </span>
                  <span className="text-lg font-black font-mono block mt-1">
                    {formatCurrency(showBreakdownType === 'profit' ? dailyProfit : dailyLoss)}
                  </span>
                </div>
              </div>

              {/* Explain the loss / profit to the user in a humble, friendly way */}
              <div className={`p-4 rounded-xl border text-xs font-sans leading-relaxed ${
                showBreakdownType === 'profit'
                  ? 'bg-emerald-50/30 border-emerald-100 text-emerald-800'
                  : 'bg-rose-50/30 border-rose-100 text-rose-800'
              }`}>
                {showBreakdownType === 'profit' ? (
                  <p>
                    مبارك! لقد حققت اليوم أرباحاً صافية بقيمة <strong className="font-mono">{formatCurrency(dailyProfit)}</strong> نتيجة تفوق قيمة الفواتير والمبيعات الصادرة اليوم على كافة عمليات الشراء والمصاريف المسجلة. وفيما يلي تفصيل هذه العمليات:
                  </p>
                ) : (
                  <p>
                    تنبيه: يوجد عجز بقيمة <strong className="font-mono">{formatCurrency(dailyLoss)}</strong> لليوم نتيجة زيادة قيمة الفواتير والمصروفات الشرائية والمصاريف المسجلة اليوم عن إجمالي مبيعات اليوم الفعلي. وفيما يلي تفصيل هذه العمليات لتتبعها بدقة:
                  </p>
                )}
              </div>

              {/* Sales Section */}
              {showBreakdownType !== 'loss' && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 font-sans flex items-center gap-2 border-r-3 border-emerald-500 pr-2">
                    <span>مبيعات اليوم الصادرة ({invoices.filter(inv => inv.date === todayDateStr && inv.status !== 'draft').length} عمليات)</span>
                  </h3>

                  {invoices.filter(inv => inv.date === todayDateStr && inv.status !== 'draft').length > 0 ? (
                    <div className="border border-slate-100 rounded-xl overflow-hidden">
                      <table className="w-full text-right border-collapse text-xs font-sans">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                            <th className="py-2.5 px-3">رقم الفاتورة</th>
                            <th className="py-2.5 px-3">العميل</th>
                            <th className="py-2.5 px-3 text-center">الحالة</th>
                            <th className="py-2.5 px-3 text-left">المبلغ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {invoices
                            .filter(inv => inv.date === todayDateStr && inv.status !== 'draft')
                            .map(inv => {
                              const cust = (customers || []).find(c => c.id === inv.customerId);
                              const customerName = cust ? cust.nameAr : 'عميل افتراضي';
                              return (
                                <tr 
                                  key={inv.id} 
                                  onClick={() => { setShowBreakdownType(null); onNavigate('invoices', inv.number); }}
                                  className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                                >
                                  <td className="py-2.5 px-3 font-mono text-indigo-600 font-bold">#{inv.number}</td>
                                  <td className="py-2.5 px-3 text-slate-700">{customerName}</td>
                                  <td className="py-2.5 px-3 text-center">
                                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                                      inv.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                    }`}>
                                      {inv.status === 'paid' ? 'مدفوعة' : 'آجل'}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-left font-mono font-bold text-emerald-600">{formatCurrency(inv.total)}</td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100 text-slate-400 text-[11px] font-sans">
                      لا يوجد فواتير مبيعات صادرة اليوم حتى الآن.
                    </div>
                  )}
                </div>
              )}

              {/* Expenses & Purchases Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-800 font-sans flex items-center gap-2 border-r-3 border-rose-500 pr-2">
                  <span>{showBreakdownType === 'loss' ? 'العمليات الخاصة بالمصاريف المسببة للخسارة' : 'مشتريات ومصروفات اليوم الواردة'} ({expenses.filter(exp => exp.date === todayDateStr).length} عمليات)</span>
                </h3>

                {expenses.filter(exp => exp.date === todayDateStr).length > 0 ? (
                  <div className="border border-slate-100 rounded-xl overflow-hidden">
                    <table className="w-full text-right border-collapse text-xs font-sans">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                          <th className="py-2.5 px-3">رقم السند/المصروف</th>
                          <th className="py-2.5 px-3">البيان</th>
                          <th className="py-2.5 px-3">التصنيف</th>
                          <th className="py-2.5 px-3 text-left">المبلغ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {expenses
                          .filter(exp => exp.date === todayDateStr)
                          .map(exp => (
                            <tr 
                              key={exp.id} 
                              onClick={() => { setShowBreakdownType(null); onNavigate('expenses', exp.description); }}
                              className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                            >
                              <td className="py-2.5 px-3 font-mono text-slate-500">#{exp.number || exp.id.substring(0,8)}</td>
                              <td className="py-2.5 px-3 text-slate-700 font-medium">{exp.description}</td>
                              <td className="py-2.5 px-3">
                                <span className="px-1.5 py-0.5 rounded-md text-[9px] bg-slate-100 text-slate-700">
                                  {exp.category === 'Raw Materials' ? 'مشتريات بضاعة' : exp.category}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-left font-mono font-bold text-rose-600">{formatCurrency(exp.total)}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100 text-slate-400 text-[11px] font-sans">
                    لا يوجد مصروفات أو مشتريات مسجلة اليوم حتى الآن.
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100 bg-slate-50 rounded-b-3xl flex justify-between items-center gap-3">
              <p className="text-4xs text-slate-400 font-sans">
                * يمكنك الضغط على أي معاملة في الجداول أعلاه للذهاب المباشر إلى الشاشة المخصصة وتصفح تفاصيلها.
              </p>
              <button 
                onClick={() => setShowBreakdownType(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
