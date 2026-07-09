import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  UserPlus, 
  Activity, 
  UserCheck, 
  UserX, 
  Key, 
  Search, 
  Settings,
  Lock,
  Eye,
  FileSpreadsheet,
  FileDown,
  Printer,
  CheckSquare
} from 'lucide-react';
import { AppUser, AuditLog, Settings as SettingsType } from '../types';

interface UsersPermissionsProps {
  users: AppUser[];
  auditLogs: AuditLog[];
  settings: SettingsType;
  onAddUser: (user: AppUser) => void;
  onUpdateUserStatus: (userId: string, status: 'active' | 'suspended') => void;
  onUpdateUserPassword: (userId: string, newPass: string) => void;
  onUpdatePermissions: (userId: string, permissions: AppUser['permissions']) => void;
}

export default function UsersPermissions({
  users,
  auditLogs,
  settings,
  onAddUser,
  onUpdateUserStatus,
  onUpdateUserPassword,
  onUpdatePermissions
}: UsersPermissionsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'audit'>('users');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  // Modal forms
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  // New User Form State
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'manager' | 'accountant' | 'cashier'>('accountant');
  const [userPass, setUserPass] = useState('');

  // Password update form state
  const [newPass, setNewPass] = useState('');

  const screens = [
    { key: 'dashboard', label: 'الرئيسية (Dashboard)' },
    { key: 'invoices', label: 'الفواتير والمبيعات (Invoices)' },
    { key: 'expenses', label: 'المصروفات والمشتريات (Expenses)' },
    { key: 'contacts', label: 'العملاء والموردين (Contacts)' },
    { key: 'ledger', label: 'المحاسبة العامة والدليل (Ledger)' },
    { key: 'treasury', label: 'الخزائن والبنوك (Treasury)' },
    { key: 'settings', label: 'إعدادات النظام (Settings)' }
  ];

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    // Default screens setup
    const defaultPerms: AppUser['permissions'] = {};
    screens.forEach(s => {
      defaultPerms[s.key] = {
        view: true,
        add: role !== 'cashier',
        edit: role === 'admin' || role === 'manager',
        delete: role === 'admin',
        print: true,
        export: true,
        approve: role === 'admin' || role === 'manager'
      };
    });

    const newUser: AppUser = {
      id: `usr-custom-${Date.now()}`,
      username,
      name,
      role,
      status: 'active',
      lastLogin: 'لم يسجل دخول بعد',
      permissions: defaultPerms
    };

    onAddUser(newUser);
    setShowAddUserModal(false);
    // Reset
    setUsername('');
    setName('');
    setUserPass('');
    setRole('accountant');
  };

  const handleTogglePermission = (userId: string, screenKey: string, permKey: keyof AppUser['permissions'][string]) => {
    const userObj = users.find(u => u.id === userId);
    if (!userObj) return;

    // Deep copy permissions
    const updatedPerms = JSON.parse(JSON.stringify(userObj.permissions || {}));
    if (!updatedPerms[screenKey]) {
      updatedPerms[screenKey] = {
        view: true, add: false, edit: false, delete: false, print: false, export: false, approve: false
      };
    }

    updatedPerms[screenKey][permKey] = !updatedPerms[screenKey][permKey];
    onUpdatePermissions(userId, updatedPerms);
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && newPass) {
      onUpdateUserPassword(selectedUser.id, newPass);
      setShowPassModal(false);
      setNewPass('');
    }
  };

  return (
    <div className="space-y-6 text-right">
      
      {/* Sub Tabs Selection Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white font-sans">صلاحيات المستخدمين والرقابة الداخلية (Users & Permissions)</h1>
            <p className="text-3xs text-slate-500 font-sans mt-0.5">إنشاء الموظفين، تفويض الصلاحيات على مستوى الشاشات والعمليات، ومراقبة سجل النشاطات الكامل لمنع التلاعب</p>
          </div>
        </div>

        {/* Sub tabs selection */}
        <div className="flex gap-1.5">
          <button 
            onClick={() => setActiveSubTab('users')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'users' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            المستخدمون والصلاحيات
          </button>
          <button 
            onClick={() => setActiveSubTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-3xs font-bold font-sans transition-all cursor-pointer ${activeSubTab === 'audit' ? 'bg-[#c5a880] text-[#08090e] shadow-md' : 'bg-slate-800 text-slate-400'}`}
          >
            سجل النشاط (Audit Log)
          </button>
        </div>
      </div>

      {/* CORE VIEWPORT */}
      {activeSubTab === 'users' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* USERS LIST CONTAINER */}
          <div className="lg:col-span-1 bg-[#111422] p-5 rounded-2xl border border-[rgba(197,168,128,0.12)] space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h2 className="text-xs font-bold text-white">قائمة موظفي النظام</h2>
              <button 
                onClick={() => setShowAddUserModal(true)}
                className="p-1.5 bg-[#c5a880] text-[#08090e] rounded-lg hover:bg-[#d4bfa2] cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {users.map(u => {
                const isSelected = selectedUser?.id === u.id;
                return (
                  <div 
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${isSelected ? 'bg-[#c5a880]/10 border-[#c5a880]' : 'bg-[#0b0d16] border-slate-800 hover:border-slate-700'}`}
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-white block">{u.name}</span>
                      <div className="flex gap-2 text-4xs font-mono">
                        <span className="text-slate-500">اسم الدخول: {u.username}</span>
                        <span className="text-indigo-400">({u.role === 'admin' ? 'مدير نظام' : u.role === 'manager' ? 'مدير مالي' : u.role === 'accountant' ? 'محاسب' : 'كاشير'})</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${u.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      <span className="text-4xs text-slate-500">{u.status === 'active' ? 'نشط' : 'موقف'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PERMISSIONS MATRIX PANEL */}
          <div className="lg:col-span-2 bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
            {selectedUser ? (
              <div className="space-y-6">
                
                {/* User management bar */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-800 text-xs">
                  <div className="space-y-1">
                    <h3 className="text-white font-black">تفويض صلاحيات الموظف: {selectedUser.name}</h3>
                    <p className="text-4xs text-slate-500">يرجى مراجعة الصلاحيات وحفظها لضبط مستوى الرقابة والأمان.</p>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateUserStatus(selectedUser.id, selectedUser.status === 'active' ? 'suspended' : 'active')}
                      className={`px-3 py-1.5 rounded-lg text-4xs font-bold font-sans flex items-center gap-1 cursor-pointer transition-all ${selectedUser.status === 'active' ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
                    >
                      {selectedUser.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      <span>{selectedUser.status === 'active' ? 'إيقاف المستخدم' : 'تفعيل الحساب'}</span>
                    </button>

                    <button 
                      onClick={() => setShowPassModal(true)}
                      className="px-3 py-1.5 rounded-lg text-4xs bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>تغيير كلمة المرور</span>
                    </button>
                  </div>
                </div>

                {/* MATRIX GRID OF SCREEN PERMISSIONS */}
                <div className="space-y-4">
                  <h4 className="text-4xs font-bold text-[#c5a880]">جدول تفويض الصلاحيات للشاشات والعمليات الأساسية:</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-5xs text-slate-500 font-bold">
                          <th className="py-2">الشاشة المالية</th>
                          <th className="py-2 text-center">مشاهدة</th>
                          <th className="py-2 text-center">إضافة</th>
                          <th className="py-2 text-center">تعديل</th>
                          <th className="py-2 text-center">حذف</th>
                          <th className="py-2 text-center">طباعة</th>
                          <th className="py-2 text-center">تصدير Excel</th>
                          <th className="py-2 text-center">اعتماد</th>
                        </tr>
                      </thead>
                      <tbody>
                        {screens.map(screen => {
                          const perms = selectedUser.permissions?.[screen.key] || {
                            view: true, add: false, edit: false, delete: false, print: false, export: false, approve: false
                          };
                          return (
                            <tr key={screen.key} className="border-b border-slate-800/40 text-xs text-slate-300">
                              <td className="py-3 font-semibold text-white">{screen.label}</td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.view} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'view')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.add} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'add')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.edit} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'edit')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.delete} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'delete')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.print} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'print')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.export} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'export')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                              <td className="py-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={perms.approve} 
                                  onChange={() => handleTogglePermission(selectedUser.id, screen.key, 'approve')}
                                  className="accent-emerald-500 rounded cursor-pointer"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-20 space-y-3">
                <Lock className="w-10 h-10 text-slate-600 mx-auto" />
                <h3 className="text-xs font-bold text-slate-400">الرجاء اختيار أحد الموظفين من القائمة الجانبية لتفويض الصلاحيات</h3>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* AUDIT LOG VIEWPORT */
        <div className="bg-[#111422] p-6 rounded-2xl border border-[rgba(197,168,128,0.12)] shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-xs font-bold text-white flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
              <span>سجل النشاط المحاسبي والعمليات المجرية للشركة</span>
            </h2>
          </div>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {auditLogs.map(log => (
              <div key={log.id} className="bg-[#0b0d16] p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs text-slate-300">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{log.action}</span>
                    <span className="text-4xs text-[#c5a880] font-mono bg-[#c5a880]/10 px-1.5 py-0.5 rounded">بواسطة: {log.username}</span>
                  </div>
                  <p className="text-slate-400 text-3xs">{log.details}</p>
                </div>
                <span className="font-mono text-4xs text-slate-500 shrink-0 self-end sm:self-auto">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD USER MODAL */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 text-right">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <UserPlus className="w-4 h-4 text-[#c5a880]" />
              <span>إنشاء مستخدم وموظف جديد بالنظام</span>
            </h3>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">الاسم الكامل للموظف *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثال: م. بندر الشمري"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">اسم مستخدم الدخول (Username) *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="مثال: bandar1"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-4xs font-bold text-slate-400">الدور المالي المعتمد *</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="admin">مدير عام (Admin)</option>
                    <option value="manager">مدير مالي (Manager)</option>
                    <option value="accountant">محاسب معتمد (Accountant)</option>
                    <option value="cashier">أمين صندوق / كاشير (Cashier)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">كلمة المرور الأولية للربط *</label>
                <input 
                  type="password" 
                  required 
                  placeholder="أدخل كلمة مرور قوية..."
                  value={userPass}
                  onChange={(e) => setUserPass(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  حفظ الموظف وتأكيده
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {showPassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 text-right">
          <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.18)] rounded-3xl p-6 shadow-2xl relative">
            <h3 className="text-xs font-black text-white font-sans flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Key className="w-4 h-4 text-[#c5a880]" />
              <span>تغيير كلمة المرور للموظف: {selectedUser?.name}</span>
            </h3>

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-4xs font-bold text-slate-400">كلمة المرور الجديدة *</label>
                <input 
                  type="password" 
                  required 
                  placeholder="أدخل كلمة مرور سرية جديدة..."
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full text-xs text-white bg-[#0b0d16] border border-slate-800 rounded-xl px-3 py-2 font-mono text-left"
                />
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-800">
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
                >
                  تحديث كلمة المرور
                </button>
                <button 
                  type="button" 
                  onClick={() => { setShowPassModal(false); setNewPass(''); }}
                  className="flex-1 bg-slate-800 text-slate-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer hover:bg-slate-700 text-center"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
