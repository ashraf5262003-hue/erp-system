import React, { useState, useRef, useEffect } from 'react';
import { AIMessage, Invoice, Expense, Customer, Settings } from '../types';
import { Bot, Send, Loader2, RefreshCw, HelpCircle, ArrowLeftRight, Key, X, ShieldCheck, Trash2 } from 'lucide-react';

interface AIAssistantProps {
  messages: AIMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => void;
  invoices: Invoice[];
  expenses: Expense[];
  customers: Customer[];
  settings: Settings;
}

export default function AIAssistant({
  messages,
  onSendMessage,
  onClearChat,
  invoices,
  expenses,
  customers,
  settings
}: AIAssistantProps) {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [customApiKey, setCustomApiKey] = useState(() => {
    return localStorage.getItem('ar_acc_custom_gemini_key') || '';
  });
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSaveApiKey = () => {
    if (tempApiKey.trim()) {
      localStorage.setItem('ar_acc_custom_gemini_key', tempApiKey.trim());
      setCustomApiKey(tempApiKey.trim());
    } else {
      localStorage.removeItem('ar_acc_custom_gemini_key');
      setCustomApiKey('');
    }
    setIsKeyModalOpen(false);
  };

  const handleDeleteApiKey = () => {
    localStorage.removeItem('ar_acc_custom_gemini_key');
    setCustomApiKey('');
    setTempApiKey('');
    setIsKeyModalOpen(false);
  };

  // Clean and parse markdown to HTML elements
  const parseMarkdownToReact = (text: string) => {
    try {
      const lines = text.split('\n');
      return lines.map((line, idx) => {
        let cleanLine = line;
        
        // Convert bold markdown **text** to <strong>text</strong>
        cleanLine = cleanLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-slate-900">$1</strong>');
        
        // Convert inline codes or highlighting `code`
        cleanLine = cleanLine.replace(/`(.*?)`/g, '<code class="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded-md font-mono text-[10px]">$1</code>');

        const trimmed = line.trim();
        // Unordered lists
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const content = cleanLine.substring(cleanLine.indexOf('- ') + 2);
          return (
            <li 
              key={idx} 
              className="list-disc list-inside mr-4 my-1 text-slate-700 leading-relaxed font-sans text-xs"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          );
        }

        // Ordered lists
        if (/^\d+\.\s/.test(trimmed)) {
          const content = cleanLine.substring(cleanLine.indexOf('. ') + 2);
          return (
            <li 
              key={idx} 
              className="list-decimal list-inside mr-4 my-1 text-slate-700 leading-relaxed font-sans text-xs"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          );
        }

        // Headers
        if (trimmed.startsWith('### ')) {
          return (
            <h4 
              key={idx} 
              className="font-bold text-slate-800 text-xs mt-3 mb-1.5 font-sans border-r-2 border-emerald-500 pr-1.5"
              dangerouslySetInnerHTML={{ __html: cleanLine.substring(4) }}
            />
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 
              key={idx} 
              className="font-black text-slate-900 text-sm mt-4 mb-2 font-sans border-r-4 border-slate-800 pr-2"
              dangerouslySetInnerHTML={{ __html: cleanLine.substring(3) }}
            />
          );
        }

        // Normal paragraph
        if (trimmed === '') {
          return <div key={idx} className="h-2"></div>;
        }

        return (
          <p 
            key={idx} 
            className="my-1 text-slate-700 leading-relaxed font-sans text-xs"
            dangerouslySetInnerHTML={{ __html: cleanLine }}
          />
        );
      });
    } catch (e) {
      return <p className="text-xs">{text}</p>;
    }
  };

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    
    const textToSend = customText || inputText;
    if (!textToSend.trim() || isLoading) return;

    if (!customText) setInputText('');
    setIsLoading(true);

    try {
      await onSendMessage(textToSend);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Action Buttons
  const handleQuickPrompt = (type: string) => {
    let prompt = "";
    if (type === "analyze") {
      prompt = "أريد منك إجراء تحليل مالي كامل ومكثف لأرقامي الحالية (مبيعاتي ومصروفاتي وصافي الربح ونسبة التحصيل وموقف الضريبة). اعطني نقاط القوة والضعف وتوصيات ملموسة لتحسين التدفقات النقدية.";
    } else if (type === "vat") {
      prompt = "راجع معي موقفي الضريبي الحالي ومبالغ ضريبة القيمة المضافة المطلوبة للسداد أو الاسترداد. هل موقفي سليم محاسبياً؟ ما هي النصائح التي تقدمها لتجنب الغرامات والالتزام بمتطلبات الفوترة الإلكترونية لـ ZATCA؟";
    } else if (type === "letter") {
      // Find an overdue invoice and client name for better realism
      const overdueInvoice = invoices.find(i => i.status === 'overdue');
      const clientName = overdueInvoice 
        ? (customers.find(c => c.id === overdueInvoice.customerId)?.nameAr || '[اسم الشركة]')
        : '[اسم الشركة]';
      const invNum = overdueInvoice ? overdueInvoice.number : '[رقم الفاتورة]';
      const invAmt = overdueInvoice ? overdueInvoice.total : 0;
      
      prompt = `صِغ لي خطاباً رسمياً شديد الاحترافية والود في ذات الوقت لمطالبة العميل (${clientName}) بسداد الفاتورة رقم (${invNum}) المتأخرة المستحقة بقيمة (${invAmt === 0 ? '[قيمة الفاتورة]' : invAmt} ر.س). ضع مساحة للحساب البنكي والآيبان.`;
    } else if (type === "reduce") {
      prompt = "بناءً على مصاريفي التشغيلية الحالية الموزعة على البنود المختلفة، كيف يمكنني خفض التكاليف وتقليل المصروفات التشغيلية بشكل قانوني وعملي دون التأثير على جودة العمل؟";
    }

    handleSend(undefined, prompt);
  };

  return (
    <div className="flex flex-col h-[75vh] bg-white rounded-3xl border border-slate-100 shadow-xs">
      
      {/* AI Chat Header */}
      <div className="flex justify-between items-center p-4 border-b border-slate-50 bg-slate-50/50 rounded-t-3xl gap-2 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-emerald-600 text-white rounded-lg">
            <Bot className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-xs font-bold text-slate-800 font-sans">المساعد المالي والمحاسبي الذكي</h2>
            <span className="text-[10px] text-emerald-600 font-sans flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              مدعوم بـ Gemini AI • متصل بالدفاتر الحالية
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {customApiKey ? (
            <button
              type="button"
              onClick={() => {
                setTempApiKey(customApiKey);
                setIsKeyModalOpen(true);
              }}
              className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg border border-emerald-100 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>المساعد نشط ✅</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTempApiKey('');
                setIsKeyModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-[10px] font-black text-white hover:bg-amber-600 bg-amber-500 px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer animate-pulse"
            >
              <Key className="w-3.5 h-3.5" />
              <span>تفعيل المساعد 🔑</span>
            </button>
          )}
          <button 
            type="button"
            onClick={onClearChat}
            className="text-3xs font-semibold text-slate-400 hover:text-rose-600 font-sans cursor-pointer transition-colors px-2 py-1.5 hover:bg-slate-100 rounded-lg"
          >
            مسح المحادثة
          </button>
        </div>
      </div>

      {/* Messages Viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/20">
        
        {!customApiKey && (
          <div className="bg-amber-50/70 border border-amber-100 p-4 rounded-2xl text-right space-y-2 mb-4">
            <div className="flex items-center gap-2 text-amber-800">
              <Key className="w-4 h-4 shrink-0" />
              <strong className="text-xs font-bold font-sans">تفعيل المساعد بـ Gemini Key</strong>
            </div>
            <p className="text-[11px] text-amber-700 leading-relaxed font-sans">
              لتفعيل الذكاء الاصطناعي وبدء الدردشة مع مستشارك المالي ومراجعة مبيعاتك ومصروفاتك الحالية، يرجى إضافة مفتاح الـ API الخاص بك والذي تحصل عليه من Google AI Studio.
            </p>
            <button
              type="button"
              onClick={() => {
                setTempApiKey('');
                setIsKeyModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-3xs font-black text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <Key className="w-3 h-3" />
              <span>إدخال كود التفعيل والتشغيل الآن</span>
            </button>
          </div>
        )}
        
        {messages.map((msg) => {
          const isAI = msg.role === 'assistant';
          return (
            <div 
              key={msg.id} 
              className={`flex gap-3 max-w-[85%] ${isAI ? 'mr-0 ml-auto' : 'mr-auto ml-0 flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`p-1.5 h-7 w-7 rounded-xl flex items-center justify-center shrink-0 ${
                isAI ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-800 text-white'
              }`}>
                {isAI ? <Bot className="w-4 h-4" /> : <span className="text-xs font-bold font-sans">أنا</span>}
              </div>

              {/* Bubble */}
              <div className={`p-3.5 rounded-2xl border text-right space-y-2 ${
                isAI 
                  ? 'bg-white text-slate-800 border-slate-100 rounded-tr-xs shadow-xs' 
                  : 'bg-slate-800 text-white border-slate-700 rounded-tl-xs shadow-md'
              }`}>
                {/* Parse Markdown for AI, normal text for user */}
                {isAI ? (
                  <div className="space-y-1.5">{parseMarkdownToReact(msg.content)}</div>
                ) : (
                  <p className="text-xs font-sans leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                )}
                
                <span className={`text-[8px] block font-mono text-left ${isAI ? 'text-slate-400' : 'text-slate-400'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {/* AI Thinking Indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-0 ml-auto">
            <div className="p-1.5 h-7 w-7 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-white text-slate-500 border border-slate-100 rounded-2xl rounded-tr-xs shadow-xs flex items-center gap-2 font-sans text-xs">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
              <span>يقوم المحاسب الذكي بمراجعة دفاتر حساباتك الحالية وتجهيز الرد المالي...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts Grid */}
      <div className="p-3 border-t bg-slate-50/50">
        <span className="text-[10px] font-bold text-slate-400 font-sans block mb-2">إجراءات تحليلية سريعة:</span>
        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-700 font-sans">
          <button 
            type="button" 
            disabled={isLoading}
            onClick={() => handleQuickPrompt('analyze')}
            className="p-2 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100 transition-all text-right flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>التحليل المالي والأرباح</span>
          </button>
          <button 
            type="button" 
            disabled={isLoading}
            onClick={() => handleQuickPrompt('vat')}
            className="p-2 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100 transition-all text-right flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
            <span>مراجعة الالتزام الضريبي (ZATCA)</span>
          </button>
          <button 
            type="button" 
            disabled={isLoading}
            onClick={() => handleQuickPrompt('letter')}
            className="p-2 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100 transition-all text-right flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
            <span>صياغة خطاب مطالبة دفع لعميل</span>
          </button>
          <button 
            type="button" 
            disabled={isLoading}
            onClick={() => handleQuickPrompt('reduce')}
            className="p-2 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100 transition-all text-right flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
            <span>تقليل المصاريف التشغيلية</span>
          </button>
        </div>
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleSend} className="p-3 border-t flex gap-2">
        <input 
          type="text" 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder="اطرح سؤالاً على المحاسب الذكي (مثال: صغ خطاب مطالبة، حلل أدائي الضريبي...)"
          className="flex-1 text-xs text-slate-800 bg-slate-50 rounded-xl px-4 py-3 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-sans disabled:opacity-60"
        />
        <button 
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4 transform rotate-180" />
        </button>
      </form>

      {/* Gemini API Key Modal Dialog */}
      {isKeyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2 text-slate-800">
                <Key className="w-5 h-5 text-emerald-600 animate-pulse" />
                <h3 className="font-bold text-sm font-sans">تفعيل المساعد (Gemini API Key)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsKeyModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                أدخل مفتاح الـ API الخاص بـ Gemini لتنشيط المحاسب والمستشار الذكي بالكامل.
                يمكنك الحصول على مفتاح API مجاني فوراً من <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-emerald-600 underline font-semibold">Google AI Studio</a>.
              </p>
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-sans block">مفتاح الـ API الخاص بـ Gemini Key</label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full text-xs text-slate-800 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-100 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex justify-between items-center gap-2 pt-2">
              {customApiKey && (
                <button
                  type="button"
                  onClick={handleDeleteApiKey}
                  className="flex items-center gap-1.5 px-3 py-2 text-3xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 bg-rose-50 border border-rose-100 rounded-xl transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف المفتاح وإيقاف المساعد</span>
                </button>
              )}
              <div className="flex items-center gap-2 mr-auto">
                <button
                  type="button"
                  onClick={() => setIsKeyModalOpen(false)}
                  className="px-4 py-2 text-3xs font-bold text-slate-500 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all cursor-pointer font-sans"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleSaveApiKey}
                  className="px-4 py-2 text-3xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer font-sans"
                >
                  حفظ وتفعيل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
