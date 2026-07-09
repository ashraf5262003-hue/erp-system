import React, { useState } from 'react';
import { 
  Boxes, 
  Plus, 
  Search, 
  ArrowLeftRight, 
  Warehouse as WhIcon, 
  FileCheck, 
  AlertTriangle,
  Barcode,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingDown,
  ChevronDown,
  X,
  Edit2,
  Trash2,
  Printer
} from 'lucide-react';
import { Product, Warehouse, WarehouseTransfer, Settings as SettingsType, Invoice, PurchaseInvoice } from '../types';

interface InventoryProps {
  products: Product[];
  warehouses: Warehouse[];
  transfers: WarehouseTransfer[];
  settings: SettingsType;
  invoices: Invoice[];
  purchaseInvoices: PurchaseInvoice[];
  onAddProduct: (prod: Product) => void;
  onAddWarehouse: (wh: Warehouse) => void;
  onAddTransfer: (transfer: WarehouseTransfer) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  onUpdateProduct?: (prodId: string, updatedFields: Partial<Product>) => void;
  onDeleteProduct?: (prodId: string) => void;
  initialSearchTerm?: string;
  initialSubTab?: 'items' | 'warehouses' | 'transfers' | 'audit';
}

export default function Inventory({
  products,
  warehouses,
  transfers,
  settings,
  invoices,
  purchaseInvoices,
  onAddProduct,
  onAddWarehouse,
  onAddTransfer,
  onUpdateStock,
  onUpdateProduct,
  onDeleteProduct,
  initialSearchTerm = '',
  initialSubTab = 'items'
}: InventoryProps) {
  const [activeSubTab, setActiveSubTab] = useState<'items' | 'warehouses' | 'transfers' | 'audit'>('items');
  const [searchTerm, setSearchTerm] = useState('');

  React.useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSearchTerm, initialSubTab]);

  // Modals
  const [showItemModal, setShowItemModal] = useState(false);
  const [showWhModal, setShowWhModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showAdjModal, setShowAdjModal] = useState(false);

  // New Item form state
  const [barcode, setBarcode] = useState('');
  const [internalCode, setInternalCode] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [baseUnit, setBaseUnit] = useState('حبة');
  const [category, setCategory] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [countryOfOrigin, setCountryOfOrigin] = useState('');
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [salePrice1, setSalePrice1] = useState(0); // wholesale
  const [salePrice2, setSalePrice2] = useState(0); // retail
  const [reorderLevel, setReorderLevel] = useState(5);
  const [initialStock, setInitialStock] = useState(10);
  const [expiryDate, setExpiryDate] = useState('');
  const [batchNo, setBatchNo] = useState('');

  // New Warehouse form state
  const [whNameAr, setWhNameAr] = useState('');
  const [whNameEn, setWhNameEn] = useState('');
  const [whLocation, setWhLocation] = useState('');
  const [whManager, setWhManager] = useState('');

  // New Transfer form state
  const [transFromWh, setTransFromWh] = useState('');
  const [transToWh, setTransToWh] = useState('');
  const [transProdId, setTransProdId] = useState('');
  const [transQty, setTransQty] = useState(1);

  // Adjustment form state
  const [adjProdId, setAdjProdId] = useState('');
  const [adjNewStock, setAdjNewStock] = useState(0);

  // Item Movement states
  const [selectedMovementProduct, setSelectedMovementProduct] = useState<Product | null>(null);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [movementStartDate, setMovementStartDate] = useState('');
  const [movementEndDate, setMovementEndDate] = useState('');

  // Product Editing and Deletion states & functions
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEditProduct, setSelectedEditProduct] = useState<Product | null>(null);
  const [editBarcode, setEditBarcode] = useState('');
  const [editInternalCode, setEditInternalCode] = useState('');
  const [editNameAr, setEditNameAr] = useState('');
  const [editNameEn, setEditNameEn] = useState('');
  const [editBaseUnit, setEditBaseUnit] = useState('حبة');
  const [editCategory, setEditCategory] = useState('');
  const [editPurchasePrice, setEditPurchasePrice] = useState(0);
  const [editSalePrice1, setEditSalePrice1] = useState(0);
  const [editSalePrice2, setEditSalePrice2] = useState(0);
  const [editReorderLevel, setEditReorderLevel] = useState(5);
  const [editExpiryDate, setEditExpiryDate] = useState('');

  const handleOpenEditModal = (p: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEditProduct(p);
    setEditBarcode(p.barcode || '');
    setEditInternalCode(p.internalCode || '');
    setEditNameAr(p.nameAr || '');
    setEditNameEn(p.nameEn || '');
    setEditBaseUnit(p.baseUnit || 'حبة');
    setEditCategory(p.category || '');
    setEditPurchasePrice(p.purchasePrice || 0);
    setEditSalePrice1(p.salePrice1 || 0);
    setEditSalePrice2(p.salePrice2 || 0);
    setEditReorderLevel(p.reorderLevel || 5);
    setEditExpiryDate(p.expiryDate || '');
    setShowEditModal(true);
  };

  const handleUpdateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditProduct || !onUpdateProduct) return;

    onUpdateProduct(selectedEditProduct.id, {
      barcode: editBarcode,
      internalCode: editInternalCode,
      nameAr: editNameAr,
      nameEn: editNameEn,
      baseUnit: editBaseUnit,
      category: editCategory,
      purchasePrice: editPurchasePrice,
      salePrice1: editSalePrice1,
      salePrice2: editSalePrice2,
      reorderLevel: editReorderLevel,
      expiryDate: editExpiryDate
    });

    setShowEditModal(false);
    setSelectedEditProduct(null);
  };

  const handleDeleteProductSubmit = (prodId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDeleteProduct) return;
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا الصنف نهائياً من دليل المستودعات؟')) {
      onDeleteProduct(prodId);
    }
  };

  const getMovementList = (p: Product | null) => {
    if (!p) return [];
    const list: any[] = [];

    // 1. Sales
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (item.id === p.id || item.name === p.nameAr) {
          list.push({
            id: `sale-${inv.id}-${item.id}`,
            date: inv.date,
            refNo: inv.number,
            type: 'sale',
            typeName: 'فاتورة مبيعات',
            qty: -item.quantity,
            price: item.price,
            details: `بيع للعميل`
          });
        }
      });
    });

    // 2. Purchases
    purchaseInvoices.forEach(pinv => {
      pinv.items.forEach(item => {
        if (item.id === p.id || item.name === p.nameAr) {
          list.push({
            id: `purchase-${pinv.id}-${item.id}`,
            date: pinv.date,
            refNo: pinv.number,
            type: 'purchase',
            typeName: 'فاتورة مشتريات',
            qty: item.quantity,
            price: item.price,
            details: `شراء من المورد`
          });
        }
      });
    });

    // 3. Transfers
    transfers.forEach(tr => {
      tr.items.forEach(item => {
        if (item.productId === p.id) {
          list.push({
            id: `transfer-${tr.id}-${item.productId}`,
            date: tr.date,
            refNo: tr.transferNo,
            type: 'transfer',
            typeName: 'تحويل مخزني',
            qty: item.quantity,
            price: 0,
            details: `تحويل مستودعات`
          });
        }
      });
    });

    // 4. Custom Manual Movements
    customMovements.forEach(cm => {
      if (cm.productId === p.id) {
        list.push({
          id: cm.id,
          date: cm.date,
          refNo: 'حركة يدوية',
          type: cm.type === 'in' ? 'custom_in' : 'custom_out',
          typeName: cm.type === 'in' ? 'إدخال تسوية' : 'إخراج تسوية',
          qty: cm.type === 'in' ? cm.qty : -cm.qty,
          price: 0,
          details: cm.notes
        });
      }
    });

    // Sort by date descending
    let sorted = list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Apply date filters
    if (movementStartDate) {
      sorted = sorted.filter(m => m.date >= movementStartDate);
    }
    if (movementEndDate) {
      sorted = sorted.filter(m => m.date <= movementEndDate);
    }

    return sorted;
  };

  const handlePrintMovement = (list: any[]) => {
    if (!selectedMovementProduct) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const rowsHtml = list.map(move => {
      const isNegative = move.qty < 0;
      const qtyStr = move.qty > 0 ? `+${move.qty}` : `${move.qty}`;
      return `
        <tr>
          <td>${move.date}</td>
          <td>${move.typeName}</td>
          <td>${move.refNo}</td>
          <td style="font-weight: bold; color: ${isNegative ? '#b91c1c' : '#047857'}">${qtyStr} ${selectedMovementProduct.baseUnit}</td>
          <td>${move.price > 0 ? move.price.toFixed(2) + ' ر.س' : '-'}</td>
          <td>${move.details}</td>
        </tr>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>تقرير حركة الصنف: ${selectedMovementProduct.nameAr}</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 30px; }
          .title { font-size: 22px; font-weight: bold; }
          .meta-info { margin-bottom: 25px; line-height: 1.6; font-size: 14px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: right; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">مؤسسة السنابل التجارية</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">برنامج السند المحاسبي المتكامل</div>
          </div>
          <div style="text-align: left;">
            <div style="font-weight: bold;">تقرير حركة الصنف التفصيلية</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</div>
          </div>
        </div>

        <div class="meta-info">
          <strong>معلومات الصنف:</strong><br/>
          اسم الصنف: ${selectedMovementProduct.nameAr} (${selectedMovementProduct.nameEn})<br/>
          كود الصنف الداخلي: ${selectedMovementProduct.internalCode} | الباركود: ${selectedMovementProduct.barcode || 'غير متوفر'}<br/>
          الرصيد الحالي المتوفر: ${selectedMovementProduct.stock} ${selectedMovementProduct.baseUnit}<br/>
          ${movementStartDate || movementEndDate ? `الفترة المحددة: من ${movementStartDate || 'البداية'} إلى ${movementEndDate || 'اليوم'}` : 'كل حركات الصنف التاريخية المسجلة'}
        </div>

        <table>
          <thead>
            <tr>
              <th>التاريخ</th>
              <th>نوع الحركة</th>
              <th>المرجع</th>
              <th>الكمية</th>
              <th>السعر</th>
              <th>البيان / التفاصيل</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          برمجه وتطوير اشرف محمد &copy; ${new Date().getFullYear()}
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handlePrintWarehouses = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const rowsHtml = warehouses.map(wh => {
      return `
        <tr>
          <td>${wh.nameAr}</td>
          <td>${wh.nameEn}</td>
          <td>${wh.manager || 'غير محدد'}</td>
          <td>${wh.location || 'غير محدد'}</td>
        </tr>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>تقرير دليل المستودعات والمخازن</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 30px; }
          .title { font-size: 22px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 13px; }
          th, td { border: 1px solid #cbd5e1; padding: 12px; text-align: right; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">مؤسسة السنابل التجارية</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">برنامج السند المحاسبي المتكامل</div>
          </div>
          <div style="text-align: left;">
            <div style="font-weight: bold;">تقرير دليل المستودعات والمخازن</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>اسم المستودع (عربي)</th>
              <th>اسم المستودع (إنجليزي)</th>
              <th>أمين المستودع</th>
              <th>الموقع الجغرافي</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          برمجه وتطوير اشرف محمد &copy; ${new Date().getFullYear()}
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handlePrintWarehouseInventory = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const rowsHtml = filteredProducts.map(p => {
      const lastPurchasePrice = p.lastCost || p.purchasePrice || 0;
      return `
        <tr>
          <td>${p.internalCode}</td>
          <td>${p.nameAr}</td>
          <td>${p.category}</td>
          <td style="font-family: monospace;">${p.stock} ${p.baseUnit}</td>
          <td style="font-family: monospace;">${p.averageCost.toFixed(2)} ر.س</td>
          <td style="font-family: monospace;">${lastPurchasePrice.toFixed(2)} ر.س</td>
          <td style="font-family: monospace; font-weight: bold;">${(p.stock * p.averageCost).toFixed(2)} ر.س</td>
        </tr>
      `;
    }).join('');

    const totalValue = filteredProducts.reduce((sum, p) => sum + (p.stock * p.averageCost), 0);

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>تقرير دليل المخازن وحركة المخزون</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 30px; }
          .title { font-size: 22px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 13px; }
          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: right; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .total-row { background-color: #f8fafc; font-weight: bold; font-size: 14px; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">مؤسسة السنابل التجارية</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">برنامج السند المحاسبي المتكامل</div>
          </div>
          <div style="text-align: left;">
            <div style="font-weight: bold;">تقرير جرد ودليل المخازن العام</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>كود الصنف</th>
              <th>اسم الصنف</th>
              <th>التصنيف</th>
              <th>المخزون المتوفر</th>
              <th>متوسط التكلفة</th>
              <th>آخر سعر شراء</th>
              <th>إجمالي القيمة</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="total-row">
              <td colspan="6" style="text-align: left; padding: 12px;">إجمالي قيمة بضاعة المستودع المتاحة:</td>
              <td style="color: #b45309;">${totalValue.toFixed(2)} ر.س</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          برمجه وتطوير اشرف محمد &copy; ${new Date().getFullYear()}
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };
  
  // Custom manual stock movement state (saved to localStorage)
  const [customMovements, setCustomMovements] = useState<{
    id: string;
    productId: string;
    date: string;
    qty: number;
    type: 'in' | 'out';
    notes: string;
  }[]>(() => {
    const saved = localStorage.getItem('ar_acc_custom_movements');
    return saved ? JSON.parse(saved) : [];
  });

  // Manual movement form state
  const [manualMoveDate, setManualMoveDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualMoveQty, setManualMoveQty] = useState<number>(1);
  const [manualMoveType, setManualMoveType] = useState<'in' | 'out'>('in');
  const [manualMoveNotes, setManualMoveNotes] = useState('');

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newProd: Product = {
      id: `prod-custom-${Date.now()}`,
      barcode: barcode || `BC-${Date.now()}`,
      internalCode: internalCode || `INT-${Date.now()}`,
      nameAr,
      nameEn,
      baseUnit,
      category: category || 'عام',
      manufacturer: manufacturer || undefined,
      countryOfOrigin: countryOfOrigin || undefined,
      taxRate: 0.15, // default
      purchasePrice,
      averageCost: purchasePrice,
      lastCost: purchasePrice,
      salePrice1,
      salePrice2,
      reorderLevel,
      stock: initialStock,
      expiryDate: expiryDate || undefined,
      batchNo: batchNo || undefined
    };
    onAddProduct(newProd);
    setShowItemModal(false);
    // Reset Form
    setBarcode('');
    setInternalCode('');
    setNameAr('');
    setNameEn('');
    setPurchasePrice(0);
    setSalePrice1(0);
    setSalePrice2(0);
    setInitialStock(10);
  };

  const handleCreateWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    const newWh: Warehouse = {
      id: `wh-custom-${Date.now()}`,
      nameAr: whNameAr,
      nameEn: whNameEn,
      location: whLocation || undefined,
      manager: whManager || undefined
    };
    onAddWarehouse(newWh);
    setShowWhModal(false);
    // Reset
    setWhNameAr('');
    setWhNameEn('');
    setWhLocation('');
    setWhManager('');
  };

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transFromWh || !transToWh || !transProdId) return;
    const selectedProd = products.find(p => p.id === transProdId);
    if (!selectedProd) return;

    const newTransfer: WarehouseTransfer = {
      id: `trans-custom-${Date.now()}`,
      transferNo: `TR-2026-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      fromWarehouseId: transFromWh,
      toWarehouseId: transToWh,
      items: [
        {
          productId: transProdId,
          name: selectedProd.nameAr,
          quantity: transQty
        }
      ],
      status: 'completed'
    };

    // Deduct stock from the product
    onUpdateStock(transProdId, Math.max(0, selectedProd.stock - transQty));

    onAddTransfer(newTransfer);
    setShowTransferModal(false);
  };

  const handleAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjProdId) return;
    onUpdateStock(adjProdId, adjNewStock);
    setShowAdjModal(false);
  };

  const handleCreateManualMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMovementProduct) return;
    
    const newMovement = {
      id: `move-custom-${Date.now()}`,
      productId: selectedMovementProduct.id,
      date: manualMoveDate,
      qty: manualMoveQty,
      type: manualMoveType,
      notes: manualMoveNotes || "حركة تسوية يدوية"
    };

    const updatedMovements = [...customMovements, newMovement];
    setCustomMovements(updatedMovements);
    localStorage.setItem('ar_acc_custom_movements', JSON.stringify(updatedMovements));

    // Update product stock in app state
    const currentStock = selectedMovementProduct.stock;
    const nextStock = manualMoveType === 'in' ? currentStock + manualMoveQty : Math.max(0, currentStock - manualMoveQty);
    onUpdateStock(selectedMovementProduct.id, nextStock);

    // Update local modal state object so it reflects live
    setSelectedMovementProduct({
      ...selectedMovementProduct,
      stock: nextStock
    });

    // Reset form fields
    setManualMoveQty(1);
    setManualMoveNotes('');
  };

  const filteredProducts = products.filter(p => 
    p.nameAr.includes(searchTerm) || 
    p.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm) || 
    p.internalCode.includes(searchTerm)
  );

  // Alerts: Items near depletion (stock <= reorderLevel)
  const lowStockProducts = products.filter(p => p.stock <= p.reorderLevel);

  return (
    <div className="space-y-6">
      
      {/* Sub Tabs Selection Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">إدارة المخازن والأصناف والتسويات الجردية</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">مراقبة كميات السلع، إدارة مستودعات متعددة، نقل مخزني، وتأكيد تاريخ الصلاحية وضبط العجز والزيادة</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button 
            onClick={() => setActiveSubTab('items')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'items' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            دليل الأصناف (Directory)
          </button>
          <button 
            onClick={() => setActiveSubTab('warehouses')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'warehouses' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            مستودعات الشركة
          </button>
          <button 
            onClick={() => setActiveSubTab('transfers')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'transfers' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            تحويلات مخزنية
          </button>
          <button 
            onClick={() => setActiveSubTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'audit' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            الجرد والتسويات (Audit)
          </button>
        </div>
      </div>

      {/* SEARCH AND NOTIFICATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Search */}
        <div className="lg:col-span-2 bg-[#111422] p-4 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input 
            type="text" 
            placeholder="ابحث بباركود الصنف، الكود الداخلي، الاسم بالعربية..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-none text-xs text-slate-300 focus:outline-none placeholder-slate-600 font-sans"
          />
        </div>

        {/* Low Stock count alert */}
        <div className="bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-rose-400 block">أصناف قاربت على النفاد</span>
            <span className="text-sm font-black text-rose-500 font-mono">
              {lowStockProducts.length} <span className="text-4xs font-sans text-rose-400">أصناف متأثرة</span>
            </span>
          </div>
          <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
        </div>

        {/* Total Stock value */}
        <div className="bg-[#111422] p-4 rounded-2xl border border-[rgba(197,168,128,0.12)] flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-4xs font-bold text-slate-500 block">إجمالي قيمة المخزون الحالي</span>
            <span className="text-sm font-black text-[#c5a880] font-mono">
              {products.reduce((sum, p) => sum + (p.stock * p.averageCost), 0).toLocaleString()} <span className="text-4xs font-sans text-slate-400">{settings.currency}</span>
            </span>
          </div>
          <Layers className="w-5 h-5 text-[#c5a880] opacity-60" />
        </div>

      </div>

      {/* DEPLETION ALERTS */}
      {lowStockProducts.length > 0 && (
        <div className="bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.2)] p-4 rounded-2xl text-xs space-y-2 text-right">
          <div className="flex items-center gap-2 text-[#fbbf24] font-bold">
            <AlertTriangle className="w-4.5 h-4.5" />
            <span>تنبيهات انخفاض المخزون وإعادة الطلب!</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-4xs">
            {lowStockProducts.map(p => (
              <div key={p.id} className="bg-slate-900/60 p-2 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-white font-bold truncate max-w-[120px]">{p.nameAr}</span>
                <span className="font-mono text-rose-400 font-black">المتوفر: {p.stock} {p.baseUnit}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN VIEWPORT SUBTABS */}
      {activeSubTab === 'items' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#c5a880] rounded-full"></span>
              <span>دليل السلع والأصناف المسجلة ({filteredProducts.length})</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button 
                type="button"
                onClick={handlePrintWarehouseInventory}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-3xs font-bold px-3.5 py-2 rounded-xl cursor-pointer shadow-md transition-all border border-slate-700"
                title="طباعة جرد بضاعة المستودع بالكامل"
              >
                <Printer className="w-3.5 h-3.5 text-[#c5a880]" />
                <span>طباعة جرد المخزن</span>
              </button>
              <button 
                type="button"
                onClick={() => setShowItemModal(true)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3.5 py-2 rounded-xl cursor-pointer shadow-md transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة صنف تجاري جديد</span>
              </button>
            </div>
          </div>

          {/* صندوق جرد وعرض المخزون السريع المخصص بطلب العميل */}
          <div className="bg-[#0b0d16] p-5 rounded-2xl border-2 border-[#c5a880]/30 shadow-2xl space-y-3 animate-fade-in">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <span className="p-1.5 bg-[#c5a880]/10 text-[#c5a880] rounded-lg">
                <Boxes className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-black text-[#c5a880] font-sans">صندوق جرد وعرض المخزون السريع (Inventory Quick-View Box)</h3>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">قائمة تفصيلية بالأصناف والسلع مع رصيد المخزون، متوسط السعر، وتكلفة آخر عملية شراء</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] text-[#c5a880] font-bold font-sans">
                    <th className="py-2.5 px-3">اسم الصنف</th>
                    <th className="py-2.5 px-3 text-center">الرصيد الحالي</th>
                    <th className="py-2.5 px-3 text-center">متوسط السعر</th>
                    <th className="py-2.5 px-3 text-center">آخر سعر شراء</th>
                    <th className="py-2.5 px-3 text-left">إجمالي القيمة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                  {filteredProducts.map(p => {
                    const lastPurchasePrice = p.lastCost || p.purchasePrice || 0;
                    const formatVal = (val: number) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: settings.currency }).format(val);
                    return (
                      <tr key={`box-p-${p.id}`} className="hover:bg-slate-800/10 text-xs font-sans text-slate-300">
                        <td className="py-3 px-3 font-bold text-white">{p.nameAr}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="bg-emerald-500/15 text-emerald-400 font-mono font-bold px-2.5 py-0.5 rounded-lg border border-emerald-500/10">
                            {p.stock} {p.baseUnit}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[#34d399] font-bold">
                          {formatVal(p.averageCost)}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[#fbbf24] font-bold">
                          {formatVal(lastPurchasePrice)}
                        </td>
                        <td className="py-3 px-3 text-left font-mono text-white font-bold">
                          {formatVal(p.stock * p.averageCost)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-x-auto pt-2">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-3xs text-slate-400 font-bold font-sans">
                    <th className="py-3 px-3">كود الصنف</th>
                    <th className="py-3 px-3">اسم الصنف (عربي/إنجليزي)</th>
                    <th className="py-3 px-3">التصنيف</th>
                    <th className="py-3 px-3">سعر الشراء / متوسط التكلفة</th>
                    <th className="py-3 px-3">سعر البيع للجملة / القطاعي</th>
                    <th className="py-3 px-3 text-center">المخزون المتوفر</th>
                    <th className="py-3 px-3 text-left">مجموع القيمة</th>
                    <th className="py-3 px-3 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(p => {
                    const isLow = p.stock <= p.reorderLevel;
                    return (
                      <tr 
                        key={p.id} 
                        onClick={() => {
                          setSelectedMovementProduct(p);
                          setShowMovementModal(true);
                        }}
                        className="border-b border-slate-800/40 hover:bg-slate-800/30 transition-all text-xs font-medium text-slate-300 cursor-pointer"
                        title="اضغط لعرض حركة الصنف وتفاصيل حركته وتواريخها"
                      >
                        <td className="py-3.5 px-3 font-mono">
                          <div className="flex flex-col">
                            <span className="text-[#c5a880] font-bold">{p.internalCode}</span>
                            <span className="text-4xs text-slate-500">{p.barcode}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-col">
                            <span className="text-white font-bold">{p.nameAr}</span>
                            <span className="text-4xs text-slate-500 font-mono text-left" dir="ltr">{p.nameEn}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-400 text-3xs">{p.category}</td>
                        <td className="py-3.5 px-3 font-mono text-3xs text-slate-400">
                          {p.purchasePrice.toFixed(2)} / <strong className="text-[#34d399]">{p.averageCost.toFixed(2)}</strong>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-3xs text-slate-400">
                          {p.salePrice1.toFixed(2)} / <strong className="text-white">{p.salePrice2.toFixed(2)}</strong>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-lg text-3xs font-mono font-black ${isLow ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            {p.stock} {p.baseUnit}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-left font-mono text-white font-bold">
                          {(p.stock * p.averageCost).toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="py-3.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleOpenEditModal(p, e)}
                              className="p-1 text-[#c5a880] hover:bg-[#c5a880]/10 rounded-lg cursor-pointer transition-all"
                              title="تعديل بيانات الصنف"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteProductSubmit(p.id, e)}
                              className="p-1 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-all"
                              title="حذف الصنف نهائياً"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </div>
        </div>
      )}

      {activeSubTab === 'warehouses' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <span>مستودعات ومخازن الشركة المسجلة ({warehouses.length})</span>
            </h2>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={handlePrintWarehouses}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all border border-slate-700"
                title="طباعة دليل المستودعات والمخازن بالكامل"
              >
                <Printer className="w-3.5 h-3.5 text-[#c5a880]" />
                <span>طباعة دليل المخازن</span>
              </button>
              <button 
                type="button"
                onClick={() => setShowWhModal(true)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة مستودع جديد</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {warehouses.map(wh => (
              <div key={wh.id} className="bg-[#0b0d16] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between h-40 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-emerald-600"></div>
                <div className="space-y-1.5 pr-2">
                  <WhIcon className="w-6 h-6 text-emerald-500" />
                  <h3 className="text-xs font-bold text-white pt-1">{wh.nameAr}</h3>
                  <p className="text-4xs text-slate-500 font-mono text-left" dir="ltr">{wh.nameEn}</p>
                </div>
                <div className="pt-2 border-t border-slate-800/40 text-4xs space-y-1 pr-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">الموقع:</span>
                    <span className="text-slate-300 font-bold">{wh.location || 'غير محدد'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">أمين المستودع:</span>
                    <span className="text-[#c5a880] font-bold">{wh.manager || 'غير محدد'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'transfers' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-sky-500 rounded-full"></span>
              <span>حركة التحويلات المخزنية وإذونات التحويل ({transfers.length})</span>
            </h2>
            <button 
              onClick={() => setShowTransferModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>تسجيل تحويل مخزني جديد</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-3xs text-slate-400 font-bold">
                  <th className="py-3 px-3">رقم التحويل</th>
                  <th className="py-3 px-3">تاريخ التحويل</th>
                  <th className="py-3 px-3">من مخزن</th>
                  <th className="py-3 px-3">إلى مخزن</th>
                  <th className="py-3 px-3">الأصناف المحولة</th>
                  <th className="py-3 px-3 text-left">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map(tr => {
                  const fromWh = warehouses.find(w => w.id === tr.fromWarehouseId);
                  const toWh = warehouses.find(w => w.id === tr.toWarehouseId);
                  return (
                    <tr key={tr.id} className="border-b border-slate-800/40 hover:bg-slate-800/20 text-xs text-slate-300">
                      <td className="py-3 px-3 font-mono text-[#c5a880] font-bold">{tr.transferNo}</td>
                      <td className="py-3 px-3 font-mono text-3xs">{tr.date}</td>
                      <td className="py-3 px-3 font-bold text-white">{fromWh ? fromWh.nameAr : 'غير محدد'}</td>
                      <td className="py-3 px-3 font-bold text-white">{toWh ? toWh.nameAr : 'غير محدد'}</td>
                      <td className="py-3 px-3 text-slate-400 text-3xs">
                        {tr.items.map(item => `${item.name} (${item.quantity} حبة)`).join(' ، ')}
                      </td>
                      <td className="py-3 px-3 text-left">
                        <span className={`px-2 py-0.5 rounded-lg text-4xs font-bold ${tr.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {tr.status === 'completed' ? 'تم الاعتماد' : 'مسودة'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'audit' && (
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white font-sans flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
              <span>تسويات الجرد وتعديل العجز والزيادة</span>
            </h2>
            <button 
              onClick={() => setShowAdjModal(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-3xs font-bold px-3 py-2 rounded-xl cursor-pointer shadow-md transition-all"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>إجراء تسوية جردية</span>
            </button>
          </div>

          <div className="bg-[#0b0d16] p-5 rounded-2xl border border-slate-800 text-slate-400 text-xs space-y-3 leading-relaxed">
            <div className="flex items-center gap-2 text-white font-bold mb-1">
              <FileCheck className="text-emerald-500 w-5 h-5" />
              <span>تعليمات إجراء الجرد المالي والمخزني السنوي:</span>
            </div>
            <p>1. يرجى مراجعة كافة مستندات "إذن الصرف" و"إذن الإضافة" قبل اعتماد التسوية الجردية.</p>
            <p>2. يتم احتساب **متوسط التكلفة (Average Cost)** تلقائياً من قبل النظام لضبط الفارق المالي في حساب الأستاذ العام رقم <strong className="font-mono text-white">5100 (المصروفات التشغيلية)</strong>.</p>
            <p>3. يؤثر تعديل الكميات هنا في المخازن فوراً ويحدث قيمة تقييم مخزون الشركة.</p>
          </div>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Barcode className="w-4 h-4 text-[#c5a880]" />
              <span>إضافة صنف تجاري جديد ودراسة التكلفة</span>
            </h3>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الرمز الداخلي (Internal Code) *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: PRD-001"
                    value={internalCode}
                    onChange={(e) => setInternalCode(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">رقم الباركود (Barcode)</label>
                  <input 
                    type="text" 
                    placeholder="مثال: 6281234..."
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالعربية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: لوحة مفاتيح لاسلكية"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Wireless Keyboard"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">تصنيف الصنف *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="أجهزة، قطع..."
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الوحدة الأساسية *</label>
                  <select 
                    value={baseUnit} 
                    onChange={(e) => setBaseUnit(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="طن">طن / Ton</option>
                    <option value="حبة">حبة / قطعة</option>
                    <option value="علبة">علبة</option>
                    <option value="طرد">طرد</option>
                    <option value="كيلو">كيلو</option>
                    <option value="متر">متر</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الكمية البدئية *</label>
                  <input 
                    type="number" 
                    required 
                    value={initialStock}
                    onChange={(e) => setInitialStock(parseInt(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="bg-slate-850 p-3 rounded-xl text-4xs text-slate-400 border border-slate-800 space-y-1">
                <strong>💡 تنبيه بخصوص السعر:</strong>
                <p>يمكنك ترك سعر الشراء 0 إذا رغبت في تحديده لاحقاً تلقائياً عند إصدار فاتورة المشتريات.</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر الشراء (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر بيع الجملة (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={salePrice1}
                    onChange={(e) => setSalePrice1(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر بيع التجزئة (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={salePrice2}
                    onChange={(e) => setSalePrice2(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">حد إعادة الطلب (Reorder Alert)</label>
                  <input 
                    type="number" 
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(parseInt(e.target.value) || 5)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">تاريخ انتهاء الصلاحية</label>
                  <input 
                    type="date" 
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ الصنف التجاري
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowItemModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WAREHOUSE MODAL */}
      {showWhModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <WhIcon className="w-4 h-4 text-emerald-500" />
              <span>إضافة مستودع تخزين جديد</span>
            </h3>

            <form onSubmit={handleCreateWarehouse} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اسم المستودع بالعربية *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: مستودع المنطقة الشرقية الفرعي"
                  value={whNameAr}
                  onChange={(e) => setWhNameAr(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Eastern Region Storage"
                  value={whNameEn}
                  onChange={(e) => setWhNameEn(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">موقع المستودع بالتفصيل</label>
                <input 
                  type="text" 
                  placeholder="مثال: طريق الدمام الجبيل السريع..."
                  value={whLocation}
                  onChange={(e) => setWhLocation(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">أمين المستودع (Manager)</label>
                <input 
                  type="text" 
                  placeholder="اسم الشخص المسؤول عن العهدة..."
                  value={whManager}
                  onChange={(e) => setWhManager(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ المستودع وتفعيله
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowWhModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRANSFER MODAL */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <ArrowLeftRight className="w-4 h-4 text-sky-500" />
              <span>تسجيل تحويل مخزني داخلي</span>
            </h3>

            <form onSubmit={handleCreateTransfer} className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">من مستودع (مصدر) *</label>
                  <select 
                    value={transFromWh}
                    onChange={(e) => setTransFromWh(e.target.value)}
                    required
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="">-- اختر المخزن --</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.nameAr}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">إلى مستودع (وجهة) *</label>
                  <select 
                    value={transToWh}
                    onChange={(e) => setTransToWh(e.target.value)}
                    required
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="">-- اختر المخزن --</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.nameAr}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الصنف المُراد تحويله *</label>
                  <select 
                    value={transProdId}
                    onChange={(e) => setTransProdId(e.target.value)}
                    required
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="">-- اختر الصنف --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.nameAr} (المتوفر: {p.stock})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الكمية المحولة *</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    value={transQty}
                    onChange={(e) => setTransQty(parseInt(e.target.value) || 1)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  اعتماد وترحيل التحويل
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowTransferModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUSTMENT MODAL */}
      {showAdjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <FileCheck className="w-4 h-4 text-rose-500" />
              <span>إجراء تسوية جردية (تحديث مخزون حقيقي)</span>
            </h3>

            <form onSubmit={handleAdjustmentSubmit} className="space-y-4 text-right">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">اختر الصنف المراد جره وتسويته *</label>
                <select 
                  value={adjProdId}
                  onChange={(e) => setAdjProdId(e.target.value)}
                  required
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                >
                  <option value="">-- اختر الصنف --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nameAr} (الحالي بالنظام: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الكمية الفعلية الموجودة على أرض الواقع *</label>
                <input 
                  type="number" 
                  min="0"
                  required
                  placeholder="أدخل الكمية الفعلية المكتشفة..."
                  value={adjNewStock}
                  onChange={(e) => setAdjNewStock(parseInt(e.target.value) || 0)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  تأكيد تسوية الجرد
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAdjModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {showEditModal && selectedEditProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Edit2 className="w-4 h-4 text-[#c5a880]" />
              <span>تعديل بيانات الصنف التجاري</span>
            </h3>

            <form onSubmit={handleUpdateProductSubmit} className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الرمز الداخلي (Internal Code) *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: PRD-001"
                    value={editInternalCode}
                    onChange={(e) => setEditInternalCode(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">رقم الباركود (Barcode)</label>
                  <input 
                    type="text" 
                    placeholder="مثال: 6281234..."
                    value={editBarcode}
                    onChange={(e) => setEditBarcode(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالعربية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: لوحة مفاتيح لاسلكية"
                    value={editNameAr}
                    onChange={(e) => setEditNameAr(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الاسم بالإنجليزية *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Wireless Keyboard"
                    value={editNameEn}
                    onChange={(e) => setEditNameEn(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">تصنيف الصنف *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="أجهزة، قطع..."
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الوحدة الأساسية *</label>
                  <select 
                    value={editBaseUnit} 
                    onChange={(e) => setEditBaseUnit(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="طن">طن / Ton</option>
                    <option value="حبة">حبة / قطعة</option>
                    <option value="علبة">علبة</option>
                    <option value="طرد">طرد</option>
                    <option value="كيلو">كيلو</option>
                    <option value="متر">متر</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر الشراء (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={editPurchasePrice}
                    onChange={(e) => setEditPurchasePrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر بيع الجملة (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={editSalePrice1}
                    onChange={(e) => setEditSalePrice1(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">سعر بيع التجزئة (ر.س)</label>
                  <input 
                    type="number" 
                    step="any"
                    value={editSalePrice2}
                    onChange={(e) => setEditSalePrice2(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">حد إعادة الطلب (Reorder Alert)</label>
                  <input 
                    type="number" 
                    value={editReorderLevel}
                    onChange={(e) => setEditReorderLevel(parseInt(e.target.value) || 5)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#c5a880] text-4xs font-bold">تاريخ انتهاء الصلاحية</label>
                  <input 
                    type="date" 
                    value={editExpiryDate}
                    onChange={(e) => setEditExpiryDate(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center font-sans"
                >
                  حفظ التعديلات
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedEditProduct(null);
                  }}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center font-sans"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ITEM MOVEMENT HISTORIC LEDGER MODAL */}
      {showMovementModal && selectedMovementProduct && (() => {
        const filtered = getMovementList(selectedMovementProduct);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-xs p-4">
            <div className="w-full max-w-5xl bg-[#111422] border border-[rgba(197,168,128,0.22)] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              
              {/* Header */}
              <div className="flex justify-between items-center p-5 border-b border-slate-800 bg-slate-900/60">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-white font-sans flex items-center gap-2">
                    <ArrowLeftRight className="w-5 h-5 text-[#c5a880]" />
                    <span>حركة الصنف التفصيلية: {selectedMovementProduct.nameAr}</span>
                  </h3>
                  <p className="text-4xs text-slate-400 font-sans">
                    الكود: <strong className="text-[#c5a880]">{selectedMovementProduct.internalCode}</strong> | المخزون المتوفر الحالي: <strong className="text-[#34d399]">{selectedMovementProduct.stock} {selectedMovementProduct.baseUnit}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    type="button"
                    onClick={() => handlePrintMovement(filtered)}
                    className="px-3.5 py-1.5 bg-[#c5a880] hover:bg-[#b3956c] text-[#08090e] text-4xs font-bold rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                    title="طباعة حركة الصنف الحالية"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>طباعة حركة الصنف</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setShowMovementModal(false);
                      setSelectedMovementProduct(null);
                      setMovementStartDate('');
                      setMovementEndDate('');
                    }}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* Modal Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-800 overflow-y-auto flex-1">
                
                {/* Right/Left Form: Add Manual Movement (وايضا اضافه تاريخ) */}
                <div className="p-6 bg-slate-950/40 space-y-4">
                  <div className="border-b border-slate-800 pb-3 text-right">
                    <h4 className="text-xs font-bold text-white font-sans flex items-center gap-1.5 justify-end">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span>تسجيل حركة يدوية جديدة للمخزون</span>
                    </h4>
                    <p className="text-4xs text-slate-500 font-sans mt-0.5">أدخل حركة مخزنية معينة بتاريخ محدد لتعديل الأرصدة يدوياً</p>
                  </div>

                  <form onSubmit={handleCreateManualMovement} className="space-y-4 text-right">
                    <div className="space-y-1">
                      <label className="text-4xs font-bold text-slate-400 block text-right">تاريخ الحركة *</label>
                      <input 
                        type="date" 
                        required
                        value={manualMoveDate}
                        onChange={(e) => setManualMoveDate(e.target.value)}
                        className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-right"
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-4xs font-bold text-slate-400 block text-right mb-1">نوع الحركة *</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          type="button"
                          onClick={() => setManualMoveType('in')}
                          className={`py-2 rounded-xl text-3xs font-bold transition-all cursor-pointer border ${manualMoveType === 'in' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-[#0b0d16] text-slate-500 border-slate-800'}`}
                        >
                          إدخال مخزني (+)
                        </button>
                        <button 
                          type="button"
                          onClick={() => setManualMoveType('out')}
                          className={`py-2 rounded-xl text-3xs font-bold transition-all cursor-pointer border ${manualMoveType === 'out' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' : 'bg-[#0b0d16] text-slate-500 border-slate-800'}`}
                        >
                          إخراج مخزني (-)
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-4xs font-bold text-slate-400 block text-right">كمية الحركة * ({selectedMovementProduct.baseUnit})</label>
                      <input 
                        type="number" 
                        min="1"
                        required
                        value={manualMoveQty}
                        onChange={(e) => setManualMoveQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-right"
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-4xs font-bold text-slate-400 block text-right">البيان / الملاحظات *</label>
                      <textarea 
                        required
                        rows={2}
                        placeholder="مثال: تسوية تلفيات، رصيد افتتاحي، إلخ..."
                        value={manualMoveNotes}
                        onChange={(e) => setManualMoveNotes(e.target.value)}
                        className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-sans focus:outline-none text-right"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 text-white text-3xs font-bold py-2.5 rounded-xl cursor-pointer transition-all text-center"
                    >
                      حفظ الحركة وتحديث رصيد المخزن
                    </button>
                  </form>
                </div>

                {/* Left Section: Movement Ledger & Date Filtering */}
                <div className="lg:col-span-2 p-6 flex flex-col h-full overflow-hidden">
                  
                  {/* Date range inputs */}
                  <div className="flex flex-col sm:flex-row items-end gap-3 pb-4 border-b border-slate-800 text-right">
                    <div className="space-y-1 flex-1 text-right">
                      <label className="text-4xs font-bold text-slate-400 block">من تاريخ</label>
                      <input 
                        type="date"
                        value={movementStartDate}
                        onChange={(e) => setMovementStartDate(e.target.value)}
                        className="w-full text-4xs text-white bg-[#0b0d16] border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-right"
                      />
                    </div>
                    <div className="space-y-1 flex-1 text-right">
                      <label className="text-4xs font-bold text-slate-400 block">إلى تاريخ</label>
                      <input 
                        type="date"
                        value={movementEndDate}
                        onChange={(e) => setMovementEndDate(e.target.value)}
                        className="w-full text-4xs text-white bg-[#0b0d16] border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-right"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        setMovementStartDate('');
                        setMovementEndDate('');
                      }}
                      className="px-3 py-1.5 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 text-4xs font-sans rounded-lg cursor-pointer"
                    >
                      إعادة ضبط الفلتر
                    </button>
                  </div>

                  {/* Ledger Table */}
                  <div className="overflow-y-auto flex-1 mt-4 max-h-[40vh] lg:max-h-[50vh]">
                    {filtered.length === 0 ? (
                      <div className="text-center py-10 text-slate-500 text-xs font-sans">
                        لا يوجد حركات مسجلة لهذا الصنف خلال الفترة المحددة
                      </div>
                    ) : (
                      <table className="w-full text-right border-collapse text-3xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500 font-bold">
                            <th className="py-2.5">التاريخ</th>
                            <th className="py-2.5 text-center">نوع الحركة</th>
                            <th className="py-2.5 text-center">المرجع</th>
                            <th className="py-2.5 text-center">الكمية</th>
                            <th className="py-2.5 text-center">السعر</th>
                            <th className="py-2.5 text-left">التفاصيل / الملاحظات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((move) => {
                            const isNegative = move.qty < 0;
                            return (
                              <tr key={move.id} className="border-b border-slate-800/30 hover:bg-slate-800/10">
                                <td className="py-2.5 font-mono text-slate-400">{move.date}</td>
                                <td className="py-2.5 text-center">
                                  <span className={`px-2 py-0.5 rounded-full font-bold ${
                                    move.type === 'purchase' || move.type === 'custom_in'
                                      ? 'bg-emerald-500/10 text-emerald-400'
                                      : 'bg-rose-500/10 text-rose-400'
                                  }`}>
                                    {move.typeName}
                                  </span>
                                </td>
                                <td className="py-2.5 font-mono text-slate-400 text-center">{move.refNo}</td>
                                <td className={`py-2.5 font-mono font-black text-center ${isNegative ? 'text-rose-400' : 'text-emerald-400'}`}>
                                  {move.qty > 0 ? `+${move.qty}` : move.qty} {selectedMovementProduct.baseUnit}
                                </td>
                                <td className="py-2.5 font-mono text-slate-400 text-center">
                                  {move.price > 0 ? move.price.toFixed(2) : '-'}
                                </td>
                                <td className="py-2.5 text-left text-slate-300 font-sans">{move.details}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>

                </div>

              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
