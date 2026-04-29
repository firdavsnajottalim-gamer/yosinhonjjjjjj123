import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Trash2, Sparkles, Loader2, Plus, ArrowRight, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { sendMessage, Message } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Salom! Men Zehn AI - sizning aqlli yordamchingizman. Sizga qanday yordam bera olaman?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const responseText = await sendMessage(messages, input);
    
    const aiMessage: Message = { role: 'model', text: responseText };
    setMessages(prev => [...prev, aiMessage]);
    setIsLoading(false);
  };

  const clearChat = () => {
    setMessages([{ role: 'model', text: 'Suhbat tozalandi. Sizga yana nima bilan yordam bera olaman?' }]);
  };

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'uz-UZ';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.start();
  };

  return (
    <div className="flex h-screen bg-black text-slate-100 overflow-hidden font-sans" id="app-container">
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex w-72 bg-zinc-950 border-r border-zinc-900 flex-col shrink-0" id="sidebar">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">ZEHN AI</span>
        </div>

        <div className="px-4 flex-1">
          <button 
            onClick={clearChat}
            className="w-full py-3 px-4 mb-6 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-sm font-medium flex items-center gap-2 transition-all active:scale-95 text-slate-300"
            id="new-chat-btn"
          >
            <Plus className="w-4 h-4" />
            Yangi suhbat
          </button>

          <div className="space-y-4">
            <div>
              <p className="px-2 mb-2 text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Resurslar</p>
              <div className="space-y-1">
                <div className="px-3 py-2 bg-indigo-600/10 border-l-2 border-indigo-600 text-indigo-400 text-sm rounded-r-md cursor-pointer">Joriy suhbat</div>
                <div className="px-3 py-2 hover:bg-zinc-900/50 text-slate-500 text-sm rounded-md transition-colors cursor-pointer">Mening saqlanganlarim</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-900">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900/30 border border-zinc-800/30">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
              U
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">Foydalanuvchi</p>
              <p className="text-[10px] text-zinc-600 uppercase tracking-wider">Professional</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative min-w-0 bg-black" id="main-content">
        {/* Header */}
        <header className="h-16 border-b border-zinc-900 flex items-center justify-between px-6 md:px-8 bg-black/80 backdrop-blur-md sticky top-0 z-10" id="main-header">
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-zinc-600 uppercase tracking-widest hidden sm:inline">Model:</span>
            <div className="px-3 py-1 bg-zinc-900 rounded-full text-[10px] font-bold text-indigo-400 border border-zinc-800 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
              GEMINI PRO 2026
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={clearChat}
              className="p-2 text-zinc-600 hover:text-red-500 transition-colors md:hidden"
              title="Tozalash"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-zinc-800 mx-1 hidden sm:block"></div>
            <button className="px-5 py-1.5 bg-indigo-600 text-white text-[11px] font-bold rounded-full hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
              EKSPORT
            </button>
          </div>
        </header>

        {/* Message View Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-24 lg:px-48 py-10 space-y-10 scroll-smooth items-center flex flex-col"
          id="messages-view"
        >
          <div className="w-full max-w-3xl space-y-10">
            <AnimatePresence initial={false}>
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  id={`msg-container-${index}`}
                >
                  <div className={`max-w-[90%] md:max-w-[100%] ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white p-4 px-5 rounded-3xl rounded-tr-none shadow-xl shadow-indigo-600/10' 
                      : 'bg-zinc-950 border border-zinc-900 p-8 rounded-3xl rounded-tl-none shadow-2xl'
                  }`}>
                    {msg.role === 'model' && (
                      <div className="flex items-center gap-2 mb-5">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.6)]"></div>
                        <span className="text-[11px] uppercase font-bold tracking-[0.3em] text-zinc-500">ZEHN AI</span>
                      </div>
                    )}
                    <div className="markdown-body">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="flex justify-start"
                id="loading-state"
              >
                <div className="bg-zinc-950 border border-zinc-900 p-5 px-6 rounded-3xl rounded-tl-none flex items-center gap-4 shadow-xl">
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                  <span className="text-xs font-bold text-zinc-500 tracking-[0.2em] uppercase">ZEHNLANMOQDA...</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Input Controls Area */}
        <div className="p-4 md:p-10 pt-2 bg-gradient-to-t from-black via-black to-transparent" id="input-controls">
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="relative group">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Xabar yuboring..." 
                className="w-full bg-zinc-950 border border-zinc-900 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 rounded-3xl px-8 py-5 pr-32 text-[15px] text-slate-100 outline-none transition-all placeholder:text-zinc-700 shadow-2xl"
                disabled={isLoading}
                id="query-input"
              />
              <div className="absolute right-3 top-3 flex gap-2">
                <button
                  onClick={toggleListening}
                  disabled={isLoading}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-90 ${
                    isListening 
                      ? 'bg-red-600 text-white animate-pulse shadow-red-600/30' 
                      : 'bg-zinc-900 text-zinc-500 hover:text-white hover:bg-zinc-800 border border-zinc-800'
                  }`}
                  id="mic-btn"
                  title="Ovozli kiritish"
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="w-12 h-12 bg-indigo-600 text-white disabled:bg-zinc-900 disabled:text-zinc-700 rounded-2xl flex items-center justify-center transition-all shadow-xl shadow-indigo-600/20 active:scale-95 hover:bg-indigo-500"
                  id="submit-btn"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
            <p className="text-center text-[10px] text-zinc-800 uppercase tracking-[0.2em] font-medium">
              Zehn AI — 2026. Barcha ma'lumotlar qayta tekshirilgan.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
