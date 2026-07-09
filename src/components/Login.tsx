import React, { useState } from 'react';
import { Lock, User, KeyRound, ShieldAlert, LogIn, Eye, EyeOff } from 'lucide-react';
import { Settings as SettingsType } from '../types';

interface LoginProps {
  settings: SettingsType;
  onLoginSuccess: () => void;
}

export default function Login({ settings, onLoginSuccess }: LoginProps) {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Target credentials are those saved in settings, or fallback to default
  const targetUsername = settings.username || 'admin';
  const targetPassword = settings.password || 'admin123';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (usernameInput.trim() === targetUsername && passwordInput === targetPassword) {
      onLoginSuccess();
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة! الرجاء المحاولة مرة أخرى.');
    }
  };

  const fillDefaultCredentials = () => {
    setUsernameInput(targetUsername);
    setPasswordInput(targetPassword);
    setError(null);
  };

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#08090e] p-4 text-right font-sans antialiased overflow-hidden relative">
      {/* Absolute Decorative Glow elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(at_0%_0%,rgba(197,168,128,0.06)_0px,transparent_50%),radial-gradient(at_100%_100%,rgba(16,185,129,0.05)_0px,transparent_50%)] pointer-events-none" />
      
      <div className="w-full max-w-md bg-[#111422] border border-[rgba(197,168,128,0.15)] rounded-3xl p-8 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] relative z-10 space-y-6">
        
        {/* Header / Logo */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center bg-gradient-to-br from-[#c5a880] to-[#a4865d] text-[#08090e] p-3.5 rounded-2xl font-black text-center shadow-[0_4px_15px_rgba(197,168,128,0.25)] mb-2">
            <span className="text-xl font-sans tracking-tight block font-black">
              {settings.logoText ? settings.logoText.slice(0, 5) : 'عربي'}
            </span>
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-wide font-sans">بوابة حماية النظام المحاسبي</h1>
            <p className="text-2xs text-[#94a3b8] font-sans mt-1">الرجاء إدخال بيانات الاعتماد للوصول إلى لوحة التحكم والفوترة الإلكترونية لـ {settings.companyNameAr}</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-[rgba(244,63,94,0.12)] border border-[rgba(244,63,94,0.2)] text-[#fb7185] p-3 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          
          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-3xs font-bold text-[#c5a880] font-sans block">اسم المستخدم (Username)</label>
            <div className="relative">
              <span className="absolute right-3.5 top-3.5 text-[#64748b]">
                <User className="w-4 h-4" />
              </span>
              <input 
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="أدخل اسم المستخدم هنا..."
                className="w-full text-xs text-[#f1f5f9] bg-[#0b0d16] rounded-xl pr-10 pl-3 py-3 border border-[rgba(197,168,128,0.15)] focus:outline-none focus:border-[#c5a880] focus:bg-[#0f121e] focus:shadow-[0_0_0_2px_rgba(197,168,128,0.2)] transition-all font-sans placeholder-[#475569]"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-3xs font-bold text-[#c5a880] font-sans block">كلمة المرور (Password)</label>
            <div className="relative">
              <span className="absolute right-3.5 top-3.5 text-[#64748b]">
                <Lock className="w-4 h-4" />
              </span>
              <input 
                type={showPassword ? "text" : "password"}
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="أدخل كلمة المرور هنا..."
                className="w-full text-xs text-[#f1f5f9] bg-[#0b0d16] rounded-xl pr-10 pl-10 py-3 border border-[rgba(197,168,128,0.15)] focus:outline-none focus:border-[#c5a880] focus:bg-[#0f121e] focus:shadow-[0_0_0_2px_rgba(197,168,128,0.2)] transition-all font-mono placeholder-[#475569]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-[#64748b] hover:text-[#c5a880] transition-colors cursor-pointer"
                title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#c5a880] to-[#a4865d] hover:from-[#d4bfa2] hover:to-[#b3956c] text-[#08090e] font-bold text-xs py-3 rounded-xl cursor-pointer shadow-[0_4px_15px_rgba(197,168,128,0.2)] hover:shadow-[0_4px_20px_rgba(197,168,128,0.35)] transition-all mt-6"
          >
            <LogIn className="w-4.5 h-4.5" />
            <span>تسجيل الدخول إلى النظام</span>
          </button>

        </form>



      </div>
    </div>
  );
}
