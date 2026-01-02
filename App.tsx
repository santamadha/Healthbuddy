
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
    <div className="flex flex-col h-screen max-w-2xl mx-auto px-4 py-4 bg-[#fdf6e3]">
      <header className="mb-2">
        <HealthTip />
      </header>

      <section className="flex-none flex flex-col items-center justify-center mb-4">
        <Mascot animation={currentAnimation} />
        <h1 className="text-2xl font-bold text-amber-800 mt-1">HealthBuddy</h1>
      </section>

      <div className="flex-1 bg-white/70 backdrop-blur-sm rounded-[2rem] p-4 overflow-y-auto mb-4 border-2 border-amber-100 shadow-inner flex flex-col gap-3 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] px-4 py-2 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                ? 'bg-amber-400 text-amber-950 rounded-tr-none' 
                : 'bg-white text-gray-800 rounded-tl-none border border-amber-50'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-white px-4 py-2 rounded-2xl border border-amber-50 flex gap-1 items-center">
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 pb-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell me about your day! 😊"
          disabled={isLoading}
          className="flex-1 bg-white border-2 border-amber-100 rounded-full py-3 px-6 focus:outline-none focus:border-amber-400 transition-all shadow-md text-amber-900"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-amber-500 hover:bg-amber-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default App;
