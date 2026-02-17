import React, { useState, useRef, useEffect } from 'react';
import { WellData, ChatMessage } from '../types';
import { chatWithContext } from '../services/geminiService';

interface Props {
  data: WellData;
  onNavigate: (depth: number) => void;
}

export const ChatBot: React.FC<Props> = ({ data, onNavigate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I can navigate the log viewer for you. Try asking "Where is the gas kick?" or "Show me 8750m".', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const history = messages.map(m => ({ role: m.role, text: m.text }));
    const responseText = await chatWithContext(history, input, data);

    // Parse for navigation commands [VIEW:1234]
    const viewMatch = responseText.match(/\[VIEW:(\d+(?:\.\d+)?)\]/);
    if (viewMatch) {
       const depth = parseFloat(viewMatch[1]);
       onNavigate(depth);
       // Clean the tag from the displayed message
       const cleanText = responseText.replace(/\[VIEW:(\d+(?:\.\d+)?)\]/, '').trim();
       setMessages(prev => [...prev, { role: 'model', text: cleanText, timestamp: new Date() }]);
    } else {
       setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: new Date() }]);
    }
    
    setIsTyping(false);
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto bg-white shadow-lg border-x border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-white z-10">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </div>
        <div>
          <h2 className="font-bold text-gray-800">Data Analyst Assistant</h2>
          <p className="text-xs text-green-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Context Active: {data.fileName}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm
              ${msg.role === 'user' 
                ? 'bg-orange-500 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'}
            `}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              <span className={`text-[10px] block mt-2 opacity-70 ${msg.role === 'user' ? 'text-orange-100' : 'text-gray-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isTyping && (
           <div className="flex justify-start">
             <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex gap-1">
               <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
               <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
               <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
             </div>
           </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 p-2 bg-transparent rounded-2xl">
          <textarea
            className="flex-1 border border-[#e6eef2] bg-[#fbfdff] rounded-2xl px-4 py-3 text-sm text-[#1f2937] placeholder-[#9aa4ad] min-h-[44px] focus:outline-none focus:ring-1 focus:ring-orange-200 focus:border-orange-300 transition-all resize-none shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
            placeholder='Ask: "Show 8670m" or "Where is the gas kick?"'
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={isTyping}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="bg-[#ff7a1a] hover:bg-[#e06912] text-white rounded-xl px-4 font-bold shadow-[0_6px_16px_rgba(255,122,26,0.12)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            ➤
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          AI commands can control the Log Viewer.
        </p>
      </div>
    </div>
  );
};