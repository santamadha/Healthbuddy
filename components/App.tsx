
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message, AnimationType } from './types';
import { getHealthBuddyResponse } from './services/geminiService';
import Mascot from './components/Mascot';
import HealthTip from './components/HealthTip';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi there! I'm HealthBuddy, your playful wellness pal. Ready to build some happy habits together? 🌈✨",
      animation: 'wave',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState<AnimationType>('wave');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setCurrentAnimation('thinking');

    // Build chat history for Gemini
    const history = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const response = await getHealthBuddyResponse(input, history);
    
    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.text,
      animation: response.animation,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, assistantMsg]);
    setCurrentAnimation(response.animation);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto px-4 py-2 md:py-6 bg-[#fdf6e3]">
      {/* Header with Health Tip */}
      <header className="mb-4">
        <HealthTip />
      </header>

      {/* Mascot Section */}
      <section className="flex-none flex flex-col items-center justify-center mb-4 transition-all duration-500">
        <Mascot animation={currentAnimation} />
        <h1 className="text-3xl font-bold text-amber-800 mt-2 tracking-tight">HealthBuddy</h1>
        <p className="text-amber-600/70 text-sm font-medium">Your friendly habit helper</p>
      </section>

      {/* Chat History */}
      <div className="flex-1 bg-white/60 backdrop-blur-md rounded-[2.5rem] p-6 overflow-y-auto mb-6 border-4 border-amber-100/50 shadow-xl flex flex-col gap-4 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`relative max-w-[85%] px-5 py-3.5 rounded-3xl shadow-sm text-lg ${
                msg.role === 'user' 
                ? 'bg-amber-400 text-amber-950 rounded-tr-none' 
                : 'bg-white text-gray-800 rounded-tl-none border border-amber-50'
              }`}>
                {msg.content}
                <div className={`text-[10px] mt-1 font-bold uppercase tracking-wider opacity-30 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex justify-start"
            >
              <div className="bg-white px-5 py-3 rounded-3xl border border-amber-50 flex gap-1.5 items-center">
                <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce"></span>
                <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-3 pb-4">
        <div className="relative flex-1 group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell me about your day! 😊"
            disabled={isLoading}
            className="w-full bg-white border-4 border-amber-100 rounded-full py-5 px-8 focus:outline-none focus:border-amber-400 transition-all shadow-lg text-amber-900 text-lg placeholder:text-amber-200 disabled:opacity-50"
          />
          <div className="absolute inset-0 rounded-full bg-amber-400/10 scale-105 -z-10 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
        </div>
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-amber-500 hover:bg-amber-600 active:scale-90 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all disabled:opacity-50 disabled:scale-100 hover:rotate-6"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default App;
