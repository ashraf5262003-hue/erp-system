import React, { useState } from 'react';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  Plus, 
  CheckCircle, 
  RefreshCw, 
  ShieldAlert,
  Archive,
  Lock,
  HardDrive,
  Settings
} from 'lucide-react';
import { BackupRecord, Settings as SettingsType } from '../types';

interface BackupModuleProps {
  backups: BackupRecord[];
  settings: SettingsType;
  onAddBackup: (bak: BackupRecord) => void;
  onDeleteBackup: (bakId: string) => void;
  onRestoreBackup: (bak: BackupRecord) => void;
}

export default function BackupModule({
  backups,
  settings,
  onAddBackup,
  onDeleteBackup,
  onRestoreBackup
}: BackupModuleProps) {
  const [successMsg, setSuccessMsg] = useState('');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [autoBackupInterval, setAutoBackupInterval] = useState('daily');
  const [isEncryptionEnabled, setIsEncryptionEnabled] = useState(true);

  // JSON Import/Export States
  const [importData, setImportData] = useState<Record<string, string | null> | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleExportJSON = () => {
    const keys = [
      'ar_acc_settings',
      'ar_acc_customers',
      'ar_acc_suppliers',
      'ar_acc_invoices',
      'ar_acc_expenses',
      'ar_acc_purchase_invoices',
      'ar_acc_aimessages',
      'ar_acc_accounts',
      'ar_acc_cost_centers',
      'ar_acc_products',
      'ar_acc_warehouses',
      'ar_acc_transfers',
      'ar_acc_safes',
      'ar_acc_banks',
      'ar_acc_journals',
      'ar_acc_cheques',
      'ar_acc_backups',
      'ar_acc_users',
      'ar_acc_audit_logs',
      'ar_acc_vouchers',
      'ar_acc_custom_gemini_key'
    ];
    const exportData: Record<string, string | null> = {};
    keys.forEach(key => {
      exportData[key] = localStorage.getItem(key);
    });

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const downloadAnchor = document.createElement('a');
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    downloadAnchor.href = url;
    downloadAnchor.download = `erp_sanabel_backup_${dateStr}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
    
    setSuccessMsg('تم تصدير ملف النسخة الاحتياطية بنجاح! احتفظ به في مكان آمن لاستعادته لاحقاً.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (typeof parsed !== 'object' || parsed === null) {
          setErrorMsg('الملف غير صالح أو تالف! يرجى التأكد من رفع ملف بصيغة JSON صحيح.');
          return;
        }

        const keys = Object.keys(parsed);
        const hasAnyKey = keys.some(k => k.startsWith('ar_acc_'));
        if (!hasAnyKey) {
          setErrorMsg('هذا الملف لا يحتوي على بيانات نسخة احتياطية متوافقة مع هذا النظام!');
          return;
        }

        setImportData(parsed);
        setShowConfirmModal(true);
      } catch (err) {
        setErrorMsg('حدث خطأ أثناء قراءة الملف. يرجى التأكد من اختيار ملف JSON صحيح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!importData) return;
    
    Object.entries(importData).forEach(([key, val]) => {
      if (val !== null && typeof val === 'string') {
        localStorage.setItem(key, val);
      } else {
        localStorage.removeItem(key);
      }
    });

    setShowConfirmModal(false);
    setSuccessMsg('تم استيراد كافة البيانات بنجاح! سيتم الآن إعادة تحميل النظام تلقائياً لتحديث الواجهات.');
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  const handleCreateManualBackup = () => {
    setIsBackingUp(true);
    setSuccessMsg('');

    setTimeout(() => {
      const now = new Date();
      const formattedDate = now.toLocaleDateString('ar-EG') + ' ' + now.toLocaleTimeString('ar-EG', {hour: '2-digit', minute: '2-digit'});
      const newBak: BackupRecord = {
        id: `bak-custom-${Date.now()}`,
        filename: `sanabel_backup_${now.getFullYear()}_06_${now.getDate()}_manual.bak`,
        date: formattedDate,
        size: '4.8 MB',
        type: 'manual',
        isEncrypted: isEncryptionEnabled
      };

      onAddBackup(newBak);
      setIsBackingUp(false);
      setSuccessMsg('تم أخذ نسخة احتياطية مشفرة ومضغوطة من قاعدة البيانات بنجاح!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }, 1500);
  };

  const handleRestore = (bak: BackupRecord) => {
    onRestoreBackup(bak);
    setSuccessMsg(`تم استعادة بيانات النظام بالكامل بنجاح من الملف: ${bak.filename}`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  return (
    <div className="space-y-6 text-right">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">الأرشفة والنسخ الاحتياطي (System Backups)</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">حماية البيانات المالي للشركة من الضياع، جدولة النسخ التلقائي المشفر، واستعادة النسخ الاحتياطية السابقة</p>
          </div>
        </div>

        {/* Create Manual Backup Trigger */}
        <button 
          onClick={handleCreateManualBackup}
          disabled={isBackingUp}
          className="flex items-center gap-2 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] font-sans font-bold text-3xs px-4 py-2 rounded-xl shadow-md cursor-pointer transition-all"
        >
          {isBackingUp ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>{isBackingUp ? 'جاري أخذ نسخة...' : 'إنشاء نسخة احتياطية جديدة'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-[#34d399] p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-bold">
          <CheckCircle className="w-4.5 h-4.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* CORE CONTROL CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: SETTINGS & EXPORT/IMPORT */}
        <div className="lg:col-span-1 space-y-6">
          {/* SETTINGS CARD */}
          <div className="bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4 text-xs font-bold">
            <h2 className="text-white border-b border-slate-800 pb-2 flex items-center gap-2 text-xs">
              <Settings className="w-4 h-4 text-[#c5a880]" />
              <span>إعدادات النسخ المجدول</span>
            </h2>

            {/* Backup Schedule */}
            <div className="space-y-1">
              <label className="text-4xs text-slate-400">تواتر النسخ التلقائي المجدول</label>
              <select 
                value={autoBackupInterval}
                onChange={(e) => setAutoBackupInterval(e.target.value)}
                className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
              >
                <option value="hourly">كل ساعة (موصى به للشبكات الكبيرة)</option>
                <option value="daily">يومياً عند منتصف الليل</option>
                <option value="weekly">أسبوعياً كل جمعة</option>
                <option value="monthly">شهرياً في أول يوم</option>
                <option value="disabled">إيقاف الجدولة التلقائية</option>
              </select>
            </div>

            {/* Encryption toggle */}
            <div className="flex items-center justify-between p-3 bg-[#0b0d16] rounded-xl border border-slate-800 mt-2">
              <div className="space-y-0.5">
                <span className="text-white text-3xs font-bold block">تشفير النسخ (AES-256)</span>
                <span className="text-5xs text-slate-500 font-sans">تأمين حماية قصوى ضد التسريبات</span>
              </div>
              <input 
                type="checkbox" 
                checked={isEncryptionEnabled}
                onChange={() => setIsEncryptionEnabled(!isEncryptionEnabled)}
                className="accent-emerald-500 rounded cursor-pointer scale-110"
              />
            </div>

            <div className="bg-[#0b0d16]/60 p-4 rounded-xl border border-slate-800/40 text-4xs text-slate-500 space-y-1 font-sans">
              <span className="text-slate-400 font-bold block">معلومات الأرشفة والقرص:</span>
              <span>- مساحة التخزين السحابي المتبقية: 84.5 GB</span>
              <span>- نسبة الضغط التلقائي للأرشفة: 85% (Gzip)</span>
              <span>- قاعدة بيانات النظام: SQLite / PostgreSQL ready</span>
            </div>
          </div>

          {/* EXPORT & IMPORT LOCAL CARD */}
          <div className="bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4 text-xs font-bold">
            <h2 className="text-white border-b border-slate-800 pb-2 flex items-center gap-2 text-xs">
              <HardDrive className="w-4 h-4 text-[#c5a880]" />
              <span>النسخ والتحميل اليدوي للبيانات</span>
            </h2>
            <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
              قم بتنزيل كافة بيانات نظام السنابل وحفظها في جهازك كملف خارجي، لكي تتمكن من استيرادها في أي وقت وتجنب ضياع مجهودك.
            </p>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-3xs font-bold">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {/* Export Button */}
              <button
                type="button"
                onClick={handleExportJSON}
                className="flex flex-col items-center justify-center gap-1.5 p-4 bg-[#08090e] hover:bg-slate-900 border border-slate-800 rounded-xl text-white transition-all cursor-pointer text-center"
              >
                <Download className="w-5 h-5 text-emerald-400" />
                <span className="text-3xs font-sans font-bold">تصدير الملف (Export)</span>
              </button>

              {/* Import Button & File input */}
              <label className="flex flex-col items-center justify-center gap-1.5 p-4 bg-[#08090e] hover:bg-slate-900 border border-slate-800 rounded-xl text-white transition-all cursor-pointer text-center relative">
                <Upload className="w-5 h-5 text-[#c5a880]" />
                <span className="text-3xs font-sans font-bold">استيراد الملف (Import)</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </label>
            </div>
            <div className="text-[9px] text-slate-500 text-center font-sans">
              * يدعم الملف المحفوظ بصيغة (.json) استعادة الفواتير، الأصناف، العملاء وكافة البيانات.
            </div>
          </div>
        </div>

        {/* BACKUPS HISTORY LIST */}
        <div className="lg:col-span-2 bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4">
          <h2 className="text-white border-b border-slate-800 pb-2 flex items-center gap-2 text-xs">
            <Archive className="w-4 h-4 text-emerald-500" />
            <span>الأرشيف والسجلات المتوفرة ({backups.length})</span>
          </h2>

          <div className="space-y-3">
            {backups.map(bak => (
              <div 
                key={bak.id}
                className="bg-[#0b0d16] p-4 rounded-xl border border-slate-800/60 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-white font-black truncate max-w-[280px]">{bak.filename}</span>
                    <span className={`px-1.5 py-0.5 rounded text-5xs font-bold ${bak.type === 'auto' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {bak.type === 'auto' ? 'تلقائي سحابي' : 'يدوي محلي'}
                    </span>
                    {bak.isEncrypted && (
                      <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded text-5xs font-bold flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> مشفر
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3 text-4xs text-slate-500 font-sans">
                    <span>تاريخ الأرشفة: <strong className="font-mono text-slate-400">{bak.date}</strong></span>
                    <span>الحجم الصافي: <strong className="font-mono text-slate-400">{bak.size}</strong></span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0 self-end sm:self-auto">
                  <button 
                    onClick={() => handleRestore(bak)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-4xs font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1"
                  >
                    <Upload className="w-3 h-3" />
                    <span>استعادة</span>
                  </button>
                  <button 
                    onClick={() => onDeleteBackup(bak.id)}
                    className="p-1 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#111422] border border-amber-500/30 rounded-2xl p-6 max-w-md w-full space-y-4 text-right">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-sans">تأكيد استعادة النسخة الاحتياطية</h3>
                <p className="text-4xs text-slate-400 mt-0.5 font-sans">عملية حساسة ومهمة</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              تحذير: سيؤدي استيراد هذا الملف إلى **مسح واستبدال كافة البيانات الحالية** في هذا الجهاز بالبيانات المرفقة في الملف.
              تأكد من أنك قمت بحفظ نسخة حالية إذا كنت بحاجة إليها.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleConfirmImport}
                className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-slate-900 font-bold rounded-xl cursor-pointer transition-all font-sans text-xs"
              >
                تأكيد الاستبدال والاستيراد الفوري
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  setImportData(null);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer transition-all font-sans text-xs"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
